"""Visual presentation for four existing author-annotated study pairs.

Tone numbers come from the existing rule engine. Diagrams are stylized guides,
not measured audio, a score, or an absolute pitch prescription.
"""
from .display import _escape, validate_payload
from .pinyin import Syllable, render_phrase

PAIR_IDS = ("neutral", "greeting", "one-day", "negation")
LABELS = {
    1: ("1", "High level", "M3 6H29"),
    2: ("2", "Rising", "M3 21C13 21 20 6 29 6"),
    3: ("3", "Dipping", "M3 10C11 10 11 23 17 23S24 10 29 7"),
    4: ("4", "Falling", "M3 6C14 6 21 21 29 21"),
    5: ("N", "Neutral", ""),
}
START = "<!-- TONE_STUDIO_BEGIN -->"
END = "<!-- TONE_STUDIO_END -->"


def _tone_rail(rows, key, title, hidden=False):
    out = [f'<span class="tone-rail" data-mode="{key}"{" hidden" if hidden else ""}>']
    for row in rows:
        n = row[key + "_tone"]
        label, hint, path = LABELS[n]
        guide = (
            f'<path d="{path}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'
            if path else '<circle cx="16" cy="14" r="3" fill="currentColor"/>'
        )
        out.append(
            f'<span class="tone-chip tone-chip-{n}" role="img" aria-label="{title}: '
            f'{"tone " + label + ", " + hint.lower() if n != 5 else hint}">{label}'
            f'<svg viewBox="0 0 32 28" aria-hidden="true" focusable="false">{guide}</svg></span>'
        )
    out.append("</span>")
    return "".join(out)


def studio_cards(payload):
    validate_payload(payload)
    by_id = {p["id"]: p for p in payload["phrases"]}
    tiles = []
    for ordinal, identifier in enumerate(PAIR_IDS, 1):
        if identifier not in by_id:
            raise ValueError(f"Missing approved example: {identifier}")
        sample = by_id[identifier]
        result = render_phrase([Syllable(**token) for token in sample["tokens"]], enabled=True)
        if not result["enabled"]:
            raise ValueError("The pinyin display kill switch is active")
        rows = result["tokens"]
        spoken, citation = (_escape(result[k]) for k in ("spoken", "citation"))
        hanzi = _escape("".join(token["hanzi"] for token in sample["tokens"]))
        tiles.append(
            f'<article class="studio-card" data-example="{identifier}">'
            f'<p class="tile-kicker">PAIR {ordinal:02}</p>'
            f'<h3 lang="zh-Hans">{hanzi}</h3>'
            '<p class="pair-reading" lang="zh-Latn-pinyin" '
            f'data-spoken="{spoken}" data-citation="{citation}">{spoken}</p>'
            + _tone_rail(rows, "spoken", "Spoken")
            + _tone_rail(rows, "citation", "Dictionary", hidden=True)
            + f'<p class="pair-meaning">{_escape(sample["translation"])}</p>'
            '</article>'
        )
    return START + "\n" + "\n".join(tiles) + "\n" + END
