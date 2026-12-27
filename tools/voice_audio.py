"""Shared audio production helpers for the bundled football recordings."""

from __future__ import annotations

import asyncio
import hashlib
import subprocess
from pathlib import Path

import edge_tts
import imageio_ffmpeg
import numpy as np


FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SAMPLE_RATE = 24000
FRAME = SAMPLE_RATE // 100


def decode(path: Path, filters: str | None = None) -> np.ndarray:
    command = [FFMPEG, "-hide_banner", "-loglevel", "error", "-i", str(path)]
    if filters:
        command.extend(["-af", filters])
    pcm = subprocess.check_output(command + ["-ar", str(SAMPLE_RATE), "-ac", "1", "-f", "f32le", "-"])
    return np.frombuffer(pcm, dtype="<f4").copy()


def encode(samples: np.ndarray, path: Path, bitrate: str = "80k") -> None:
    temporary = path.with_suffix(".tmp")
    subprocess.run(
        [FFMPEG, "-y", "-hide_banner", "-loglevel", "error", "-f", "f32le",
         "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0", "-c:a", "libmp3lame",
         "-b:a", bitrate, "-f", "mp3", str(temporary)],
        input=np.clip(samples, -0.96, 0.96).astype("<f4").tobytes(),
        check=True,
    )
    temporary.replace(path)


def silence(seconds: float) -> np.ndarray:
    return np.zeros(round(seconds * SAMPLE_RATE), dtype=np.float32)


def speech_edit(samples: np.ndarray, pause: float, rms: float) -> np.ndarray:
    """Shorten only long quiet gaps, preserving breaths and softer consonants."""
    frames = samples[:len(samples) // FRAME * FRAME].reshape(-1, FRAME)
    energy = np.sqrt(np.mean(frames ** 2, axis=1))
    voiced = np.flatnonzero(energy > 0.0025)
    if not len(voiced):
        raise ValueError("No speech found in clip")

    start = max(0, (voiced[0] - 6) * FRAME)
    end = min(len(samples), (voiced[-1] + 10) * FRAME)
    cuts = []
    for left, right in zip(voiced[:-1], voiced[1:]):
        if (right - left - 1) * FRAME < max(0.56, pause + 0.12) * SAMPLE_RATE:
            continue
        keep = round(pause * SAMPLE_RATE / 2)
        cuts.append(((left + 1) * FRAME + keep, right * FRAME - keep))

    slices = []
    cursor = start
    for left, right in cuts:
        slices.append(samples[cursor:left])
        cursor = right
    slices.append(samples[cursor:end])
    result = np.concatenate(slices)
    active = result[np.abs(result) > 0.012]
    if not len(active):
        raise ValueError("Speech level too low")
    gain = min(2.5, rms / float(np.sqrt(np.mean(active ** 2))), 0.88 / float(np.max(np.abs(result))))
    result *= gain
    fade = min(round(0.008 * SAMPLE_RATE), len(result) // 2)
    if fade:
        ramp = np.linspace(0, 1, fade)
        result[:fade] *= ramp
        result[-fade:] *= ramp[::-1]
    return result


async def synthesize(
    text: str, voice: str, rate: int, pitch: int, volume: int, cache: Path, limit: asyncio.Semaphore
) -> Path:
    digest = hashlib.sha256(repr((text, voice, rate, pitch, volume)).encode("utf-8")).hexdigest()[:20]
    target = cache / f"{digest}.mp3"
    if target.exists() and target.stat().st_size > 1500:
        return target

    async with limit:
        if target.exists() and target.stat().st_size > 1500:
            return target
        temporary = target.with_suffix(".tmp")
        for attempt in range(3):
            try:
                speech = edge_tts.Communicate(
                    text, voice, rate=f"{rate:+d}%", pitch=f"{pitch:+d}Hz", volume=f"{volume:+d}%"
                )
                await asyncio.wait_for(speech.save(str(temporary)), timeout=35)
                if temporary.stat().st_size <= 1500:
                    raise ValueError("Empty speech audio")
                temporary.replace(target)
                return target
            except Exception:
                temporary.unlink(missing_ok=True)
                if attempt == 2:
                    raise
                await asyncio.sleep(1.5 * (attempt + 1))
    raise AssertionError("unreachable")
