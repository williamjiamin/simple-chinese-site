(() => {
  "use strict";
  const cards = Array.from(document.querySelectorAll(".pairs article"));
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
