"""Generate the bundled conversational German for the fictional football partner."""

from __future__ import annotations

import asyncio
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

from voice_audio import decode, encode, silence, speech_edit, synthesize


PROJECT_ROOT = Path(__file__).resolve().parents[1]
WEB_ROOT = PROJECT_ROOT / "app" / "src" / "main" / "assets" / "www"
DATA_FILE = WEB_ROOT / "roleplay-data.js"
EXTRA_DATA_FILE = WEB_ROOT / "roleplay-extra-data.js"
AUDIO_DIR = WEB_ROOT / "audio-partner"
MANIFEST_FILE = WEB_ROOT / "partner-speech-manifest.js"
VOICE = "de-DE-ChristophNeural"
AUDIO_CACHE = PROJECT_ROOT / "build" / "voice-source-cache"
MAX_PARALLEL_REQUESTS = 4

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def load_roleplay_data() -> list[dict]:
    node_script = r"""
const fs = require('fs');
const vm = require('vm');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of process.argv.slice(1)) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox);
}
process.stdout.write(JSON.stringify(sandbox.window.ROLEPLAY_SCENES));
"""
    completed = subprocess.run(
        ["node", "-e", node_script, str(DATA_FILE), str(EXTRA_DATA_FILE)],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return json.loads(completed.stdout)


def collect_partner_texts(scenes: list[dict]) -> dict[str, str]:
    texts: dict[str, str] = {}
    for scene in scenes:
        texts[scene["starter"]["de"]] = "greeting"
        for step in scene["steps"]:
            texts.setdefault(step["reply"]["de"], "reply")
        texts[scene["final"]["de"]] = "closing"
    return texts


def file_name_for(text: str) -> str:
    # Keep existing paths for unchanged text and retain audio for saved chat history.
    digest = hashlib.sha256(("de-DE-ConradNeural\0" + text).encode("utf-8")).hexdigest()[:16]
    return f"{digest}.mp3"


def delivery(text: str, kind: str) -> tuple[int, int, int, float, float]:
    if kind == "greeting" or re.match(r"^(Servus|Hallo|Na|Ah|Hey)", text):
        return 1, 3, 0, 0.30, 0.115
    if text.rstrip().endswith("?"):
        return -1, 2, 0, 0.32, 0.112
    if kind == "closing":
        return -4, -3, -1, 0.38, 0.105
    if text.startswith(("Stark", "Super", "Klasse", "Sehr gut", "Genau")):
        return 4, 4, 0, 0.25, 0.120
    return 1, -1, -1, 0.31, 0.111


async def generate_one(text: str, kind: str, semaphore: asyncio.Semaphore) -> tuple[str, str, np.ndarray]:
    file_name = file_name_for(text)
    rate, pitch, volume, pause, rms = delivery(text, kind)
    source = await synthesize(text, VOICE, rate, pitch, volume, AUDIO_CACHE, semaphore)
    samples = speech_edit(decode(source), pause, rms)
    return text, file_name, samples


async def main() -> None:
    scenes = load_roleplay_data()
    texts = collect_partner_texts(scenes)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    AUDIO_CACHE.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(MAX_PARALLEL_REQUESTS)
    generated = await asyncio.gather(*(generate_one(text, kind, semaphore) for text, kind in texts.items()))

    files = {}
    if MANIFEST_FILE.exists():
        source = MANIFEST_FILE.read_text(encoding="utf-8").split("window.PARTNER_SPEECH = ", 1)[1]
        files.update(json.loads(source.strip().removesuffix(";")))
    audio = {}
    for text, name, samples in generated:
        encode(samples, AUDIO_DIR / name)
        files[text] = name
        audio[text] = samples

    for scene in scenes:
        last_reply = scene["steps"][-1]["reply"]["de"]
        goodbye = scene["final"]["de"]
        combined = f"{last_reply} {goodbye}"
        name = file_name_for(combined)
        encode(np.concatenate((audio[last_reply], silence(0.33), audio[goodbye])), AUDIO_DIR / name)
        files[combined] = name

    payload = json.dumps(files, ensure_ascii=False, indent=2)
    MANIFEST_FILE.write_text(
        "// Generated offline voice map for the fictional football partner.\n"
        "// Synthetic conversational German with adjusted speech pauses.\n"
        f"window.PARTNER_SPEECH = {payload};\n",
        encoding="utf-8",
    )
    print(f"ready: {len(generated)} updated lines and {len(scenes)} joined replies using {VOICE}", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
