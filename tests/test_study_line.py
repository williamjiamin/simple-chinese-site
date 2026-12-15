"""Exercise the real home and the cross-repository reading contract offline."""
import json
import os
from copy import deepcopy
from pathlib import Path

import pytest
from tools.study_line import ROOT, SPEC, compile_deck, files, validate


def test_assets_are_current():
    native = ROOT.parent / "SimpleChinese-android"
    for path, expected in files(native if native.is_dir() else None):
        assert path.read_text("utf-8") == expected


def test_spoken_matches_approved_html_and_markers():
    deck = compile_deck()
    text = (ROOT / "index.html").read_text("utf-8")
    cards = (ROOT / "hsk-bridge.html").read_text("utf-8")
    assert len(deck["cues"]) == 11
    for key in deck["pairs"]:
        cue = deck["cues"][key]
        part = text.split(f'data-example="{key}"')[1].split("</article>")[0]
        assert f'data-spoken="{cue["spoken"]}"' in part
        assert f'data-citation="{cue["citation"]}"' in part
    for item in deck["bridges"]:
        assert f'>{item["word"]}</span>' in cards
    for cue in deck["cues"].values():
        assert cue["start"] == 0
        assert cue["end"] == len(cue["reading"]) == len(cue["hanzi"]) == len(cue["tones"])


def luminance(color):
    values = [x / 255 for x in bytes.fromhex(color[1:])]
    return sum(w * (x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4)
               for x, w in zip(values, (.2126, .7152, .0722)))


def test_contrast_against_tokens_and_page():
    for light, dark, paper, slate in compile_deck()["palette"]:
        for ink, bg in [(light, paper), (dark, slate), (light, "#F7F4EC"), (dark, "#2A2621")]:
            a,b = sorted(map(luminance, (ink,bg)))
            assert (b + .05) / (a + .05) >= 4.5


@pytest.mark.parametrize("fault", ["duplicate","radical","modern","parts","reading","units","palette","gap","repeat"])
def test_reject_invalid_study_data(fault):
    data = json.loads(SPEC.read_text("utf-8"))
    if fault == "duplicate":
        data["bridges"].append(deepcopy(data["bridges"][0]))
    elif fault == "palette":
        data["palette"][0][0] = "#123"
    elif fault in {"units","gap","repeat"}:
        data["gapMs" if fault == "gap" else fault] = -1
    else:
        data["bridges"][0][fault] = [] if fault in {"parts","reading"} else "x"
    with pytest.raises(ValueError):
        validate(data)


@pytest.mark.skipif(not os.getenv("CHINESE_BROWSER"), reason="set CHINESE_BROWSER for local browser proof")
def test_keyboard_accessibility_and_local_audio():
    from playwright.sync_api import sync_playwright
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ["CHINESE_BROWSER"])
        url = (ROOT / "index.html").as_uri()
        for width in (320,390,768,1041,1120,1344):
            errors = []
            page = browser.new_page(viewport={"width":width,"height":756})
            page.set_default_timeout(3000)
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.context.set_offline(True)
            page.add_init_script("""
              window.spoken = [];
              window.mockVoices = [{lang:'zh-CN',localService:false}];
              window.engine = {getVoices:()=>window.mockVoices, cancel:()=>{},
                addEventListener:(k,cb)=>window.refreshVoices=cb,
                speak:u=>{window.spoken.push(u.text);window.lastVoice=u;}};
              Object.defineProperty(window,'speechSynthesis',{value:window.engine});
              Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class{constructor(t){this.text=t;}}});
            """)
            page.goto(url)
            assert page.locator("main h1").count() == 1
            assert page.locator("button.cue:disabled").count() == 11
            assert page.locator(".contour").count() == 4
            assert page.locator(".gloss").count() == 3
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert page.evaluate("""() => {
              const ids = Array.from(document.querySelectorAll('[id]'),n=>n.id);
              return new Set(ids).size === ids.length &&
                [...document.querySelectorAll('[aria-labelledby],[aria-controls]')].every(n=>
                  (n.getAttribute('aria-labelledby') || n.getAttribute('aria-controls')).split(' ').every(id=>document.getElementById(id)));
            }""")
            page.keyboard.press("Tab")
            assert page.locator(":focus").get_attribute("href") == "#main"
            page.evaluate("window.mockVoices.push({lang:'zh-CN',localService:true}); refreshVoices()")
            for cue in page.locator("button.cue:visible").all():
                assert cue.get_attribute("aria-label")
                box = cue.bounding_box()
                assert box["height"] >= 44 and box["width"] >= 44
            mode = page.locator("#tone-mode")
            pair = page.locator("[data-cue=greeting]")
            mode.press("Space")
            assert not pair.is_visible()
            assert page.locator('[data-example=greeting] .pair-reading').inner_text() == "nǐ hǎo"
            mode.press("Enter")
            assert page.locator('[data-example=greeting] .pair-reading').inner_text() == "ní hǎo"
            pair.press("Enter")
            assert page.evaluate("lastVoice.text") == "你好"
            assert page.evaluate("lastVoice.voice.localService")
            page.keyboard.press("Escape")
            page.evaluate("lastVoice.onend()")
            assert page.locator("[data-playing]").count() == 0
            page.locator(".gloss summary").first.press("Enter")
            page.locator("[data-cue=review]").press("Space")
            assert page.evaluate("lastVoice.text") == "理解"
            if width == 1344:
                for n in (3, 4):
                    page.evaluate("lastVoice.onend()")
                    page.wait_for_function("n => spoken.length === n", arg=n)
                page.evaluate("lastVoice.onend()")
                page.wait_for_timeout(700)
                assert page.evaluate("spoken") == ["你好", "理解", "理解", "理解"]
                assert page.locator("[data-playing]").count() == 0
            assert not errors, errors
            page.close()
        browser.close()
