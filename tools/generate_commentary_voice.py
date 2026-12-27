"""Render the original German commentary locally with qwentts.cpp VoiceDesign."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
import wave
from pathlib import Path

from generate_football_commentary import read_lessons


RADIO_VOICE = (
    "A male native German football commentator in his forties. Warm, slightly husky baritone "
    "with the natural cadence and clear consonants of a German sports radio play-by-play. "
    "Speak spontaneous, idiomatic Standard German into a close microphone. "
    "Let breaths and pauses follow the action."
)
PERFORMANCE = {
    "opening-whistle": "Eager and conversational at kickoff. Settle into relaxed play-by-play.",
    "offside-flag": "Build excitement with the forward pass and finish. Catch yourself at 'Moment', "
    "then drop to a measured explanation of the flag.",
    "final-whistle": "A burst of joy at full time. Drop back to an easy, thoughtful pace to explain the win.",
}
DEEP_BARITONE = (
    "A mature male native German radio football reporter, an unmistakably deep and slightly grainy "
    "baritone backed by chest resonance. Pitch sits around 105 Hz in normal speech. Warm up close, "
    "naturally excited in the match action. Speak clear native Standard German."
)
GERMAN_RADIO_VOICE = (
    "Ein fiktiver männlicher Fußballreporter, deutscher Muttersprachler, um die vierzig. "
    "Warmes, leicht raues Timbre in mittlerer bis tiefer Lage, klares Standarddeutsch. "
    "Er berichtet spontan ins Mikrofon eines deutschen Fußballradios. Natürliche Atemzüge, "
    "deutliche Konsonanten, wechselndes Tempo und hörbare Emotion. Trockenes Nahmikrofon."
)
GERMAN_PERFORMANCE = {
    "goalkeeper-save": "Beim Eckball konzentriert und erwartungsvoll. 'Der Kopfball!' kommt plötzlich, "
    "dann voller Überraschung und Begeisterung 'Was für eine Parade!'. Zum Schluss wieder ruhiger.",
    "late-equalizer": "In der Nachspielzeit zunächst unterdrückte Spannung, dann beim Pass schneller. "
    "Nach 'Jetzt der Schuss' eine halbe Sekunde Stille. 'Tor!' spontan laut und gedehnt über etwa "
    "eine Sekunde rufen, mit hoher Energie und hörbarer Erleichterung. 'Da ist der Ausgleich!' "
    "begeistert, dann kurz Luft holen und 'Eins zu eins' vor Freude fast fassungslos, langsamer.",
}
COUNTER_DIRECTION = (
    "Deep masculine native German radio voice, natural conversational cadence and precise articulation in German. "
    "A live football counterattack. Speed builds over the first two phrases. The shot bursts out with energy, "
    "then comes a breath and a disappointed, softer reaction to the miss. Voice only."
)

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="backslashreplace")


def wav_seconds(path: Path) -> float:
    with wave.open(str(path)) as wav:
        return wav.getnframes() / wav.getframerate()


def text_for(lesson: dict) -> str:
    return " ".join(line["de"].replace(" …", "...") for line in lesson["lines"])


def performance_for(title: str) -> tuple[str, int, str, str, str]:
    if title == "counter-attack":
        return COUNTER_DIRECTION, 1225, "0.56", "20", "1.08"
    if title in GERMAN_PERFORMANCE:
        direction = (
            GERMAN_RADIO_VOICE + " " + GERMAN_PERFORMANCE[title]
            + " Sprich nur den vorgegebenen Text, ohne zusätzliche Wörter, Musik oder Geräusche."
        )
        return direction, 18427, "0.72", "30", "1.12"
    voice = RADIO_VOICE if title == "opening-whistle" else DEEP_BARITONE
    seed = 32159 if title == "opening-whistle" else 42006
    direction = voice + " " + PERFORMANCE[title] + " Say only the supplied text. The audio is the commentator alone."
    return direction, seed, "0.72", "30", "1.12"


def synthesize_take(lesson: dict, target: Path, args: argparse.Namespace) -> None:
    title = lesson["id"]
    direction, seed, temperature, top_k, repetition_penalty = performance_for(title)
    temporary = target.with_suffix(".tmp")
    command = [
        str(args.runner), "--model", str(args.model), "--codec", str(args.codec),
        "--lang", "german", "--instruct", direction, "--seed", str(seed),
        "--temp", temperature, "--top-k", top_k, "--rep-pen", repetition_penalty,
        "--max-new", "480", "-o", str(temporary),
    ]
    print(f"{title}: rendering seed {seed}", flush=True)
    try:
        result = subprocess.run(
            command, input=text_for(lesson).encode("utf-8"), capture_output=True, timeout=360,
            env={**os.environ, "HOO_QWEN_TTS_THREADS": str(args.threads)},
        )
        target.with_suffix(".log").write_bytes(result.stderr)
        if result.returncode:
            raise RuntimeError(result.stderr.decode("utf-8", "replace")[-1200:])
        length = wav_seconds(temporary)
        if not 5 < length < 38:
            raise ValueError(f"Unusable take duration ({length:.1f}s)")
        temporary.replace(target)
        print(f"{title}: {length:.1f}s saved", flush=True)
    finally:
        temporary.unlink(missing_ok=True)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--runner", required=True, type=Path, help="Path to the qwen-tts executable")
    parser.add_argument("--model", required=True, type=Path, help="Qwen3-TTS VoiceDesign talker GGUF")
    parser.add_argument("--codec", required=True, type=Path, help="Matching 12 Hz codec GGUF")
    parser.add_argument("--episode", action="append", help="Episode ID; default is all six")
    parser.add_argument("--threads", type=int, default=8)
    args = parser.parse_args()
    args.output.mkdir(parents=True, exist_ok=True)
    lessons = read_lessons()
    if args.episode:
        lessons = [lesson for lesson in lessons if lesson["id"] in args.episode]
        if len(lessons) != len(set(args.episode)):
            parser.error("Unknown episode ID")
    for lesson in lessons:
        target = args.output / f'{lesson["id"]}.wav'
        if target.is_file():
            print(f'{lesson["id"]}: cached {wav_seconds(target):.1f}s', flush=True)
        else:
            synthesize_take(lesson, target, args)


if __name__ == "__main__":
    main()
