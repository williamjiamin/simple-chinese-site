"""Compile only the release fixtures into the existing two apps, with no network or runtime I/O."""
import json
import re
import sys
from pathlib import Path
from .chinese_site_guard.display import load_payload
from .chinese_site_guard.pinyin import Syllable, render_phrase

ROOT = Path(__file__).resolve().parents[1]
SPEC = ROOT / "examples" / "study-line.v1.json"
DECK = Path("core/src/main/kotlin/com/williamjiamin/simplechinese/core/pinyin/StudyDeck.kt")


def validate(data):
    if data["version"] != 1 or data["units"] != "syllable-index,start-inclusive,end-exclusive":
        raise ValueError("Unknown marker format")
    if data["repeat"] != 3 or type(data["gapMs"]) is not int or not 250 <= data["gapMs"] <= 2000:
        raise ValueError("Invalid loop")
    if len(data["palette"]) != 5 or not all(
        len(row) == 4 and all(re.fullmatch("#[0-9A-F]{6}", c) for c in row)
        for row in data["palette"]
    ):
        raise ValueError("Invalid tone colours")
    seen = set()
    for item in data["bridges"]:
        if set(item) != {"id","classical","modern","english","word","reading","focus","radical","parts"}:
            raise ValueError("Invalid gloss keys")
        for key in set(item) - {"reading","parts"}:
            if not isinstance(item[key], str) or not item[key].strip():
                raise ValueError("Missing gloss text")
        if item["id"] in seen or not re.fullmatch("[a-z-]+", item["id"]):
            raise ValueError("Duplicate or invalid gloss key")
        seen.add(item["id"])
        if (item["word"] not in item["modern"] or len(item["focus"]) != 1
                or item["focus"] not in item["word"] or item["radical"] not in item["parts"]
                or not isinstance(item["parts"], list) or not 2 <= len(item["parts"]) <= 5
                or not all(isinstance(p, str) and len(p) == 1 for p in item["parts"])
                or not isinstance(item["reading"], list) or len(item["reading"]) != len(item["word"])):
            raise ValueError("Invalid bridge association")


def compile_deck():
    data = json.loads(SPEC.read_text("utf-8"))
    validate(data)
    examples = load_payload((ROOT / "examples/phrases.json").read_bytes())
    pairs = {item["id"]: item for item in examples["phrases"]}
    cues = {}

    def cue(key, tokens):
        if key in cues or not 1 <= len(tokens) <= 8:
            raise ValueError("Invalid cue key or length")
        line = render_phrase(tokens, enabled=True)
        if not line["enabled"]:
            raise ValueError("Author's tone display disabled")
        cues[key] = dict(
            hanzi="".join(t.hanzi for t in tokens),
            reading=[t.pinyin for t in tokens],
            citation=line["citation"], spoken=line["spoken"],
            tones=[t["spoken_tone"] for t in line["tokens"]],
            start=0, end=len(tokens),
        )
    for i, (hanzi, syllable, _, _) in enumerate(data["contours"], 1):
        cue(f"ma{i}", [Syllable(hanzi, syllable)])
    for key in data["pairs"]:
        cue(key, [Syllable(**token) for token in pairs[key]["tokens"]])
    for g in data["bridges"]:
        cue(g["id"], [Syllable(h, s) for h,s in zip(g["word"],g["reading"],strict=True)])
    return {**data, "cues": cues}


def kotlin(d):
    def val(s):
        if isinstance(s, list):
            return "listOf(" + ", ".join(map(val, s)) + ")"
        return json.dumps(s, ensure_ascii=False).replace("$", "\\$")
    lines = [
        "package com.williamjiamin.simplechinese.core.pinyin", "",
        "// Generated from study-line.v1.json and the site’s approved phrase set.",
        "object StudyDeck {", f'    const val repeatCount = {d["repeat"]}',
        f'    const val gapMs = {d["gapMs"]}L', "    val palette = listOf(",
    ]
    for colors in d["palette"]:
        lines.append("        StudyTone(" + ", ".join("0xFF"+x[1:]+"L" for x in colors) + "),")
    lines.extend(["    )", "    val cues = mapOf("])
    for key, cue in d["cues"].items():
        lines.append(f"        {val(key)} to StudyCue(" +
                     ", ".join(val(x) for x in cue.values()) + "),")
    lines.extend(["    )", "    val bridges = listOf("])
    for gloss in d["bridges"]:
        keys = ["id","classical","modern","english","word","reading","focus","radical","parts"]
        lines.append("        BridgeGloss(" + ", ".join(val(gloss[k]) for k in keys) + "),")
    lines.extend(["    )", "}", ""])
    return "\n".join(lines)


def files(native=None):
    deck = compile_deck()
    js = ROOT / "home-tone.js"
    before, mark, after = js.read_text("utf-8").partition("  // STUDY_DATA\n")
    if not mark or "  // END_DATA" not in after:
        raise ValueError("Missing build markers")
    block = json.dumps(deck, ensure_ascii=False, indent=2)
    yield js, before + mark + "  const deck = " + block + ";\n  // END_DATA" + after.partition("  // END_DATA")[2]
    if native:
        yield native / DECK, kotlin(deck)


if __name__ == "__main__":
    import argparse
    cli = argparse.ArgumentParser()
    cli.add_argument("--native", type=Path)
    cli.add_argument("--check", action="store_true")
    args = cli.parse_args()
    for path, contents in files(args.native):
        if args.check:
            if path.read_text("utf-8") != contents:
                sys.exit("Study data is stale: " + path.name)
        else:
            path.write_text(contents, encoding="utf-8")
