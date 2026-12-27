"""Build the dry and stadium mixes, with timings for the in-app subtitles."""

from __future__ import annotations

import argparse
import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

from voice_audio import FFMPEG, FRAME, SAMPLE_RATE, decode, encode, silence, speech_edit, synthesize


ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "app" / "src" / "main" / "assets" / "www"
OUTPUT = WEB / "audio-football"
CACHE = ROOT / "build" / "voice-source-cache"
TIMING = Path(__file__).with_name("football_commentary_cues.json")
WORD_VOICE = "de-DE-TanjaNeural"
CROWD_URL = "https://cdn.freesound.org/previews/113/113698_190760-hq.mp3"
CROWD_SHA256 = "0abbf6108b66c93ec29c594e9a98c11d992e4d3e1cd4519de6a4ab70a0655a36"

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def read_lessons() -> list[dict]:
    script = """
const fs = require('fs'), vm = require('vm');
const data = { window: {} };
vm.runInNewContext(fs.readFileSync(process.argv[1], 'utf8'), data);
process.stdout.write(JSON.stringify(data.window.FOOTBALL_COMMENTARIES));
"""
    result = subprocess.run(
        ["node", "-e", script, str(WEB / "football-commentary-data.js")],
        check=True, capture_output=True, encoding="utf-8",
    )
    return json.loads(result.stdout)


def crowd_source(local_file: Path | None) -> np.ndarray:
    if local_file is None:
        local_file = CACHE / "goalloop.mp3"
        if not local_file.exists():
            subprocess.run(
                ["curl.exe" if sys.platform == "win32" else "curl", "--fail", "--silent",
                 "--show-error", "--location", "--max-time", "45", "-o", str(local_file), CROWD_URL],
                check=True,
            )
    if hashlib.sha256(local_file.read_bytes()).hexdigest() != CROWD_SHA256:
        raise ValueError("Expected the credited goalloop.wav MP3 preview from Freesound")
    return decode(local_file, "highpass=f=115,lowpass=f=3800")


def loop_crossfade(recording: np.ndarray, size: int, offset: float) -> np.ndarray:
    """Extend the licensed crowd recording with overlapped joins."""
    shift = round(offset * SAMPLE_RATE) % len(recording)
    fade = round(0.60 * SAMPLE_RATE)
    blend = np.linspace(0, 1, fade, dtype=np.float32)
    pieces = [recording[shift:-fade]]
    length = len(pieces[0])
    while length < size:
        pieces.append(recording[-fade:] * (1 - blend) + recording[:fade] * blend)
        pieces.append(recording[fade:-fade])
        length += len(recording) - fade
    return np.concatenate(pieces)[:size]


def mix_stadium(voice: np.ndarray, crowd: np.ndarray, levels: np.ndarray, index: int) -> np.ndarray:
    bed = loop_crossfade(crowd, len(voice), 0.25 + index * 0.53)
    bed_rms = float(np.sqrt(np.mean(bed ** 2)))
    times = np.arange(len(voice), dtype=np.float64) / SAMPLE_RATE
    length = len(voice) / SAMPLE_RATE
    gain = np.interp(times, levels[:, 0], levels[:, 1]) / bed_rms

    # Ease the crowd down while the commentator is speaking, then let it rise in the gaps.
    frames = voice[:len(voice) // FRAME * FRAME].reshape(-1, FRAME)
    power = np.mean(frames ** 2, axis=1)
    smoothed = np.sqrt(np.convolve(power, np.ones(17) / 17, mode="same"))
    frame_times = (np.arange(len(frames)) + 0.5) * FRAME / SAMPLE_RATE
    duck = np.interp(times, frame_times, 1 - 0.82 * np.clip(smoothed / 0.082, 0, 1))
    fade = np.clip(times / 0.33, 0, 1) * np.clip((length - times) / 0.66, 0, 1)
    mixed = voice + (bed * gain * duck * fade).astype(np.float32)
    return mixed * min(1, 0.86 / float(np.max(np.abs(mixed))))


def shape_phrase(samples: np.ndarray, edit: dict) -> np.ndarray:
    """Adjust a complete phrase, keeping the vowel resonances of the original voice."""
    tempo = edit.get("tempo", 1.0)
    pitch = 2 ** (edit.get("semitones", 0) / 12)
    filters = f"rubberband=tempo={tempo}:pitch={pitch:.7f}:formant=preserved:pitchq=quality"
    pcm = subprocess.check_output(
        [FFMPEG, "-v", "error", "-f", "f32le", "-ar", str(SAMPLE_RATE), "-ac", "1",
         "-i", "pipe:0", "-af", filters, "-f", "f32le", "pipe:1"],
        input=samples.astype("<f4").tobytes(),
    )
    phrase = np.frombuffer(pcm, dtype="<f4") * 10 ** (edit.get("gainDb", 0) / 20)
    if not len(phrase):
        raise ValueError(f'No audio returned for phrase at {edit["range"]}')
    ramp = np.linspace(0, 1, min(len(phrase) // 2, round(0.008 * SAMPLE_RATE)), dtype=np.float32)
    if len(ramp):
        phrase[:len(ramp)] *= ramp
        phrase[-len(ramp):] *= ramp[::-1]
    return phrase


def prepare_lesson(lesson: dict, timing: dict, voice_dir: Path) -> tuple[np.ndarray, list[dict], np.ndarray]:
    source = decode(
        voice_dir / f'{lesson["id"]}.wav',
        "highpass=f=65,acompressor=threshold=0.21:ratio=2.2:attack=6:release=85",
    )
    spans = [(round(start * SAMPLE_RATE), round(end * SAMPLE_RATE)) for start, end in timing["lines"]]
    previous_end = 0
    if len(spans) != len(lesson["lines"]):
        raise ValueError(f'{lesson["id"]}: cue count does not match the script')
    for start, end in spans:
        if not previous_end <= start < end <= len(source):
            raise ValueError(f'{lesson["id"]}: invalid cue range')
        previous_end = end

    lead = silence(0.34)
    tail = silence(0.78)
    first, last = spans[0][0], spans[-1][1]
    positions = [(first, len(lead))]
    pieces = []
    cursor, output = first, len(lead)
    for edit in timing.get("voice", []):
        left, right = [round(seconds * SAMPLE_RATE) for seconds in edit["range"]]
        if cursor > left or not any(start <= left < right <= end for start, end in spans):
            raise ValueError(f'{lesson["id"]}: voice edits must be ordered within subtitle cues')
        phrase = shape_phrase(source[left:right], edit)
        pieces.extend((source[cursor:left], phrase))
        output += left - cursor
        if left > cursor:
            positions.append((left, output))
        output += len(phrase)
        positions.append((right, output))
        cursor = right
    pieces.append(source[cursor:last])
    if last > cursor:
        positions.append((last, output + last - cursor))
    speech = np.concatenate(pieces)
    source_positions, mix_positions = np.array(positions).T

    def mix_time(samples: np.ndarray) -> np.ndarray:
        return np.interp(samples, source_positions, mix_positions) / SAMPLE_RATE

    frames = speech[:len(speech) // FRAME * FRAME].reshape(-1, FRAME)
    energy = np.mean(frames ** 2, axis=1)
    active = energy[energy > 0.014 ** 2]
    if not len(active):
        raise ValueError(f'{lesson["id"]}: no speech in the reviewed take')
    speech *= min(2.8, 0.106 / float(np.sqrt(np.mean(active))))
    # Soften the highest peaks without turning down the rest of the voice.
    above_knee = np.maximum(np.abs(speech) - 0.53, 0)
    speech -= np.sign(speech) * (above_knee - 0.27 * np.tanh(above_knee / 0.27))
    ramp = np.linspace(0, 1, round(0.012 * SAMPLE_RATE), dtype=np.float32)
    speech[:len(ramp)] *= ramp
    speech[-len(ramp):] *= ramp[::-1]

    cues = [
        {"start": round(start, 3), "end": round(end, 3)}
        for start, end in mix_time(np.array(spans))
    ]
    crowd_levels = np.array(timing["crowd"], dtype=np.float64)
    if not np.all(np.diff(crowd_levels[:, 0]) > 0) or not np.all((0 <= crowd_levels[:, 1]) & (crowd_levels[:, 1] <= 1)):
        raise ValueError(f'{lesson["id"]}: invalid crowd levels')
    crowd_levels[:, 0] = mix_time(np.rint(crowd_levels[:, 0] * SAMPLE_RATE))
    return np.concatenate((lead, speech, tail)), cues, crowd_levels


def render_lesson(
    lesson: dict, index: int, crowd: np.ndarray, dry: np.ndarray, cues: list[dict], crowd_levels: np.ndarray
) -> dict:
    clean_name = f'{lesson["id"]}-clean.mp3'
    stadium_name = f'{lesson["id"]}-stadium.mp3'
    encode(dry, OUTPUT / clean_name)
    encode(mix_stadium(dry, crowd, crowd_levels, index), OUTPUT / stadium_name)
    print(f'{lesson["id"]}: {len(cues)} cues, {len(dry) / SAMPLE_RATE:.1f}s', flush=True)
    return {
        "clean": clean_name,
        "stadium": stadium_name,
        "duration": round(len(dry) / SAMPLE_RATE, 3),
        "lines": cues,
    }


async def render_word(text: str, limiter: asyncio.Semaphore) -> tuple[str, str]:
    name = "word-" + hashlib.sha256(text.encode("utf-8")).hexdigest()[:12] + ".mp3"
    source = await synthesize(text, WORD_VOICE, -3, 0, 0, CACHE, limiter)
    samples = speech_edit(decode(source), 0.30, 0.112)
    encode(np.concatenate((samples, silence(0.12))), OUTPUT / name)
    return text, name


async def main(local_crowd: Path | None, voice_dir: Path, timing_file: Path) -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    crowd = crowd_source(local_crowd)
    limiter = asyncio.Semaphore(4)
    lessons = read_lessons()
    timings = json.loads(timing_file.read_text(encoding="utf-8"))
    takes = [prepare_lesson(lesson, timings[lesson["id"]], voice_dir) for lesson in lessons]
    terms = dict.fromkeys(phrase["de"] for lesson in lessons for phrase in lesson["words"])
    words = dict(await asyncio.gather(*(render_word(term, limiter) for term in terms)))
    data = {
        lesson["id"]: render_lesson(lesson, index, crowd, *take)
        for index, (lesson, take) in enumerate(zip(lessons, takes))
    }
    (WEB / "football-commentary-manifest.js").write_text(
        "// Generated by tools/generate_football_commentary.py.\nwindow.FOOTBALL_COMMENTARY_AUDIO = "
        + json.dumps(data, ensure_ascii=False, indent=2) + ";\nwindow.FOOTBALL_WORD_AUDIO = "
        + json.dumps(words, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--voice-dir", required=True, type=Path, help="Directory holding the reviewed WAV takes")
    parser.add_argument("--timing", type=Path, default=TIMING, help="Reviewed cue boundaries in the raw WAVs")
    parser.add_argument("--crowd", type=Path, help="Local copy of the credited Freesound preview")
    args = parser.parse_args()
    asyncio.run(main(args.crowd, args.voice_dir, args.timing))
