"""Build DeutschFlow as one offline HTML file for opening directly on a PC."""

import base64
import json
from pathlib import Path
import re
from tempfile import NamedTemporaryFile


PROJECT = Path(__file__).resolve().parents[1]
WEB = PROJECT / "app" / "src" / "main" / "assets" / "www"
OUTPUT = PROJECT / "DeutschFlow_电脑版.html"


def data_url(path, mime):
    encoded = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{encoded}"


def inline_script(match):
    name = match.group(1)
    if name == "web-app.js":
        # A local file already includes the full course and needs no service worker.
        return ""
    source = (WEB / name).read_text(encoding="utf-8")
    if "</script" in source.lower():
        raise ValueError(f"Unsafe closing script tag in {name}")
    return f"<script>\n{source}\n</script>"


def inline_style(match):
    css = (WEB / match.group(1)).read_text(encoding="utf-8")
    return f"<style>\n{css}\n</style>"


def build():
    page = (WEB / "index.html").read_text(encoding="utf-8")
    page = re.sub(r'<link rel="stylesheet" href="([^"]+)"\s*/>', inline_style, page)
    page = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>', "", page)
    icon = data_url(WEB / "web-icon.png", "image/png")
    page = page.replace("</head>", f'<link rel="icon" href="{icon}">\n</head>')
    page = re.sub(r'<script src="([^"]+)"></script>', inline_script, page)
    if '<script src=' in page or 'rel="stylesheet"' in page:
        raise ValueError("Unbundled script or stylesheet in index.html")

    # file:// blocks fetches of sibling MP3s for pronunciation analysis. Embed
    # the same URLs for playback and for the reference audio decoded by Web Audio.
    paths = sorted(WEB.rglob("*.mp3"))
    start, end = page.split("<body>", 1)
    with NamedTemporaryFile("w", encoding="utf-8", dir=OUTPUT.parent, delete=False) as output:
        temporary = Path(output.name)
        try:
            output.write(start + "<body>\n<script>\nwindow.DEUTSCHFLOW_AUDIO = {\n")
            for path in paths:
                name = path.relative_to(WEB).as_posix()
                output.write(f'{json.dumps(name)}: "{data_url(path, "audio/mpeg")}",\n')
            output.write("};\n</script>\n" + end)
            output.close()
            temporary.replace(OUTPUT)
        finally:
            temporary.unlink(missing_ok=True)
    print(f"{OUTPUT.name} · {len(paths)} audio files · {OUTPUT.stat().st_size:,} bytes")


if __name__ == "__main__":
    build()
