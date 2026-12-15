(() => {
  "use strict";
  const cards = Array.from(document.querySelectorAll(".pairs article"));
  // Only explicit marks on the authored Pinyin qualify. The answer
  // stays under the existing disclosure; hovering cannot reveal it.
  const shapes = [
    ["level", "M2 3H29"], ["rising", "M2 13C12 13 21 3 29 3"],
    ["dipping", "M2 5C6 5 7 13 14 13S22 5 29 3"],
    ["falling", "M2 3C12 3 21 13 29 13"]
  ];
  function cue(row, label) {
    if (!row) return;
    const pair = row.textContent.trim().normalize("NFD").split(/\s+/u);
    const digits = pair.map(s => {
      const accents = s.match(/[\u0304\u0301\u030c\u0300]/gu);
      if (accents?.length !== 1) return -1;
      return "\u0304\u0301\u030c\u0300".indexOf(accents[0]);
    });
    if (pair.length !== 2 || digits.includes(-1)) return;
    const pill = document.createElement("span");
    pill.className = "pair-spark";
    pill.setAttribute("role", "img");
    pill.setAttribute("aria-label", label + ": " + digits.map(i => (i + 1) + " " + shapes[i][0]).join(", "));
    const ns = "http://www.w3.org/2000/svg";
    for (const i of digits) {
      const num = document.createElement("b");
      num.textContent = String(i + 1);
      const line = document.createElementNS(ns, "svg");
      line.setAttribute("aria-hidden", "true");
      line.setAttribute("focusable", "false");
      line.setAttribute("viewBox", "0 0 32 16");
      const curve = document.createElementNS(ns, "path");
      curve.setAttribute("d", shapes[i][1]);
      line.append(curve);
      num.append(line);
      pill.append(num);
    }
    row.after(pill);
  }
  const first = new Map();
  const update = () => {
    const correct = Array.from(first.values()).filter(Boolean).length;
    document.getElementById("progress").textContent =
      first.size + " of " + cards.length + " tried. " + correct + " correct on the first try.";
  };
  cards.forEach(card => {
    const group = card.querySelector('[role="group"]');
    const choices = group.querySelectorAll("button");
    const message = card.querySelector('[role="status"]');
    choices.forEach(choice => {
      choice.setAttribute("aria-pressed", "false");
      choice.addEventListener("click", () => {
        choices.forEach(b => b.setAttribute("aria-pressed", String(b === choice)));
        const ok = choice.textContent === card.dataset.sound;
        if (!first.has(card)) first.set(card, ok);
        message.textContent = ok ? "Yes. Now read both together." : "Try the other sound, or open the explanation.";
        if (ok) card.querySelector("details").open = true;
        update();
      });
    });
    group.hidden = false;
    cue(card.querySelector(':scope > p > [lang="zh-Latn-pinyin"]'), "Dictionary");
    cue(card.querySelector('details [lang="zh-Latn-pinyin"]'), "Together");
  });
  document.getElementById("again").addEventListener("click", () => {
    first.clear();
    cards.forEach(card => {
      card.querySelector("details").open = false;
      card.querySelector('[role="status"]').textContent = "";
      card.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", "false"));
    });
    update();
    cards[0].querySelector("button").focus();
  });
  update();
  document.getElementById("result-link").hidden = false;
  document.getElementById("review").hidden = false;
})();
