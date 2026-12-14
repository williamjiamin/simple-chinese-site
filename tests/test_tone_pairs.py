from pathlib import Path
import subprocess
import sys

import pytest

from tools import tone_pairs

ROOT = Path(__file__).resolve().parents[1]


def test_page_rebuild(monkeypatch):
    monkeypatch.delenv("CHINESE_SITE_GUARD_DISABLED", raising=False)
    run = subprocess.run([sys.executable, "-m", "tools.tone_pairs"], cwd=ROOT, capture_output=True, check=True)
    assert (ROOT / "mandarin-tones.html").read_bytes() == run.stdout
    page = run.stdout.decode()
    assert page.count("<details>") == page.count('role="group"') == 6
    for pair in ("ní hǎo", "bú duì", "bù hǎo", "yì bēi", "yí yàng", "hén hǎo"):
        assert f'>{pair}</p>' in page


def test_no_disabled_recompile(monkeypatch):
    monkeypatch.setenv("CHINESE_SITE_GUARD_DISABLED", "1")
    run = subprocess.run([sys.executable, "-m", "tools.tone_pairs"], cwd=ROOT, capture_output=True)
    assert run.returncode == 1 and not run.stdout and b"disabled" in run.stderr


def test_cues_escaped(monkeypatch):
    monkeypatch.delenv("CHINESE_SITE_GUARD_DISABLED", raising=False)
    monkeypatch.setattr(tone_pairs, "PAIRS", (("你好", "ni3 hao3", "<tag>", "nǐ", "A & B"),))
    doc = tone_pairs.lesson().decode()
    assert "&lt;tag&gt;" in doc and "<tag>" not in doc and "A &amp; B" in doc


def test_malformed_card(monkeypatch):
    monkeypatch.delenv("CHINESE_SITE_GUARD_DISABLED", raising=False)
    monkeypatch.setattr(tone_pairs, "PAIRS", (("你好", "ni3", "hello", "nǐ", "bad"),))
    with pytest.raises(ValueError):
        tone_pairs.lesson()


def test_tone_browser():
    import os
    if not (exe := os.getenv("CHINESE_BROWSER")):
        pytest.skip("Set CHINESE_BROWSER to an installed Chromium executable")
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe)
        url = (ROOT / "mandarin-tones.html").as_uri()
        page = browser.new_page(viewport={"width": 320, "height": 650})
        page.set_default_timeout(4000)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.context.set_offline(True)
        page.goto(url)
        assert page.locator("#review").is_visible()
        assert page.locator("details[open]").count() == 0
        first = page.locator("article").first
        first.get_by_text("nǐ", exact=True).press("Enter")
        assert "Try the other" in first.locator('[role="status"]').inner_text()
        for card, right in zip(page.locator("article").all(), ["ní", "bú", "bù", "yì", "yí", "hén"], strict=True):
            card.get_by_text(right, exact=True).press("Space")
            assert card.locator("details[open]").count() == 1
        assert page.locator("#progress").inner_text() == "6 of 6 tried. 5 correct on the first try."
        page.locator("#again").click()
        assert page.locator("details[open]").count() == 0
        assert page.locator("article button:focus").count() == 1
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors
        plain = browser.new_page(java_script_enabled=False)
        plain.goto(url)
        assert not plain.locator("#review").is_visible()
        plain.locator("summary").first.click()
        assert "ní hǎo" in plain.locator("details").first.inner_text()
        browser.close()
