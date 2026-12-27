"""Generate DeutschFlow's bundled German speech files.

Run this script from the project root with a Python environment that provides
``edge-tts``. The Android build itself does not need Python or network access.
"""

from __future__ import annotations

import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import edge_tts


PROJECT_ROOT = Path(__file__).resolve().parents[1]
WEB_ROOT = PROJECT_ROOT / "app" / "src" / "main" / "assets" / "www"
DATA_FILE = WEB_ROOT / "data.js"
A2_DATA_FILE = WEB_ROOT / "a2-data.js"
ADVANCED_DATA_FILE = WEB_ROOT / "advanced-data.js"
VOCABULARY_EXTRA_FILE = WEB_ROOT / "vocabulary-extra-data.js"
GRAMMAR_FILE = WEB_ROOT / "grammar-data.js"
DAILY_EXTRA_FILE = WEB_ROOT / "daily-extra-data.js"
SITUATION_FILE = WEB_ROOT / "situation-data.js"
SITUATION_EXTRA_FILE = WEB_ROOT / "situation-extra-data.js"
VORKURS_FILE = WEB_ROOT / "vorkurs-data.js"
AUDIO_DIR = WEB_ROOT / "audio"
MANIFEST_FILE = WEB_ROOT / "speech-manifest.js"
VOICE = "de-DE-KatjaNeural"
MAX_PARALLEL_REQUESTS = 4

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def load_learning_data() -> dict:
    node_script = r"""
const fs = require('fs');
const vm = require('vm');
const sandbox = { window: {} };
vm.createContext(sandbox);
for (const file of process.argv.slice(1)) {
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox);
}
process.stdout.write(JSON.stringify(sandbox.window));
"""
    completed = subprocess.run(
        [
            "node", "-e", node_script,
            str(DATA_FILE), str(A2_DATA_FILE), str(ADVANCED_DATA_FILE), str(VOCABULARY_EXTRA_FILE),
            str(GRAMMAR_FILE), str(DAILY_EXTRA_FILE), str(SITUATION_FILE), str(SITUATION_EXTRA_FILE),
            str(VORKURS_FILE),
            str(WEB_ROOT / "books-data.js"),
        ],
        check=True,
        capture_output=True,
        text=True,
        encoding="utf-8",
    )
    return json.loads(completed.stdout)


def collect_speech_texts(data: dict) -> list[str]:
    texts: list[str] = []
    for word in data["WORDS"]:
        texts.append(f"{word['article']} {word['word']}".strip())
        texts.append(word["example"])
    texts.extend(pattern["example"] for pattern in data["PATTERNS"])
    texts.extend(exercise["answer"] for exercise in data["EXERCISES"])
    texts.extend(
        example["de"]
        for unit in data["GRAMMAR_UNITS"]
        for example in unit["items"]
    )
    texts.extend(
        item["de"]
        for scene in data["SCENES"]
        for item in [*scene["dialogue"], *scene["phrases"]]
    )
    texts.extend(scene["response"]["de"] for scene in data["SCENES"])
    texts.extend(item["de"] for group in data["VORKURS_GROUPS"] for item in group["items"])
    texts.extend(word[0] for lesson in data["BOOKS"] for word in lesson["words"])
    return list(dict.fromkeys(texts))


def file_name_for(text: str) -> str:
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
    return f"{digest}.mp3"


async def generate_one(text: str, semaphore: asyncio.Semaphore) -> tuple[str, str]:
    file_name = file_name_for(text)
    destination = AUDIO_DIR / file_name
    if destination.exists() and destination.stat().st_size > 0:
        return text, file_name

    async with semaphore:
        temporary = destination.with_suffix(".tmp")
        last_error: Exception | None = None
        for attempt in range(3):
            try:
                await edge_tts.Communicate(text, VOICE).save(str(temporary))
                temporary.replace(destination)
                print(f"generated: {text}")
                return text, file_name
            except Exception as error:  # edge service can occasionally throttle
                last_error = error
                temporary.unlink(missing_ok=True)
                await asyncio.sleep(1.5 * (attempt + 1))
        raise RuntimeError(f"Could not generate speech for {text!r}") from last_error


async def main() -> None:
    data = load_learning_data()
    texts = collect_speech_texts(data)
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    semaphore = asyncio.Semaphore(MAX_PARALLEL_REQUESTS)
    generated = await asyncio.gather(
        *(generate_one(text, semaphore) for text in texts)
    )
    manifest = dict(generated)
    payload = json.dumps(manifest, ensure_ascii=False, indent=2)
    MANIFEST_FILE.write_text(
        "// Generated offline German speech map.\n"
        f"// Voice: {VOICE}\n"
        f"window.OFFLINE_SPEECH = {payload};\n",
        encoding="utf-8",
    )
    print(f"ready: {len(manifest)} unique clips using {VOICE}")


if __name__ == "__main__":
    asyncio.run(main())
