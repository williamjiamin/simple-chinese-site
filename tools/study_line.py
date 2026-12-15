"""Compile only the release fixtures into the existing two apps, with no network or runtime I/O."""
import json
from itertools import combinations
import re
import unicodedata
import sys
from pathlib import Path
from .chinese_site_guard.data_schema import _check
from .chinese_site_guard.display import load_payload, _no_duplicates
from .chinese_site_guard.pinyin import Syllable, render_phrase, mark_syllable

ROOT = Path(__file__).resolve().parents[1]
SPEC = ROOT / "examples" / "study-line.v1.json"
DECK = Path("core/src/main/kotlin/com/williamjiamin/simplechinese/core/pinyin/StudyDeck.kt")


SCHEMA = ROOT / "schemas" / "study-line.v1.schema.json"
NUMBERED = re.compile(r"[a-zü]{1,11}[1-5]")
PAIR_IDS = ["neutral", "greeting", "one-day", "negation"]


def _text(value):
    if (value != value.strip() or not value or unicodedata.normalize("NFC", value) != value
            or any(unicodedata.category(c) in {"Cc", "Cf", "Cs"} or c == "�" for c in value)):
        raise ValueError("Invalid study text")


def validate(data):
    _check(data, json.loads(SCHEMA.read_text("utf-8")), "study")
    if not 250 <= data["gapMs"] <= 2000:
        raise ValueError("Invalid loop")
    if data["pairs"] != PAIR_IDS:
        raise ValueError("Study rows must follow the four authored HTML cards")
    if len(set(map(tuple, data["palette"]))) != 5:
        raise ValueError("Repeated palette row")
    seen = set(data["pairs"])
    for i, row in enumerate(data["contours"], 1):
        for value in row:
            _text(value)
        key = f"ma{i}"
        if row[:2] != ["妈麻马骂"[i-1], key]:
            raise ValueError("Invalid minimal contrast")
        seen.add(key)
    for item in data["bridges"]:
        for key in set(item) - {"reading", "parts"}:
            _text(item[key])
        if item["id"] in seen:
            raise ValueError("Duplicate or reserved gloss key")
        seen.add(item["id"])
        for value in item["parts"] + item["reading"]:
            _text(value)
        for syllable in item["reading"]:
            mark_syllable(syllable)
        if (item["word"] not in item["modern"] or item["focus"] not in item["word"]
                or item["radical"] not in item["parts"] or len(item["reading"]) != len(item["word"])):
            raise ValueError("Invalid bridge association")


def read_study(raw):
    if len(raw) > 1_048_576:
        raise ValueError("Study file exceeds 1 MiB")
    data = json.loads(raw.decode("utf-8"), object_pairs_hook=_no_duplicates)
    validate(data)
    return data


def compile_deck():
    data = read_study(SPEC.read_bytes())
    examples = load_payload((ROOT / "examples/phrases.json").read_bytes())
    pairs = {item["id"]: item for item in examples["phrases"]}
    cues = {}

    def cue(key, tokens):
        if key in cues or not 1 <= len(tokens) <= 8:
            raise ValueError("Invalid cue key or length")
        if any(not NUMBERED.fullmatch(t.pinyin) or not re.fullmatch("[㐀-䶿一-鿿]", t.hanzi)
               for t in tokens):
            raise ValueError("Expected one character per numbered syllable")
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
    contrasts = [list(keys) for keys in combinations(cues, 2)]
    for key in data["pairs"]:
        if key not in pairs or len(pairs[key]["tokens"]) != 2:
            raise ValueError(f"Missing two-syllable phrase: {key}")
        cue(key, [Syllable(**token) for token in pairs[key]["tokens"]])
    for g in data["bridges"]:
        cue(g["id"], [Syllable(h, s) for h,s in zip(g["word"],g["reading"],strict=True)])
    return {**data, "cues": cues, "contrasts": contrasts}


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
    lines.append("    )")
    lines.append("    val meanings = mapOf(")
    for _, key, meaning, _ in d["contours"]:
        lines.append(f"        {val(key)} to {val(meaning)},")
    lines.extend(["    )", "    val contrasts = listOf("])
    for pair in d["contrasts"]:
        lines.append(f"        {val(pair)},")
    lines.extend([
        "    )", "", "    init {",
        "        require(repeatCount == 3 && gapMs in 250L..2_000L)",
        "        require(palette.size == 5 && palette.distinct().size == 5)",
        "        val ids = meanings.keys.toList()",
        '        require(ids == listOf("ma1", "ma2", "ma3", "ma4"))',
        "        require(contrasts == ids.flatMapIndexed { i, a -> ids.drop(i + 1).map { b -> listOf(a, b) } })",
        "        ids.forEachIndexed { i, key ->",
        "            val cue = cues.getValue(key)",
        "            require(cue.reading.single() == key && cue.tones.single() == i + 1)",
        "        }",
        "        require(bridges.all { it.word == cues.getValue(it.id).markedText() &&",
        "            it.reading == cues.getValue(it.id).reading })",
        "    }", "}", "",
    ])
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
            if path.read_bytes() != contents.encode("utf-8"):
                sys.exit("Study data is stale: " + path.name)
        else:
            path.write_bytes(contents.encode("utf-8"))
