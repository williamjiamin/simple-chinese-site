"""The home links must wrap on a phone, never hide behind a sideways scroll."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


def test_home_nav_wraps():
    css = (ROOT / "home-study.css").read_text(encoding="utf-8")
    rule = re.search(r"\.sc-home \.sc-nav \{([^}]*)\}", css).group(1)
    assert re.search(r"flex-wrap:\s*wrap", rule)
    assert "overflow-x" not in rule
