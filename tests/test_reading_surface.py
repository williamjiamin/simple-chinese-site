from pathlib import Path
import re

import pytest

CSS = (Path(__file__).resolve().parents[1] / "style.css").read_text(encoding="utf-8")
COLORS = dict(re.findall(r"--([\w-]+):\s*#([0-9a-f]{6});", CSS))


def lum(name):
    rgb = [v / 255 for v in bytes.fromhex(COLORS[name])]
    linear = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055)**2.4 for c in rgb]
    return sum(w * v for w, v in zip((.2126, .7152, .0722), linear))


@pytest.mark.parametrize("ink", ["ink", "muted", "accent", "tone-1", "tone-2", "tone-3", "tone-4"])
@pytest.mark.parametrize("paper", ["bg", "paper"])
def test_contrast(ink, paper):
    assert (lum(paper) + .05) / (lum(ink) + .05) >= 4.5


def test_no_network_or_animated_dependency():
    assert not re.search(r"@import|url\s*\(|animation\s*:", CSS, re.I)
    assert ":focus-visible" in CSS and "forced-colors: active" in CSS


def test_existing_tone_api():
    for i in range(1, 5):
        assert f".t{i} {{ color: var(--tone-{i}); }}" in CSS
