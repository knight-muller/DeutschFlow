"""Bundle a neutral German reference for each alphabet and IPA example word."""

from __future__ import annotations

import asyncio
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import edge_tts


ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "app" / "src" / "main" / "assets" / "www"
SOURCE = WEB / "pronunciation-data.js"
OUTPUT = WEB / "pronunciation-audio"
MANIFEST = WEB / "pronunciation-manifest.js"
VOICE = "de-DE-KatjaNeural"

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def words() -> list[str]:
    script = (
        "const fs=require('fs'),vm=require('vm');"
        "const sandbox={window:{}};vm.createContext(sandbox);"
        "vm.runInContext(fs.readFileSync(process.argv[1],'utf8'),sandbox);"
        "process.stdout.write(JSON.stringify([...new Set(sandbox.window.PRONUNCIATION_LESSONS.map(x=>x.word))]));"
    )
    result = subprocess.run(
        ["node", "-e", script, str(SOURCE)], check=True, capture_output=True, text=True, encoding="utf-8"
    )
    return json.loads(result.stdout)


async def generate(word: str, semaphore: asyncio.Semaphore) -> tuple[str, str]:
    name = hashlib.sha256((VOICE + "\0" + word).encode()).hexdigest()[:16] + ".mp3"
    destination = OUTPUT / name
    if destination.exists() and destination.stat().st_size > 1000:
        return word, name
    async with semaphore:
        temporary = destination.with_suffix(".tmp")
        for attempt in range(3):
            try:
                await edge_tts.Communicate(word, VOICE).save(str(temporary))
                if temporary.stat().st_size <= 1000:
                    raise RuntimeError("Empty clip")
                temporary.replace(destination)
                print(f"generated {word}", flush=True)
                return word, name
            except Exception:
                temporary.unlink(missing_ok=True)
                if attempt == 2:
                    raise
                await asyncio.sleep(2 * (attempt + 1))
    raise AssertionError("unreachable")


async def main() -> None:
    OUTPUT.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(5)
    pairs = await asyncio.gather(*(generate(word, semaphore) for word in words()))
    MANIFEST.write_text(
        "// Offline reference clips generated with a generic German synthetic voice.\n"
        + "window.PRONUNCIATION_AUDIO = "
        + json.dumps(dict(pairs), ensure_ascii=False, indent=2)
        + ";\n",
        encoding="utf-8",
    )
    print(f"ready: {len(pairs)} words", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
