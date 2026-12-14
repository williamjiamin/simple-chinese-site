"""Compare regenerated author data and exercise the real homepage locally.

Run from the site root: python3 -m tools.proof_raise_tone_studio --chromium PATH
Optional --out saves local QA screenshots only. No network beyond local HTTP.
"""
import argparse
from contextlib import contextmanager
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import threading

from .chinese_site_guard.display import load_payload
from .chinese_site_guard.home_cards import END, START, studio_cards


@contextmanager
def local_site(root):
    class QuietHandler(SimpleHTTPRequestHandler):
        def log_message(self, format, *args):
            pass
    with ThreadingHTTPServer(("127.0.0.1", 0), partial(QuietHandler, directory=str(root))) as server:
        worker = threading.Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            yield f"http://127.0.0.1:{server.server_port}"
        finally:
            server.shutdown()
            worker.join()


def main(argv=None):
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--chromium", required=True)
    cli.add_argument("--out", type=Path)
    args = cli.parse_args(argv)
    from playwright.sync_api import sync_playwright
    root = Path(__file__).resolve().parents[1]
    source = (root / "index.html").read_text(encoding="utf-8")
    before, sep, tail = source.partition(START)
    assert sep and tail.count(END) == 1
    generated = START + tail.partition(END)[0] + END
    payload = load_payload((root / "examples" / "phrases.json").read_bytes())
    assert studio_cards(payload) == generated
    assert len(payload["phrases"]) == 9
    with local_site(root) as address, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=args.chromium, headless=True,
            args=["--no-sandbox", "--disable-dev-shm-usage"])
        for width, height in [(1440, 980), (390, 844), (320, 700)]:
            page = browser.new_page(viewport={"width": width, "height": height})
            errors = []
            external = []
            page.on("pageerror", lambda err: errors.append(str(err)))
            page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
            def route(req):
                if req.request.url.startswith(address + "/"):
                    req.continue_()
                else:
                    external.append(req.request.url)
                    req.abort()
            page.route("**/*", route)
            assert page.goto(address + "/", wait_until="networkidle").ok
            assert page.locator("#tone-examples article").count() == 4
            assert page.locator(".course-map li").all_text_contents() == [f"HSK {x}" for x in range(1, 7)]
            widths = page.evaluate("() => [document.documentElement.scrollWidth, window.innerWidth]")
            assert widths[0] <= widths[1], (width, widths)
            assert page.locator(".opening").is_visible()
            control = page.get_by_role("button", name="Spoken tones")
            page.keyboard.press("Tab")
            assert page.locator(":focus").get_attribute("href") == "#main"
            for selector in [".sc-nav a", "#tone-mode", ".jump"]:
                for handle in page.locator(selector).element_handles():
                    assert handle.bounding_box()["height"] >= 44, (width, selector)
            if args.out:
                args.out.mkdir(parents=True, exist_ok=True)
                page.evaluate("() => document.activeElement.blur()")
                page.screenshot(path=args.out / f"home-{width}.png", full_page=True)
            assert control.get_attribute("aria-pressed") == "true"
            assert page.locator('[data-example="greeting"] .pair-reading').inner_text() == "ní hǎo"
            assert page.locator('[data-example="neutral"] .pair-reading').inner_text() == "mā ma"
            control.press("Space")
            assert control.get_attribute("aria-pressed") == "false"
            assert page.locator('[data-example="greeting"] .pair-reading').inner_text() == "nǐ hǎo"
            assert page.locator('[data-example="neutral"] .pair-reading').inner_text() == "mā mā"
            assert page.locator('.tone-rail[data-mode="citation"]:visible').count() == 4
            assert page.locator('.tone-rail[data-mode="spoken"]:visible').count() == 0
            assert page.locator("#tone-current").inner_text() == "Dictionary readings shown"
            control.press("Enter")
            assert control.get_attribute("aria-pressed") == "true"
            for h in ["#tone-lab", "#stroke-studio", "#curriculum"]:
                page.locator(f".sc-nav a[href='{h}']").first.click()
                assert page.url.endswith(h)
            assert not errors and not external, (errors,external)
            for name in ["privacy.html", "terms.html", "support.html"]:
                assert page.request.get(address + "/" + name).ok
            page.close()
            print(f"PASS {width}×{height}: cards, contours, navigation, keyboard, 44px targets, no overflow/network/errors")
        fallback = browser.new_page(java_script_enabled=False, viewport={"width": 390, "height": 844})
        fallback.goto(address + "/")
        assert fallback.locator('[data-example="greeting"] .pair-reading').inner_text() == "ní hǎo"
        assert fallback.locator("#tone-mode").is_hidden()
        assert fallback.locator('.tone-rail[data-mode="spoken"]:visible').count() == 4
        fallback.close()
        browser.close()
    print("SIMPLECHINESE_TONE_STUDIO PINS=author_data widths=3 no_js=PASS ALL=true")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
