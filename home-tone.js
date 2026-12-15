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
  },
  "contrasts": [
    [
      "ma1",
      "ma2"
    ],
    [
      "ma1",
      "ma3"
    ],
    [
      "ma1",
      "ma4"
    ],
    [
      "ma2",
      "ma3"
    ],
    [
      "ma2",
      "ma4"
    ],
    [
      "ma3",
      "ma4"
    ]
  ]
};
  // END_DATA
  const $ = selector => document.querySelector(selector);
  const lab = $("#tone-lab"), opening = $(".opening"), lower = $(".lower");
  if (!lab || !opening || !lower || !$("#tone-mode")) return;
  // Generated in one pass; a partially updated file must not read a different
  // phrase than the visible fallback. Keep the four static cards if stale.
  function matchesDeck() {
    try {
      const ids = deck.contours.map(([, key]) => key);
      const expected = ids.flatMap((a, i) => ids.slice(i + 1).map(b => [a, b]));
      if (deck.version !== 1 || deck.units !== "syllable-index,start-inclusive,end-exclusive" ||
          deck.repeat !== 3 || !Number.isInteger(deck.gapMs) || deck.gapMs < 250 || deck.gapMs > 2000 ||
          ids.join(",") !== "ma1,ma2,ma3,ma4" || deck.pairs.join(",") !== "neutral,greeting,one-day,negation" ||
          JSON.stringify(expected) !== JSON.stringify(deck.contrasts)) return false;
      const keys = ids.concat(deck.pairs, deck.bridges.map(item => item.id));
      if (new Set(keys).size !== keys.length || Object.keys(deck.cues).length !== keys.length) return false;
      for (const key of keys) {
        const c = deck.cues[key], n = Array.from(c.hanzi).length;
        if (c.start !== 0 || c.end !== n || n < 1 || n > 8 ||
            c.reading.length !== n || c.tones.length !== n ||
            !c.reading.every(s => /^[a-zü]+[1-5]$/.test(s)) ||
            !c.tones.every(t => Number.isInteger(t) && t >= 1 && t <= 5) ||
            c.spoken.split(" ").length !== n || c.citation.split(" ").length !== n) return false;
      }
      return deck.contours.every(([hanzi, key], i) => {
        const cue = deck.cues[key];
        return cue.hanzi === hanzi && cue.reading[0] === key && cue.tones[0] === i + 1;
      }) && deck.bridges.every(g => deck.cues[g.id].hanzi === g.word) &&
        deck.pairs.every(key => {
          const card = $('[data-example="' + key + '"]'), c = deck.cues[key];
          const row = card.querySelector(".pair-reading").dataset;
          return card.querySelector("h3").textContent === c.hanzi && c.spoken === row.spoken &&
            c.citation === row.citation;
        });
    } catch { return false; }
  }
  if (!matchesDeck()) return;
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
  const players = new Set();
  let synth;
  try { synth = window.speechSynthesis; } catch { /* Speech API is optional. */ }
  const local = () => {
    try {
      return synth && window.SpeechSynthesisUtterance && synth.getVoices().find(v =>
        v.localService === true && /^(zh|cmn)([-_]Hans)?[-_](CN|SG)$/i.test(v.lang));
    } catch { return null; }
  };
  // Tick = one whole utterance. No fabricated syllable times or split sandhi.
  // A drag selects a new start; only a deliberate Play action queues speech.
  let active = null, timer, serial = 0;
  function stop(message = "", phase = "Stopped") {
    serial++;
    clearTimeout(timer);
    const previous = active;
    active = null;
    if (previous) {
      previous.reset(phase);
      try { synth.cancel(); } catch { /* Keep the stale callbacks invalid. */ }
    }
    status.textContent = message;
  }
  function refresh() {
    const voice = local();
    players.forEach(el => { el.disabled = !voice; });
    tip.textContent = voice ? "Each tick is one whole reading. Move to a tick, then press Play. Press again or Escape to stop." :
      "Audio needs an installed Mandarin voice. You can still compare the readings.";
    if (!voice) stop("Audio needs a local Mandarin voice. The diagrams work without one.");
    else if (!active) status.textContent = "Local voice · listening aid only. Press again to stop.";
  }
  function transport(keys, count, options = {}) {
    const contrast = keys.length === 2;
    const steps = Array.from({ length: count }, (_, i) => keys.map((key, j) => ({
      key, pass: i + 1, side: contrast ? "AB"[j] : "", cue: deck.cues[key]
    }))).flat();
    const name = keys.map(key => deck.cues[key].hanzi).join(" then ");
    const idle = contrast ? "Play A then B · 3×" : count === 1 ? "" : count + "×";
    const btn = button(idle, contrast ? "listen-step" : "cue", start);
    const scrub = node("div", "scrub");
    const slider = node("input");
    slider.type = "range";
    slider.min = 0;
    slider.max = steps.length - 1;
    slider.step = 1;
    slider.setAttribute("aria-label", "Choose a reading for " + name);
    const readout = node("span", "reading-state");
    readout.setAttribute("role", "status");
    scrub.append(slider, readout);
    btn.setAttribute("aria-describedby", status.id);
    btn.dataset.cue = keys.join("-");
    btn.dataset.start = steps[0].cue.start;
    btn.dataset.end = steps[0].cue.end;
    players.add(btn);
    let index = 0;
    const control = { btn, scrub, select, reset };
    function draw(i, phase) {
      index = i;
      const { side, pass, cue } = steps[i];
      slider.value = i;
      const label = [side, cue.hanzi, cue.spoken, pass + " / " + count].filter(Boolean).join(" · ");
      slider.setAttribute("aria-valuetext", label);
      readout.textContent = phase + " · " + label;
      options.highlight?.(side, phase);
      const playing = active === control;
      if (playing) {
        btn.dataset.playing = "yes";
        btn.textContent = contrast ? "Stop" : "";
        btn.setAttribute("aria-label", "Stop " + name);
      } else {
        btn.removeAttribute("data-playing");
        btn.textContent = i ? (contrast ? "Play from here" : (count - i) + "×") : idle;
        const suffix = count === 1 ? " once" : i ? " from " + label : " three times";
        btn.setAttribute("aria-label", "Play " + name + suffix);
      }
    }
    function reset(phase) {
      draw(phase === "Unavailable" ? index : 0, phase === "Finished" ? "Replay" : phase);
    }
    function select(i) {
      if (!Number.isInteger(i) || i < 0 || i >= steps.length) return;
      if (active) stop("Stopped.");
      draw(i, "Selected");
    }
    slider.addEventListener("input", () => select(slider.valueAsNumber));
    function start() {
      if (active === control) { stop("Stopped."); return; }
      stop();
      if (!local()) { refresh(); return; }
      const ticket = serial;
      active = control;
      function speak(i) {
        if (ticket !== serial) return;
        const voice = local();
        if (!voice) { refresh(); return; }
        const { cue, pass, side } = steps[i];
        const segment = Array.from(cue.hanzi).slice(cue.start, cue.end).join("");
        let settled = false;
        const fail = () => {
          if (ticket !== serial || settled) return;
          settled = true;
          stop("Audio unavailable. Try another installed Mandarin voice.", "Unavailable");
        };
        draw(i, "Queued");
        try {
          const utterance = new SpeechSynthesisUtterance(segment);
          utterance.voice = voice;
          if (utterance.voice !== voice || !utterance.voice.localService) { fail(); return; }
          utterance.lang = voice.lang;
          utterance.rate = 0.85;
          utterance.onstart = () => {
            if (ticket !== serial || settled) return;
            draw(i, "Playing");
            status.textContent = ["Playing", side, segment, pass + " of " + count].filter(Boolean).join(" · ");
          };
          utterance.onerror = fail;
          utterance.onend = () => {
            if (ticket !== serial || settled) return;
            settled = true;
            clearTimeout(timer);
            if (i + 1 === steps.length) stop("Finished " + name + ".", "Finished");
            else {
              draw(i, "Gap");
              status.textContent = "Gap between readings.";
              timer = setTimeout(() => speak(i + 1), deck.gapMs);
            }
          };
          timer = setTimeout(fail, 15000);
          synth.speak(utterance);
        } catch { fail(); }
      }
      speak(index);
    }
    draw(0, "Selected");
    return control;
  }
  function play(key, count) { return transport([key], count).btn; }
  document.addEventListener("visibilitychange", () => { if (document.hidden) stop(); });
  window.addEventListener("pagehide", () => stop());
  window.addEventListener("pageshow", refresh);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && active) stop("Stopped."); });
  const lines = ["M3 9H77", "M3 30C35 30 49 5 77 5", "M3 10C21 10 21 30 36 30S58 6 77 6", "M3 6C34 6 51 30 77 30"];
  deck.contours.forEach(([hanzi,,meaning,label], i) => {
    const key = "ma" + (i + 1);
    const card = node("article", "contour");
    const head = node("h3");
    head.append(tone(deck.cues[key].spoken), node("span", "dot", " · "), zh(hanzi));
    const graph = node("div", "graph");
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg"), path = document.createElementNS(ns, "path");
    svg.setAttribute("viewBox", "0 0 80 36");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", lines[i]);
    svg.append(path);
    const ordinal = ["1st", "2nd", "3rd", "4th"][i];
    graph.append(svg, node("span", "", ordinal + " Tone (" + label + ")"));
    card.append(head, node("span", "sense", meaning), graph, play(key, 1));
    sounds.append(card);
  });
  studio.append(h2, sounds, status);
  opening.after(lab);
  opening.append(stage);
  stage.append(studio, lower);
  $(".path-line").textContent = "SOUND → PĪNYĪN → TONE → CHARACTER → SENTENCE";
  const nav = $(".mast .sc-nav");
  const more = node("nav", "sc-nav more-study");
  more.setAttribute("aria-label", "More practice");
  for (const anchor of [...nav.querySelectorAll("a")]) {
    if (["mandarin-tones.html", "hanzi-strokes.html", "hsk-bridge.html"].includes(anchor.getAttribute("href"))) {
      more.append(anchor);
    }
  }

  const badge = $(".mast .badge");
  const edition = node("div", "edition");
  badge.replaceWith(edition);
  edition.append(badge, node("span", "", "Version 1.0 · Offline lessons"));
  $(".hero .tagline").textContent = "Follow one sound into a word, then a sentence. Explore 535 lessons across HSK levels 1–6, including vocabulary, handwriting and a bridge to Classical Chinese. Practise offline in the app, at your own pace.";
  const boot = $("#bootcamp");
  const about = boot.nextElementSibling;
  const info = node("details", "boot-info");
  info.append(node("summary", "", "About the seven-day bootcamp"), about);
  boot.replaceWith(info);
  info.id = "bootcamp";
  const jump = $(".hero .jump");
  jump.textContent = "Start tone-pair practice  →";
  $(".hero-note").textContent = "No account required. No recording.";
  const privateNote = node("div", "privacy-preview");
  privateNote.append(node("strong", "", "Private by design"),
    node("p", "", "No tracking. No ads. No account. All 535 lessons run locally in the app."));
  $(".hero").append(privateNote);

  $("#stroke-title").textContent = "Stroke Studio · Character tracing";
  const trace = $(".trace-guide");
  trace.replaceChildren(node("span", "trace-ink", "永"));
  ["1","2","3","4","5"].forEach(n => trace.append(node("i", "", n)));
  const traceBody = $(".trace-panel div");
  const guide = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  guide.setAttribute("viewBox", "0 0 100 100");
  const marks = ["M0 0L100 100M0 100L100 0", "M46 10Q61 14 61 25l-2-3m2 3 2-4",
    "M31 26l11 0-3-2m3 2-3 2", "M20 41l15-3-3-1.5m3 1.5-2 2.5",
    "M79 35q-5 10-15 14l2-3m-2 3h3", "M60 62Q65 94 43 90l4-2m-4 2 3 2"];
  marks.forEach(d => {
    const path = document.createElementNS(guide.namespaceURI, "path");
    path.setAttribute("d", d);
    guide.append(path);
  });
  trace.prepend(guide);
  traceBody.querySelector("p").lang = "en";
  traceBody.querySelector("p").replaceChildren(zh("永"), " · eternity");
  traceBody.querySelector("p").append(link("Open Stroke Pad", "hanzi-strokes.html"));
  $("#curriculum-title").textContent = "Curriculum architecture · HSK 1–6";
  const course = $(".course-map");
  const courseText = $("#curriculum p");
  course.before(node("p", "track-hint", "535 lessons · Classical Chinese bridge"));
  courseText.textContent = "5,000+ reading and writing exercises";
  courseText.append(" · ", link("HSK 3–4", "hsk-bridge.html"));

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
      card.querySelector(".scrub").hidden = !spoken;
    });
  }
  deck.pairs.forEach(key => {
    const card = $('[data-example="' + key + '"]');
    const player = transport([key], deck.repeat);
    card.append(player.btn, player.scrub);
  });
  $("#tone-mode").addEventListener("click", () => { stop(); updatePairs(); refresh(); });
  updatePairs();
  lab.append(tip, more, info);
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
  const compare = node("section", "compare");
  const compareTitle = node("h2", "", "Same sound, different tone");
  compareTitle.id = "contrast-title";
  compare.setAttribute("aria-labelledby", compareTitle.id);
  const picker = node("select");
  picker.setAttribute("aria-label", "Choose two tones to compare");
  deck.contrasts.forEach(([left, right], index) => {
    const a = deck.cues[left], b = deck.cues[right];
    const option = node("option", "", a.spoken + " / " + b.spoken + "  ·  " + a.tones[0] + " vs " + b.tones[0]);
    option.value = index;
    picker.append(option);
  });
  const compareHead = node("div", "lab-head");
  compareHead.append(compareTitle, picker);
  const body = node("div", "compare-body");
  compare.append(compareHead, body,
    node("p", "lab-caption", "A and B are separate readings. Select a side or move the bar, then press Play. No recording or grading."));
  lab.prepend(compare);
  function showPair() {
    const keys = deck.contrasts[picker.selectedIndex];
    const sides = keys.map((key, i) => {
      const cue = deck.cues[key], n = cue.tones[0];
      const card = button("", "side", () => player.select(i));
      card.dataset.side = "AB"[i];
      card.append(node("span", "side-letter", card.dataset.side), tone(cue.spoken), zh(cue.hanzi),
        node("span", "side-detail", deck.contours[n-1][2] + " · Tone " + n));
      return card;
    });
    const player = transport(keys, deck.repeat, {
      highlight(side) {
        sides.forEach(el => el.setAttribute("aria-pressed", String(el.dataset.side === side)));
      }
    });
    player.btn.disabled = !local();
    const controls = node("div", "listen-controls");
    controls.append(player.scrub, player.btn);
    body.replaceChildren(...sides, controls);
  }
  picker.addEventListener("change", () => {
    if (active) stop("Stopped.");
    const old = body.querySelector(".listen-step");
    players.delete(old);
    showPair();
  });
  showPair();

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
    const player = transport([g.id], deck.repeat);
    details.append(summary, parts, written, spoken, player.btn, player.scrub);
    details.addEventListener("toggle", () => { if (!details.open && active && details.contains(active.btn)) stop(); });
    article.append(heading, now, node("p", "", g.english), details);
    rows.append(article);
  });
  bridge.append(rows, link("Read the twelve bridge cards →", "hsk-bridge.html"));
  lab.after(bridge);
  refresh();
  synth?.addEventListener?.("voiceschanged", refresh);
  home.classList.add("line-ready");
})();
