(() => {
  "use strict";
  // Pitch anchors are instructions, never microphone readings. Neutral is a dot.
  const bank = Object.freeze({
    1: Object.freeze([[0, 5], [1, 5]].map(Object.freeze)),
    2: Object.freeze([[0, 3], [1, 5]].map(Object.freeze)),
    3: Object.freeze([[0, 2], [0.46, 1], [1, 4]].map(Object.freeze)),
    4: Object.freeze([[0, 5], [1, 1]].map(Object.freeze)),
    5: Object.freeze([[0.5, 3]].map(Object.freeze)),
  });
  function pitchAt(digit, progress) {
    const points = Number.isInteger(digit) ? bank[digit] : undefined;
    if (!points || !Number.isFinite(progress)) return null;
    if (points.length === 1) return points[0][1];
    const t = Math.max(0, Math.min(1, progress));
    for (let i = 1; i < points.length; i++) {
      const [right, next] = points[i], [left, last] = points[i - 1];
      if (t > right) continue;
      const u = (t - left) / (right - left);
      return last + (next - last) * u * u * (3 - 2 * u);
    }
    return points[points.length - 1][1];
  }
  function draw(svg, digit) {
    if (pitchAt(digit, 0) === null) return false;
    const { width, height } = svg.viewBox.baseVal;
    if (width < 10 || height < 10) return false;
    const padX = 3, padY = Math.max(3, height * 0.16);
    const x = t => padX + (width - 2 * padX) * t;
    const y = v => padY + (height - 2 * padY) * (5 - v) / 4;
    const ns = "http://www.w3.org/2000/svg";
    const shape = document.createElementNS(ns, digit === 5 ? "circle" : "path");
    if (digit === 5) {
      shape.setAttribute("cx", x(0.5));
      shape.setAttribute("cy", y(3));
      shape.setAttribute("r", Math.max(2, height * 0.083));
      shape.setAttribute("fill", "currentColor");
    } else {
      const timestamps = [...new Set([...Array.from({length: 41}, (_, i) => i / 40), ...bank[digit].map(p => p[0])])].sort((a,b) => a-b);
      const coord = v => v.toFixed(2);
      shape.setAttribute("d", timestamps.map((t,i) => (i ? "L" : "M") + coord(x(t)) + " " + coord(y(pitchAt(digit,t)))).join(""));
      shape.setAttribute("fill", "none");
      shape.setAttribute("stroke", "currentColor");
      shape.setAttribute("stroke-width", width > 40 ? "2.4" : "1.6");
      shape.setAttribute("stroke-linecap", "round");
      shape.setAttribute("stroke-linejoin", "round");
    }
    svg.replaceChildren(shape);
    return true;
  }
  globalThis.SimpleChineseCadence = Object.freeze({pitchAt, draw});
})();
