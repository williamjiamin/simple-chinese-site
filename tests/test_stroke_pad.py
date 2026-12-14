from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class Models(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lines = []
        self.paths = []

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if "data-lines" in data:
            self.lines.append([tuple(map(int, line.split(","))) for line in data["data-lines"].split()])
        if tag in ("script", "link") and data.get("rel") != "canonical":
            self.paths.append(data.get("src", data.get("href")))


def models():
    parser = Models()
    parser.feed((ROOT / "hanzi-strokes.html").read_text(encoding="utf-8"))
    return parser


def test_step_order():
    lines = models().lines
    assert [len(v) for v in lines] == [1, 2, 3, 2]
    for rank in lines[:3]:
        assert all(x < u and y == v for x, y, u, v in rank)
        ys = [line[1] for line in rank]
        assert ys == sorted(set(ys))
    first, last = lines[-1]
    assert first[0] < last[0] == last[2] < first[2]
    assert last[1] < first[1] == first[3] < last[3]


def test_proportion():
    top, middle, bottom = (x2 - x1 for x1, _, x2, _ in models().lines[2])
    assert middle < top < bottom
    assert all(0 < v < 100 for model in models().lines for line in model for v in line)


def test_local_assets():
    assert set(models().paths) == {"hanzi-strokes.css", "hanzi-strokes.js", "style.css"}
    assert all((ROOT / name).is_file() for name in models().paths)


def test_browser_memory():
    import os
    import pytest
    if not (exe := os.getenv("CHINESE_BROWSER")):
        pytest.skip("Set CHINESE_BROWSER to an installed Chromium executable")
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=exe)
        url = (ROOT / "hanzi-strokes.html").as_uri()
        page = browser.new_page(viewport={"width": 360, "height": 800})
        page.context.set_offline(True)
        page.set_default_timeout(4000)
        errors = []
        page.on("pageerror", lambda exc: errors.append(str(exc)))
        page.goto(url)
        page.locator("#models button").nth(2).press("Enter")
        assert "Stroke 1 of 3" in page.locator("#cue").inner_text()
        page.locator("#step").press("Space")
        assert "Stroke 2 of 3" in page.locator("#cue").inner_text()
        page.locator("#memory").click()
        assert page.locator("#step").is_disabled()
        assert page.locator("#guide path").count() == 0
        page.locator("#pad").scroll_into_view_if_needed()
        box = page.locator("#pad").bounding_box()
        for y in [55, 101]:
            page.mouse.move(box["x"] + 42, box["y"] + y)
            page.mouse.down()
            page.mouse.move(box["x"] + 156, box["y"] + y, steps=5)
            page.mouse.up()
        assert page.locator("#ink path").count() == 2
        assert page.locator("#ink path").first.get_attribute("d").count("L") > 1
        page.locator("#undo").click()
        assert page.locator("#ink path").count() == 1
        page.locator("#memory").click()
        assert page.locator("#guide path").count() == 3
        assert page.locator("#ink path").count() == 1
        page.locator("#models button").last.click()
        assert page.locator("#ink path").count() == 0 and page.locator("#clear").is_disabled()
        page.locator("#step").click()
        assert "top to bottom" in page.locator("#cue").inner_text()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        assert not errors
        plain = browser.new_page(java_script_enabled=False)
        plain.goto(url)
        assert not plain.locator("#practice").is_visible()
        assert plain.locator("#key li").count() == 4
        browser.close()
