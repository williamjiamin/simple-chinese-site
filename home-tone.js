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
