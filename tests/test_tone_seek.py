"""Offline contract and UI tests. The synthetic callback driver never emits audio."""
import json
import os
from itertools import combinations

import pytest

from tools.study_line import ROOT, SPEC, compile_deck, read_study, validate


def test_release_contract():
    deck = compile_deck()
    assert deck["contrasts"] == [list(p) for p in combinations(["ma1", "ma2", "ma3", "ma4"], 2)]
    assert {key: deck["cues"][key]["spoken"] for key in deck["pairs"]} == {
        "greeting": "ní hǎo", "one-day": "yì tiān", "negation": "bú shì", "neutral": "mā ma",
    }
    for cue in deck["cues"].values():
        assert (cue["start"], cue["end"]) == (0, len(cue["hanzi"]))
    for raw in (b'{"version":1,"version":1}', b'{"value":NaN}', b'\xff', b' ' * 1048577):
        with pytest.raises(ValueError):
            read_study(raw)


@pytest.mark.parametrize("path,value", [
    ("version", True), ("repeat", 3.0), ("gapMs", 249), ("gapMs", 2001), ("gapMs", False),
    ("network", True), ("contours.0.0", "麻"), ("contours.1.1", "ma3"),
    ("contours.0.2", "x\n"), ("contours.2", None), ("pairs.1", "neutral"),
    ("pairs.3", "unknown"), ("palette.0", "abcd"), ("palette.1.0", "#rrrrrr"),
    ("bridges.0.id", "greeting"), ("bridges.0.parts.0", "2"), ("bridges.0.focus", ""),
    ("bridges.0.reading.1", "jie8"), ("bridges.0.reading.0", "x2"),
    ("bridges.1.english", "\u202eunsafe"), ("bridges.2.extra", ""), ("bridges", []),
])
def test_schema_rejects(path, value):
    d = json.loads(SPEC.read_bytes())
    parts = [int(k) if k.isdigit() else k for k in path.split(".")]
    obj = d
    for k in parts[:-1]:
        obj = obj[k]
    obj[parts[-1]] = value
    with pytest.raises(ValueError):
        validate(d)


FAKE = """
  window.pending = new Map();
  let id = 0;
  window.setTimeout = (fn, ms) => { pending.set(++id, {fn, ms}); return id; };
  window.clearTimeout = id => pending.delete(id);
  window.fire = ms => {
    const next = [...pending].filter(([key, t]) => t.ms === ms);
    if (next.length !== 1) throw new Error("Expected exactly one timer at " + ms);
    const [key, t] = next[0]; pending.delete(key); t.fn();
  };
  window.log = [];
  window.mockVoices = [{lang:"zh-CN",localService:false}, {lang:"zh-TW",localService:true}];
  window.engine = {
    speak:u=>{if (!u.voice.localService) throw Error("Network voice"); log.push(u);},
    cancel:()=>{}, getVoices:()=>mockVoices,
    addEventListener:(k,fn)=>window.reloadVoices=fn
  };
  Object.defineProperty(window,'speechSynthesis',{value:engine});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(t){this.text=t}}});
"""


@pytest.mark.skipif(not os.getenv("CHINESE_BROWSER"), reason="Set CHINESE_BROWSER for offline UI checks")
def test_entire_sequence_and_interruption():
    from playwright.sync_api import sync_playwright
    errors, outgoing = [], []
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ["CHINESE_BROWSER"])
        page = browser.new_page()
        page.set_default_timeout(3000)
        page.context.set_offline(True)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.on("request", lambda r: outgoing.append(r.url) if not r.url.startswith("file:") else None)
        page.add_init_script(FAKE)
        page.goto((ROOT / "index.html").as_uri())
        assert page.locator(".listen-step").is_disabled()
        page.evaluate("mockVoices.push({lang:'zh-Hans-CN', localService:true}); reloadVoices()")
        result = page.evaluate("""() => {
          const $ = s => document.querySelector(s), latest = () => log.at(-1);
          const check = (ok, msg) => { if(!ok) throw Error(msg); };
          const pairs = ["妈麻", "妈马", "妈骂", "麻马", "麻骂", "马骂"];
          let starts = 0, played = 0;
          function seek(slider, i) {
            slider.value = i;
            slider.dispatchEvent(new Event("input"));
          }
          function drive(parent, words, i) {
            const slider = parent.querySelector("input");
            const button = parent.querySelector("button[data-cue]");
            const state = parent.querySelector(".reading-state");
            const before = log.length;
            seek(slider, i);
            check(before === log.length, "no automatic speech");
            button.click();
            starts++;
            for(let n=i; n<words.length; n++) {
              const utterance = latest();
              check(utterance.text === words[n] && utterance.voice.localService &&
                utterance.rate === .85, "utterance");
              check(+slider.value === n && state.textContent.startsWith("Queued"), "queued marker");
              utterance.onstart();
              check(state.textContent.startsWith("Playing"), "speaking");
              if (words.length === 6)
                check($('.side[aria-pressed=true]').dataset.side === "AB"[n%2], "current side");
              utterance.onend(); utterance.onend(); utterance.onerror(); utterance.onstart();
              played++;
              if (n+1 < words.length) {
                check(state.textContent.startsWith("Gap") && +slider.value === n, "gap");
                fire(650);
              }
            }
            check(log.length === before + words.length - i && !pending.size, "bounded");
            check(+slider.value === 0 && !button.hasAttribute("data-playing"), "replay");
          }
          pairs.forEach((pair, n) => {
            const select = $(".compare select");
            select.value = n;
            select.dispatchEvent(new Event("change"));
            for(let i=0;i<6;i++) drive($(".compare"), pair.repeat(3).split(""), i);
          });
          for (const card of document.querySelectorAll(".studio-card,.gloss details")) {
            if(card.tagName === "DETAILS") card.open = true;
            const word = card.querySelector("h3,summary span").textContent;
            for(let i=0;i<3;i++) drive(card,[word,word,word],i);
          }
          const play = $(".listen-step"), bar = $(".compare input");
          $(".side[data-side=B]").click();
          check(+bar.value === 1, "select B");
          play.click();
          const stale = latest();
          seek(bar, 4);
          check(!pending.size, "cleared timer on seek");
          play.click();
          stale.onstart(); stale.onend(); stale.onerror();
          check(+bar.value === 4 && play.dataset.playing, "reject stale");
          latest().onend();
          window.dispatchEvent(new Event("pagehide"));
          check(!pending.size && !play.dataset.playing, "cancel in gap");
          play.click(); fire(15000);
          check(!play.dataset.playing, "watchdog");
          play.click(); latest().onerror();
          check(!play.dataset.playing && !pending.size, "onerror");
          play.click(); latest().onend(); mockVoices.pop(); fire(650);
          check(play.disabled && !pending.size, "removed local voice");
          engine.getVoices = () => { throw new Error("voice list unavailable"); };
          reloadVoices();
          check(play.disabled, "voice list error");
          return [starts,played];
        }""")
        assert result == [57, 168]
        for width in (320, 360, 390, 580, 641, 768, 960, 961, 1041, 1120, 1344, 1440):
            page.set_viewport_size({"width": width, "height": 756})
            assert page.evaluate("""() => document.documentElement.scrollWidth <= innerWidth &&
              [...document.querySelectorAll('.scrub input, .listen-step, .compare select, .side')]
                .every(el => {
                  const r = el.getBoundingClientRect();
                  return r.width >= 44 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth;
                })"""), width
        page.evaluate("engine.getVoices=()=>[{lang:'cmn-SG',localService:true}];reloadVoices()")
        slider = page.locator(".compare input")
        slider.press("End")
        assert slider.input_value() == "5"
        page.locator(".listen-step").press("Enter")
        assert page.evaluate("log.at(-1).text") == "骂"
        page.keyboard.press("Escape")
        assert not errors and not outgoing
        browser.close()

@pytest.mark.skipif(not os.getenv("CHINESE_BROWSER"), reason="Set CHINESE_BROWSER for staged skew test")
def test_partial_deployment_keeps_static_readings(tmp_path):
    from playwright.sync_api import sync_playwright
    (tmp_path / "index.html").write_bytes((ROOT / "index.html").read_bytes())
    original = (ROOT / "home-tone.js").read_text("utf-8")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ["CHINESE_BROWSER"])
        for good, bad in (('"gapMs": 650', '"gapMs": 123'), ('"hanzi": "你好"', '"hanzi": "很好"'),
                          ('"spoken": "bú shì"', '"spoken": "bú shi"'), ('"end": 2','"end": 3')):
            assert good in original
            (tmp_path / "home-tone.js").write_bytes(original.replace(good, bad, 1).encode())
            page = browser.new_page()
            page.context.set_offline(True)
            page.add_init_script(FAKE)
            page.goto((tmp_path / "index.html").as_uri())
            assert page.locator(".cue,.listen-step").count() == 0
            assert page.locator(".studio-card").count() == 4
            page.locator("#tone-mode").click()
            assert page.locator("[data-example=greeting] .pair-reading").inner_text() == "nǐ hǎo"
            page.close()
        browser.close()
