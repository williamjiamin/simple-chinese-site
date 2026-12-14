(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const pad = byId("pad"), guide = byId("guide"), ink = byId("ink");
  const rows = Array.from(document.querySelectorAll("#key li"));
  let chosen = 0, shown = 1, hidden = false, active = null;
  function shape(name, attrs, parent) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", name);
    Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
    parent.append(node);
    return node;
  }
  function buttons() {
    byId("undo").disabled = byId("clear").disabled = !ink.childElementCount;
  }
  function drawGuide() {
    const lines = rows[chosen].dataset.lines.split(" ").map(line => line.split(",").map(Number));
    guide.replaceChildren();
    byId("step").disabled = hidden || lines.length === 1;
    byId("step").textContent = lines.length === 1 ? "One stroke" :
      (shown === lines.length ? "Replay from start" : "Next stroke");
    byId("memory").textContent = hidden ? "Show guide" : "Hide guide";
    if (hidden) {
      byId("cue").textContent = "Try it from memory. Show the guide to check.";
      return;
    }
    lines.slice(0, shown).forEach(([x, y, u, v], i) => {
      const current = i === shown - 1;
      shape("path", {d: "M" + x + " " + y + "L" + u + " " + v, class: current ? "current" : ""}, guide);
      if (current) {
        shape("circle", {cx: x, cy: y, r: 2.4}, guide);
        const direction = x === u ? "top to bottom" : "left to right";
        byId("cue").textContent = "Stroke " + shown + " of " + lines.length +
          ": start at the dot, " + direction + ".";
      }
    });
  }
  function stop(event) {
    if (active && (!event || event.pointerId === active.id)) {
      const id = active.id;
      active = null;
      if (pad.hasPointerCapture(id)) pad.releasePointerCapture(id);
    }
  }
  function clearInk() {
    stop();
    ink.replaceChildren();
    buttons();
  }
  function select(n) {
    chosen = n;
    hidden = false;
    shown = 1;
    clearInk();
    Array.from(byId("models").children).forEach((b, i) => b.setAttribute("aria-pressed", String(i === n)));
    drawGuide();
  }
  rows.forEach((row, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.append(row.querySelector("b").cloneNode(true));
    b.addEventListener("click", () => {
      if (chosen !== i) select(i);
    });
    byId("models").append(b);
  });
  byId("step").addEventListener("click", () => {
    shown = shown % rows[chosen].dataset.lines.split(" ").length + 1;
    drawGuide();
  });
  byId("memory").addEventListener("click", () => {
    hidden = !hidden;
    if (!hidden) shown = rows[chosen].dataset.lines.split(" ").length;
    drawGuide();
  });
  byId("undo").addEventListener("click", () => {
    stop();
    ink.lastElementChild?.remove();
    buttons();
  });
  byId("clear").addEventListener("click", clearInk);
  function point(e) {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(pad.getScreenCTM().inverse());
    return p.x.toFixed(2) + " " + p.y.toFixed(2);
  }
  pad.addEventListener("pointerdown", e => {
    if (active || e.button !== 0 || !e.isPrimary) return;
    pad.setPointerCapture(e.pointerId);
    if (ink.childElementCount >= 60) ink.firstElementChild.remove();
    active = {id: e.pointerId, path: shape("path", {d: "M" + point(e) + "l0 0"}, ink), points: 1};
    buttons();
  });
  pad.addEventListener("pointermove", e => {
    if (!active || active.id !== e.pointerId || active.points >= 1024) return;
    active.path.setAttribute("d", active.path.getAttribute("d") + "L" + point(e));
    active.points++;
  });
  for (const name of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(name, stop);
  select(0);
  byId("practice").hidden = false;
})();
