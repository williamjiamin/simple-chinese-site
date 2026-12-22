// Presentation only: switch between precomputed, existing authored readings.
(() => {
  "use strict";
  const button = document.getElementById("tone-mode");
  const grid = document.getElementById("tone-examples");
  const caption = document.getElementById("tone-current");
  if (!button || !grid || !caption) return;
  const readings = grid.querySelectorAll("[data-citation][data-spoken]");
  const contours = grid.querySelectorAll("[data-mode]");
  button.hidden = false;
  button.addEventListener("click", () => {
    const spoken = button.getAttribute("aria-pressed") !== "true";
    const mode = spoken ? "spoken" : "citation";
    for (const row of readings) row.textContent = row.dataset[mode];
    for (const rail of contours) rail.hidden = rail.dataset.mode !== mode;
    caption.textContent = spoken ? "Spoken readings shown" : "Dictionary readings shown";
    button.setAttribute("aria-pressed", String(spoken));
  });
})();

// Enhance the existing study surface. All authored fallback cards stay in the HTML.
(() => {
  "use strict";
  // STUDY_DATA
  const deck = {
  "version": 1,
  "units": "syllable-index,start-inclusive,end-exclusive",
  "repeat": 3,
  "gapMs": 650,
  "palette": [
    [
      "#8D3028",
      "#FFBAB1",
      "#F6E2DC",
      "#432B2C"
    ],
    [
      "#805008",
      "#FFD17C",
      "#F9EDD5",
      "#433623"
    ],
    [
      "#21493A",
      "#B8EDCC",
      "#E3EDE2",
      "#253A31"
    ],
    [
      "#214F8F",
      "#A9C9FF",
      "#E5ECF9",
      "#263952"
    ],
    [
      "#49493E",
      "#E8E1D0",
      "#F2EBDD",
      "#3A372E"
    ]
  ],
  "contours": [
    [
      "妈",
      "ma1",
      "mother",
      "High level"
    ],
    [
      "麻",
      "ma2",
      "hemp",
      "Rising"
    ],
    [
      "马",
      "ma3",
      "horse",
      "Dipping"
    ],
    [
      "骂",
      "ma4",
      "scold",
      "Falling"
    ]
  ],
  "pairs": [
    "neutral",
    "greeting",
    "one-day",
    "negation"
  ],
  "bridges": [
    {
      "id": "review",
      "classical": "温故而知新",
      "modern": "复习学过的内容，就能有新的理解。",
      "english": "Review what you have learnt to gain a fresh understanding.",
      "word": "理解",
      "reading": [
        "li3",
        "jie3"
      ],
      "focus": "理",
      "radical": "王",
      "parts": [
        "王",
        "里"
      ]
    },
    {
      "id": "patience",
      "classical": "欲速则不达",
      "modern": "做事要有耐心，太急反而达不到目的。",
      "english": "Hurrying can keep you from your goal.",
      "word": "耐心",
      "reading": [
        "nai4",
        "xin1"
      ],
      "focus": "耐",
      "radical": "寸",
      "parts": [
        "而",
        "寸"
      ]
    },
    {
      "id": "others",
      "classical": "三人行，必有我师焉",
      "modern": "与别人同行，总有人值得我学习。",
      "english": "Among my companions there is always someone I can learn from.",
      "word": "别人",
      "reading": [
        "bie2",
        "ren2"
      ],
      "focus": "别",
      "radical": "刂",
      "parts": [
        "另",
        "刂"
      ]
    }
  ],
  "cues": {
    "ma1": {
      "hanzi": "妈",
      "reading": [
        "ma1"
      ],
      "citation": "mā",
      "spoken": "mā",
      "tones": [
        1
      ],
      "start": 0,
      "end": 1
    },
    "ma2": {
      "hanzi": "麻",
      "reading": [
        "ma2"
      ],
      "citation": "má",
      "spoken": "má",
      "tones": [
        2
      ],
      "start": 0,
      "end": 1
    },
    "ma3": {
      "hanzi": "马",
      "reading": [
        "ma3"
      ],
      "citation": "mǎ",
      "spoken": "mǎ",
      "tones": [
        3
      ],
      "start": 0,
      "end": 1
    },
    "ma4": {
      "hanzi": "骂",
      "reading": [
        "ma4"
      ],
      "citation": "mà",
      "spoken": "mà",
      "tones": [
        4
      ],
      "start": 0,
      "end": 1
    },
    "neutral": {
      "hanzi": "妈妈",
      "reading": [
        "ma1",
        "ma1"
      ],
      "citation": "mā mā",
      "spoken": "mā ma",
      "tones": [
        1,
        5
      ],
      "start": 0,
      "end": 2
    },
    "greeting": {
      "hanzi": "你好",
      "reading": [
        "ni3",
        "hao3"
      ],
      "citation": "nǐ hǎo",
      "spoken": "ní hǎo",
      "tones": [
        2,
        3
      ],
      "start": 0,
      "end": 2
    },
    "one-day": {
      "hanzi": "一天",
      "reading": [
        "yi1",
        "tian1"
      ],
      "citation": "yī tiān",
      "spoken": "yì tiān",
      "tones": [
        4,
        1
      ],
      "start": 0,
      "end": 2
    },
    "negation": {
      "hanzi": "不是",
      "reading": [
        "bu4",
        "shi4"
      ],
      "citation": "bù shì",
      "spoken": "bú shì",
      "tones": [
        2,
        4
      ],
      "start": 0,
      "end": 2
    },
    "review": {
      "hanzi": "理解",
      "reading": [
        "li3",
        "jie3"
      ],
      "citation": "lǐ jiě",
      "spoken": "lí jiě",
      "tones": [
        2,
        3
      ],
      "start": 0,
      "end": 2
    },
    "patience": {
      "hanzi": "耐心",
      "reading": [
        "nai4",
        "xin1"
      ],
      "citation": "nài xīn",
      "spoken": "nài xīn",
      "tones": [
        4,
        1
      ],
      "start": 0,
      "end": 2
    },
    "others": {
      "hanzi": "别人",
      "reading": [
        "bie2",
        "ren2"
      ],
      "citation": "bié rén",
      "spoken": "bié rén",
      "tones": [
        2,
        2
      ],
      "start": 0,
      "end": 2
    }
  }
};
  // END_DATA
  const $ = selector => document.querySelector(selector);
  const lab = $("#tone-lab"), opening = $(".opening"), lower = $(".lower");
  if (!lab || !opening || !lower || !$("#tone-mode")) return;
  const node = (tag, cls = "", text = "", lang = "") => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = text;
    if (lang) el.lang = lang;
    return el;
  };
  const link = (label, href) => {
    const el = node("a", "practice-link", label);
    el.href = href;
    return el;
  };
  const zh = text => node("span", "", text, "zh-Hans");
  const tone = text => node("span", "", text, "zh-Latn-pinyin");
  const button = (label, cls, fn) => {
    const el = node("button", cls, label);
    el.type = "button";
    el.addEventListener("click", fn);
    return el;
  };
  const home = $(".sc-home");
  deck.palette.forEach(([ink, , ground], i) => {
    home.style.setProperty("--tone-" + (i + 1), ink);
    home.style.setProperty("--fill-" + (i + 1), ground);
  });
  const stage = node("div", "sound-stage");
  const studio = node("section", "first-sounds");
  const h2 = node("h2", "study-kicker", "Tone Lab · The four contours");
  h2.id = "contours";
  studio.setAttribute("aria-labelledby", h2.id);
  const sounds = node("div", "sounds");
  const status = node("p", "voice-state");
  status.setAttribute("role", "status");
  status.id = "audio-availability";
  const tip = node("p", "lab-caption");
  const players = [];
  const synth = window.speechSynthesis;
  const local = () => {
    try {
      return synth && window.SpeechSynthesisUtterance && synth.getVoices().find(v =>
        v.localService === true && /^(zh|cmn)([-_]Hans)?[-_](CN|SG)$/i.test(v.lang));
    } catch { return null; }
  };
  let active = null, timer, serial = 0;
  function stop(message = "") {
    serial++;
    clearTimeout(timer);
    if (active) {
      active.textContent = active.dataset.idle;
      active.setAttribute("aria-label", active.dataset.label);
      active.removeAttribute("data-playing");
      active = null;
      synth.cancel();
    }
    status.textContent = message;
  }
  function refresh() {
    const voice = local();
    players.forEach(el => { el.disabled = !voice; });
    tip.textContent = voice ? "3× repeats the entire word. Press again or Escape to stop." :
      "To repeat a word, install a local Mandarin voice.";
    if (!voice) stop("Audio needs a local Mandarin voice. The diagrams work without one.");
    else if (!active) status.textContent = "Local voice · listening aid only. Press again to stop.";
  }
  function play(key, count) {
    const cue = deck.cues[key];
    const idle = count === 1 ? "▶" : "▶ " + count + "×";
    const btn = button(idle, "cue", () => {
      if (active === btn) { stop("Stopped."); return; }
      stop();
      if (!local()) { refresh(); return; }
      const ticket = serial;
      active = btn;
      btn.dataset.playing = "yes";
      btn.textContent = "■";
      btn.setAttribute("aria-label", "Stop " + cue.hanzi);
      const speak = n => {
        if (ticket !== serial) return;
        const voice = local();
        if (!voice) { refresh(); return; }
        const segment = Array.from(cue.hanzi).slice(cue.start, cue.end).join("");
        const utterance = new SpeechSynthesisUtterance(segment);
        utterance.voice = voice;
        utterance.lang = voice.lang;
        utterance.rate = 0.85;
        status.textContent = "Playing " + cue.hanzi + " · " + n + " of " + count;
        const fail = () => {
          if (ticket === serial) stop("Audio unavailable. Try another installed Mandarin voice.");
        };
        utterance.onerror = fail;
        utterance.onend = () => {
          if (ticket !== serial) return;
          clearTimeout(timer);
          if (n === count) stop("Finished " + cue.hanzi + ".");
          else timer = setTimeout(() => speak(n + 1), deck.gapMs);
        };
        timer = setTimeout(fail, 15000);
        try { synth.speak(utterance); } catch { fail(); }
      };
      speak(1);
    });
    btn.dataset.idle = idle;
    btn.dataset.label = "Play " + cue.hanzi + (count === 1 ? " once" : " three times");
    btn.setAttribute("aria-label", btn.dataset.label);
    btn.setAttribute("aria-describedby", status.id);
    btn.dataset.cue = key;
    btn.dataset.start = cue.start;
    btn.dataset.end = cue.end;
    players.push(btn);
    return btn;
  }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", () => stop());
  window.addEventListener("pageshow", refresh);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && active) stop("Stopped."); });

  const cadence = globalThis.SimpleChineseCadence;
  lab.querySelectorAll('svg').forEach(svg => {
    const suffix = svg.closest(".tone-chip")?.className.match(/tone-chip-([1-5])\b/);
    if (suffix) cadence?.draw(svg, Number(suffix[1]));
  });
  deck.contours.forEach(([hanzi,,meaning,label], i) => {
    const key = "ma" + (i + 1);
    const card = node("article", "contour");
    const head = node("h3");
    head.append(tone(deck.cues[key].spoken), node("span", "dot", " · "), zh(hanzi));
    const graph = node("div", "graph");
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 80 36");
    svg.setAttribute("aria-hidden", "true");
    cadence?.draw(svg, i + 1);
    graph.append(svg, node("span", "", (i + 1) + " · " + label));
    card.append(head, node("span", "sense", meaning), graph, play(key, 1));
    sounds.append(card);
  });
  studio.append(h2, sounds, status);
  opening.after(lab);
  opening.append(stage);
  stage.append(studio, lower);
  $(".path-line").textContent += " → SENTENCE";
  $(".hero .tagline").textContent = "Follow one sound into a word, then a sentence. Practise 535 structured lessons across HSK levels 1–6, from Pinyin and handwriting to a short bridge into Classical Chinese.";
  const boot = $("#bootcamp");
  const about = boot.nextElementSibling;
  const info = node("details", "boot-info");
  info.append(node("summary", "", "About the seven-day bootcamp"), about);
  boot.replaceWith(info);
  info.id = "bootcamp";
  const jump = $(".hero .jump");
  jump.textContent = "Practise tone pairs →";
  $(".hero-note").textContent = "No account required. No recording.";
  const privateNote = node("div", "privacy-preview");
  privateNote.append(node("strong", "", "Private by design"),
    node("p", "", "Study offline in the app. Progress stays on your device."));
  $(".hero").append(privateNote, info);
  $("#stroke-title").textContent = "Stroke Studio · Character tracing";
  const trace = $(".trace-guide");
  trace.textContent = "永";
  ["1","2","3","4","5"].forEach(n => trace.append(node("i", "", n)));
  const traceBody = $(".trace-panel div");
  traceBody.querySelector("p").lang = "en";
  traceBody.querySelector("p").replaceChildren(zh("永"), " · eternity");
  traceBody.append(link("Open Stroke Pad", "hanzi-strokes.html"));
  $("#curriculum-title").textContent = "Curriculum · HSK 1–6";
  const course = $(".course-map");
  const courseText = $("#curriculum p");
  course.before(node("p", "track-hint", "535 lessons · Classical Chinese bridge"));
  courseText.textContent = "5,000+ reading and writing exercises";
  $("#curriculum").append(link("Explore HSK 3–4", "hsk-bridge.html"));

  function colour(row, readings, digits) {
    row.replaceChildren();
    readings.split(" ").forEach((value, i) => {
      if (i) row.append(" ");
      const t = tone(value);
      t.style.color = "var(--tone-" + digits[i] + ")";
      row.append(t);
    });
  }
  function updatePairs() {
    const spoken = $("#tone-mode").getAttribute("aria-pressed") === "true";
    deck.pairs.forEach(key => {
      const card = $('[data-example="' + key + '"]');
      const row = card.querySelector(".pair-reading");
      const cue = deck.cues[key];
      const digits = spoken ? cue.tones : cue.reading.map(s => Number(s.slice(-1)) || 5);
      colour(row, spoken ? row.dataset.spoken : row.dataset.citation, digits);
      card.querySelector(".cue").hidden = !spoken;
    });
  }
  deck.pairs.forEach(key => {
    const card = $('[data-example="' + key + '"]');
    card.append(play(key, deck.repeat));
  });
  $("#tone-mode").addEventListener("click", () => { stop(); updatePairs(); refresh(); });
  updatePairs();
  lab.append(tip);
  // Export only the approved study fixture, never text scraped from the page,
  // the current speech state, or a learner's activity. Keep the generated block intact.
  function mountToneDeck() {
    const tray = node("section", "study-export");
    tray.setAttribute("aria-label", "Tone deck export");
    const description = node("div");
    const heading = node("strong", "", "Take the tones with you");
    const hint = node("p");
    description.append(heading, hint);
    const tools = node("div", "export-tools");
    const filter = node("label");
    const changesOnly = node("input");
    changesOnly.type = "checkbox";
    filter.append(changesOnly, " Changed readings only");
    const status = node("p", "export-status");
    status.setAttribute("role", "status");
    const fallback = node("textarea", "export-text");
    fallback.hidden = true;
    fallback.readOnly = true;
    fallback.rows = 5;
    fallback.setAttribute("aria-label", "Select and copy this tone deck");

    function rows() {
      const ids = Object.keys(deck.cues);
      if (!ids.length || deck.version !== 1) throw new Error("Invalid source");
      return ids.map(id => {
        const cue = deck.cues[id];
        const { hanzi, reading, citation, spoken, tones, start, end } = cue;
        if (!/^[a-z][a-z0-9-]*$/.test(id) || !/^\p{Script=Han}+$/u.test(hanzi) ||
            ![citation, spoken].every(value => typeof value === "string" &&
              /^[\p{L}\p{M}]+(?: [\p{L}\p{M}]+)*$/u.test(value) && value.split(" ").length === end) ||
            start !== 0 || end !== Array.from(hanzi).length || reading.length !== end ||
            !reading.every(s => /^[a-zü:]+[1-5]$/u.test(s)) ||
            tones.length !== end || !tones.every(t => Number.isInteger(t) && t >= 1 && t <= 5)) {
          throw new Error("Inconsistent source cue");
        }
        const citationTones = reading.map(s => Number(s.slice(-1)));
        const changes = tones.flatMap((t, i) => t === citationTones[i] ? [] : [i]);
        return { id, hanzi, citation, spoken, citationTones, spokenTones: tones,
          changedIndices: changes, start, end };
      }).filter(row => !changesOnly.checked || row.changedIndices.length);
    }
    function serialize(cards, csv) {
      if (!csv) return JSON.stringify({
        format: "mandarin-tones/1", language: "zh-Hans", sourceVersion: deck.version,
        units: deck.units, indexBase: 0, neutralTone: 5, changesOnly: changesOnly.checked,
        repeat: deck.repeat, gapMs: deck.gapMs, cards
      }, null, 2) + "\n";
      const fields = ["id", "hanzi", "citation", "spoken", "citationTones", "spokenTones",
        "changedIndices", "start", "end"];
      const quote = value => '"' + String(Array.isArray(value) ? value.join(" ") : value).replace(/"/g, '""') + '"';
      return "\uFEFF" + [fields, ...cards.map(card => fields.map(key => card[key]))]
        .map(row => row.map(quote).join(",")).join("\r\n") + "\r\n";
    }
    function clearCopy() {
      fallback.value = "";
      fallback.hidden = true;
      status.textContent = "";
    }
    function offer(text, format) {
      fallback.value = text;
      fallback.hidden = false;
      fallback.focus();
      fallback.select();
      status.textContent = "Select and copy the " + format + " below.";
    }
    function exportAs(format) {
      clearCopy();
      let data;
      try {
        const selected = rows();
        if (!selected.length) throw new Error("Empty deck");
        data = serialize(selected, format === "CSV");
      } catch {
        status.textContent = "Check the lesson readings before exporting.";
        return;
      }
      if (format === "Copy" || !("download" in document.createElement("a"))) {
        offer(data, "JSON");
        return;
      }
      try {
        const type = format === "CSV" ? "text/csv" : "application/json";
        const url = URL.createObjectURL(new Blob([data], { type: type + ";charset=utf-8" }));
        const anchor = node("a");
        anchor.href = url;
        anchor.download = (changesOnly.checked ? "tone-changes." : "tone-deck.") + format.toLowerCase();
        anchor.hidden = true;
        try {
          tray.append(anchor);
          anchor.click();
          status.textContent = "Download requested. If it did not start, choose Show text.";
        } finally {
          anchor.remove();
          setTimeout(() => URL.revokeObjectURL(url), 30000);
        }
      } catch {
        offer(data, format);
      }
    }
    function update() {
      clearCopy();
      try {
        const count = rows().length;
        hint.textContent = count + " cards · dictionary and spoken forms · on this device";
        tools.querySelectorAll("button").forEach(b => { b.disabled = !count; });
      } catch {
        tools.querySelectorAll("button").forEach(b => { b.disabled = true; });
        hint.textContent = "Export paused: check the lesson readings.";
      }
    }
    changesOnly.addEventListener("change", update);
    tools.append(filter, button("Save JSON", "", () => exportAs("JSON")),
      button("Save CSV", "", () => exportAs("CSV")),
      button("Show text", "", () => exportAs("Copy")));
    tray.append(description, tools, status, fallback);
    lab.append(tray);
    update();
  }
  mountToneDeck();

  const bridge = node("section", "classics");
  bridge.id = "classics";
  const title = node("h2", "", "From the classics to everyday speech");
  title.id = "classics-title";
  bridge.setAttribute("aria-labelledby", title.id);
  bridge.append(title, node("p", "", "Read the modern paraphrase. Open the word to see its parts, not its etymology."));
  const rows = node("div", "gloss-grid");
  deck.bridges.forEach(g => {
    const article = node("article", "gloss");
    const cue = deck.cues[g.id];
    const heading = node("h3", "", g.classical, "zh-Hans");
    const now = node("p", "modern", "", "zh-Hans");
    const pos = g.modern.indexOf(g.word);
    const before = g.modern.slice(0, pos), after = g.modern.slice(pos + g.word.length);
    now.append(before, node("strong", "", g.word), after);
    const details = node("details");
    const summary = node("summary");
    summary.append(zh(g.word), " · show components");
    const parts = node("p");
    parts.append(zh(g.focus), " = ", zh(g.parts.join(" + ")), " · radical ", zh(g.radical));
    const spoken = node("p");
    colour(spoken, cue.spoken, cue.tones);
    spoken.prepend("Spoken: ");
    const written = node("p");
    written.append("Dictionary: ", tone(cue.citation));
    details.append(summary, parts, written, spoken, play(g.id, deck.repeat));
    details.addEventListener("toggle", () => { if (!details.open && active && details.contains(active)) stop(); });
    article.append(heading, now, node("p", "", g.english), details);
    rows.append(article);
  });
  bridge.append(rows, link("Read the twelve bridge cards →", "hsk-bridge.html"));
  lab.after(bridge);
  refresh();
  synth?.addEventListener?.("voiceschanged", refresh);
  home.classList.add("line-ready");
})();
