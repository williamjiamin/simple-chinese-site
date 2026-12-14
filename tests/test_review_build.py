"""Minimal synthetic markup for the staging contract, not missing site copy."""
import json
import re
import subprocess
import sys
from xml.etree import ElementTree as ET

import pytest

from tools.stage_reading_site import BASE, CORE, build, enrich

SHELL = """<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Test route</title><link rel="stylesheet" href="style.css"></head>
<body><main><h1>Testing</h1><nav><a href="privacy.html">Info</a></nav>
<p>Local test content</p></main></body></html>"""


@pytest.fixture
def site(tmp_path):
    src = tmp_path / "src"
    src.mkdir()
    for name in CORE:
        (src / name).write_text(SHELL, encoding="utf-8")
    (src / "style.css").write_text("body{}")
    (src / "private.csv").write_text("do not copy")
    return src, tmp_path / "result"


def test_cli(site):
    src, out = site
    proc = subprocess.run([sys.executable, "-m", "tools.stage_reading_site", str(src), str(out)],
                          check=True, capture_output=True)
    assert json.loads(proc.stdout) == {"pages": 4, "assets": 1, "practice_links": 0, "issues": []}
    text = (out / "index.html").read_text(encoding="utf-8")
    assert json.loads(re.search(r'ld\+json">(.*?)</script>', text)[1])["url"] == BASE
    locs = [x.text for x in ET.parse(out / "sitemap.xml").findall(".//{*}loc")]
    assert locs == [BASE, BASE + "support.html", BASE + "privacy.html", BASE + "terms.html"]
    assert not (out / "private.csv").exists()
    assert (src / "index.html").read_text(encoding="utf-8") == SHELL
    with pytest.raises(ValueError):
        build(src, out)


def test_opt_in_links(site):
    src, out = site
    (src / "mandarin-tones.html").write_text(
        SHELL.replace("</head>", '<meta name="description" content="Test"></head>'))
    with pytest.raises(ValueError, match="mandarin-tones.css"):
        build(src, out)
    for ext in ("css", "js"):
        (src / ("mandarin-tones." + ext)).touch()
    assert build(src, out)["practice_links"] == 1
    home = (out / "index.html").read_text(encoding="utf-8")
    assert "mandarin-tones.html" in home and "hanzi-strokes" not in home
    assert home.index("mandarin-tones.html") < home.index("privacy.html")


@pytest.mark.parametrize("extra", ['<link rel="canonical" href="https://other.invalid/">',
                                   '<meta name="description" content="">',
                                   '<script type="application/ld+json">{}</script>'])
def test_conflicts(extra):
    with pytest.raises(ValueError):
        enrich(SHELL.replace("</head>", extra + "</head>"), "index.html", BASE, [])


def test_guard_rejects_bad_tree(site):
    src, out = site
    (src / "support.html").write_text(SHELL.replace("privacy.html", "not-found.html"))
    with pytest.raises(ValueError, match="link.missing"):
        build(src, out)
    assert not out.exists()


def test_symlink(site):
    src, out = site
    (src / "terms.html").unlink()
    (src / "terms.html").symlink_to(src / "index.html")
    with pytest.raises(ValueError, match="terms.html"):
        build(src, out)
    assert not out.exists()


def test_source_guard(site):
    src, _ = site
    with pytest.raises(ValueError, match="outside"):
        build(src, src / "stage")
