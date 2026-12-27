"""Bundle neutral German reference speech for the 40 guided dialogue replies."""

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
AUDIO = WEB / "audio-roleplay-practice"
MANIFEST = WEB / "roleplay-practice-manifest.js"
VOICE = "de-DE-ConradNeural"

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def models() -> list[str]:
    script = (
        "const fs=require('fs'),vm=require('vm'),s={window:{}};vm.createContext(s);"
        "for(const f of process.argv.slice(1))vm.runInContext(fs.readFileSync(f,'utf8'),s);"
        "process.stdout.write(JSON.stringify([...new Set(s.window.ROLEPLAY_SCENES.flatMap(x=>x.steps.map(y=>y.model)))]));"
    )
    files = [WEB / "roleplay-data.js", WEB / "roleplay-extra-data.js"]
    result = subprocess.run(["node", "-e", script, *map(str, files)], check=True,
                            capture_output=True, text=True, encoding="utf-8")
    return json.loads(result.stdout)


async def generate(text: str, semaphore: asyncio.Semaphore) -> tuple[str, str]:
    name = hashlib.sha256((VOICE + "\0" + text).encode()).hexdigest()[:16] + ".mp3"
    target = AUDIO / name
    if target.exists() and target.stat().st_size > 1000:
        return text, name
    async with semaphore:
        for attempt in range(3):
            temporary = target.with_suffix(".tmp")
            try:
                await edge_tts.Communicate(text, VOICE).save(str(temporary))
                if temporary.stat().st_size <= 1000:
                    raise RuntimeError("empty audio")
                temporary.replace(target)
                print(f"generated: {text}", flush=True)
                return text, name
            except Exception:
                temporary.unlink(missing_ok=True)
                if attempt == 2:
                    raise
                await asyncio.sleep(2 * (attempt + 1))
    raise AssertionError("unreachable")


async def main() -> None:
    AUDIO.mkdir(exist_ok=True)
    semaphore = asyncio.Semaphore(5)
    pairs = await asyncio.gather(*(generate(text, semaphore) for text in models()))
    MANIFEST.write_text("// Generic synthetic German reference voice.\nwindow.ROLEPLAY_PRACTICE_AUDIO = "
                        + json.dumps(dict(pairs), ensure_ascii=False, indent=2) + ";\n", encoding="utf-8")
    print(f"ready: {len(pairs)} guided replies", flush=True)


if __name__ == "__main__":
    asyncio.run(main())
