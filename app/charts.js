// Hand-written SVG charts: grouped bars, multi-line trend, donut and
// horizontal bars. Each chart carries an accessible summary plus hover
// tooltips (a shared tooltip element follows the pointer).

import { money, moneyShort } from "./data.js";

const NS = "http://www.w3.org/2000/svg";
let tooltipEl = null;

function tooltip() {
  if (!tooltipEl) {
    tooltipEl = document.createElement("div");
    tooltipEl.className = "chart-tooltip";
    tooltipEl.setAttribute("role", "status");
    document.body.appendChild(tooltipEl);
  }
  return tooltipEl;
}

function bindTip(el, text) {
  const show = (event) => {
    const tip = tooltip();
    tip.textContent = text;
    tip.style.opacity = "1";
    const x = event.clientX ?? 0;
    const y = event.clientY ?? 0;
    tip.style.left = `${Math.min(x + 14, window.innerWidth - 220)}px`;
    tip.style.top = `${Math.max(y - 44, 8)}px`;
  };
  el.addEventListener("pointermove", show);
  el.addEventListener("pointerenter", show);
  el.addEventListener("pointerleave", () => {
    tooltip().style.opacity = "0";
  });
  el.setAttribute("tabindex", "0");
  el.addEventListener("focus", () => {
    const tip = tooltip();
    const r = el.getBoundingClientRect();
    tip.textContent = text;
    tip.style.opacity = "1";
    tip.style.left = `${r.left}px`;
    tip.style.top = `${Math.max(r.top - 44, 8)}px`;
  });
  el.addEventListener("blur", () => {
    tooltip().style.opacity = "0";
  });
}

function svgEl(tag, attrs = {}) {
  const el = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
}

function makeSvg(width, height, label) {
  const svg = svgEl("svg", {
    viewBox: `0 0 ${width} ${height}`,
    class: "chart",
    role: "img",
    "aria-label": label,
    preserveAspectRatio: "xMidYMid meet",
  });
  const title = svgEl("title");
  title.textContent = label;
  svg.appendChild(title);
  return svg;
}

function axisText(svg, x, y, text, anchor = "middle") {
  const t = svgEl("text", { x, y, "text-anchor": anchor, class: "chart-axis" });
  t.textContent = text;
  svg.appendChild(t);
  return t;
}

function niceMax(value) {
  if (value <= 0) return 100;
  const pow = 10 ** Math.floor(Math.log10(value));
  const step = value / pow > 5 ? pow * 2 : pow;
  return Math.ceil(value / step) * step;
}

// Grouped bars: groups = [{label, values: [{name, value, color}]}]
export function groupedBars(groups, label) {
  const W = 640;
  const H = 300;
  const padL = 64;
  const padR = 12;
  const padT = 18;
  const padB = 44;
  const svg = makeSvg(W, H, label);
  const max = niceMax(Math.max(...groups.flatMap((g) => g.values.map((v) => v.value)), 1));
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  for (let i = 0; i <= 4; i++) {
    const v = (max / 4) * i;
    const y = padT + plotH - (v / max) * plotH;
    svg.appendChild(svgEl("line", { x1: padL, x2: W - padR, y1: y, y2: y, class: "chart-grid" }));
    axisText(svg, padL - 8, y + 4, moneyShort(v), "end");
  }
  const groupW = plotW / groups.length;
  const barW = Math.min(26, (groupW - 16) / 2);
  groups.forEach((g, gi) => {
    const cx = padL + groupW * gi + groupW / 2;
    g.values.forEach((v, vi) => {
      const h = Math.max(1, (v.value / max) * plotH);
      const x = cx + (vi - (g.values.length - 1) / 2) * (barW + 3) - barW / 2;
      const rect = svgEl("rect", { x, y: padT + plotH - h, width: barW, height: h, rx: 3, fill: v.color, class: "chart-bar" });
      const t = svgEl("title");
      t.textContent = `${g.label} — ${v.name}: ${money(v.value)}`;
      rect.appendChild(t);
      bindTip(rect, `${g.label} · ${v.name}: ${money(v.value)}`);
      svg.appendChild(rect);
    });
    axisText(svg, cx, H - 26, g.short ?? g.label);
  });
  // legend
  const names = [...new Map(groups.flatMap((g) => g.values.map((v) => [v.name, v.color]))).entries()];
  names.forEach(([name, color], i) => {
    const x = padL + i * 150;
    svg.appendChild(svgEl("rect", { x, y: H - 14, width: 12, height: 12, rx: 3, fill: color }));
    axisText(svg, x + 18, H - 4, name, "start");
  });
  return svg;
}

// Multi-line trend: series = [{name, color, points: [number]}]; labels = x labels.
export function lineChart(series, labels, label) {
  const W = 640;
  const H = 300;
  const padL = 64;
  const padR = 16;
  const padT = 18;
  const padB = 44;
  const svg = makeSvg(W, H, label);
  const all = series.flatMap((s) => s.points);
  const max = niceMax(Math.max(...all, 1));
  const min = Math.min(0, Math.min(...all));
  const range = max - min || 1;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const xAt = (i) => padL + (labels.length === 1 ? plotW / 2 : (i / (labels.length - 1)) * plotW);
  const yAt = (v) => padT + plotH - ((v - min) / range) * plotH;
  for (let i = 0; i <= 4; i++) {
    const v = min + (range / 4) * i;
    const y = yAt(v);
    svg.appendChild(svgEl("line", { x1: padL, x2: W - padR, y1: y, y2: y, class: "chart-grid" }));
    axisText(svg, padL - 8, y + 4, moneyShort(v), "end");
  }
  if (min < 0) svg.appendChild(svgEl("line", { x1: padL, x2: W - padR, y1: yAt(0), y2: yAt(0), class: "chart-zero" }));
  labels.forEach((l, i) => axisText(svg, xAt(i), H - 26, l));
  for (const s of series) {
    const pts = s.points.map((v, i) => `${xAt(i)},${yAt(v)}`).join(" ");
    svg.appendChild(svgEl("polyline", { points: pts, fill: "none", stroke: s.color, "stroke-width": 2.5, "stroke-linejoin": "round", "stroke-linecap": "round" }));
    s.points.forEach((v, i) => {
      const c = svgEl("circle", { cx: xAt(i), cy: yAt(v), r: 4.5, fill: s.color, class: "chart-point" });
      const t = svgEl("title");
      t.textContent = `${labels[i]} — ${s.name}: ${money(v)}`;
      c.appendChild(t);
      bindTip(c, `${labels[i]} · ${s.name}: ${money(v)}`);
      svg.appendChild(c);
    });
  }
  series.forEach((s, i) => {
    const x = padL + i * 150;
    svg.appendChild(svgEl("line", { x1: x, x2: x + 16, y1: H - 8, y2: H - 8, stroke: s.color, "stroke-width": 3 }));
    axisText(svg, x + 22, H - 4, s.name, "start");
  });
  return svg;
}

// Donut: slices = [{label, value, color}]; centre shows the total.
export function donutChart(slices, label, centreLabel) {
  const size = 300;
  const cx = 150;
  const cy = 150;
  const rOuter = 118;
  const rInner = 72;
  const svg = makeSvg(size, size, label);
  const total = slices.reduce((s, x) => s + x.value, 0) || 1;
  let angle = -Math.PI / 2;
  const polar = (r, a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  for (const s of slices) {
    const sweep = (s.value / total) * Math.PI * 2;
    if (sweep <= 0) continue;
    const a0 = angle;
    const a1 = angle + sweep;
    const [x0, y0] = polar(rOuter, a0);
    const [x1, y1] = polar(rOuter, a1);
    const [x2, y2] = polar(rInner, a1);
    const [x3, y3] = polar(rInner, a0);
    const large = sweep > Math.PI ? 1 : 0;
    const path = svgEl("path", {
      d: `M ${x0} ${y0} A ${rOuter} ${rOuter} 0 ${large} 1 ${x1} ${y1} L ${x2} ${y2} A ${rInner} ${rInner} 0 ${large} 0 ${x3} ${y3} Z`,
      fill: s.color,
      class: "chart-slice",
    });
    const pct = ((s.value / total) * 100).toFixed(1);
    const t = svgEl("title");
    t.textContent = `${s.label}: ${money(s.value)} (${pct}%)`;
    path.appendChild(t);
    bindTip(path, `${s.label}: ${money(s.value)} (${pct}%)`);
    svg.appendChild(path);
    angle = a1;
  }
  const centre = svgEl("text", { x: cx, y: cy - 4, "text-anchor": "middle", class: "chart-centre" });
  centre.textContent = moneyShort(total);
  svg.appendChild(centre);
  const sub = svgEl("text", { x: cx, y: cy + 18, "text-anchor": "middle", class: "chart-axis" });
  sub.textContent = centreLabel;
  svg.appendChild(sub);
  return svg;
}

// Horizontal bars: rows = [{label, value, color, detail}]
export function hBars(rows, label) {
  const W = 640;
  const rowH = 34;
  const padL = 150;
  const padR = 90;
  const H = rows.length * rowH + 16;
  const svg = makeSvg(W, H, label);
  const max = Math.max(...rows.map((r) => r.value), 1);
  rows.forEach((r, i) => {
    const y = 8 + i * rowH;
    axisText(svg, padL - 10, y + 17, r.label, "end");
    const w = Math.max(2, (r.value / max) * (W - padL - padR));
    const rect = svgEl("rect", { x: padL, y: y + 4, width: w, height: 18, rx: 4, fill: r.color, class: "chart-bar" });
    const t = svgEl("title");
    t.textContent = `${r.label}: ${money(r.value)}${r.detail ? ` — ${r.detail}` : ""}`;
    rect.appendChild(t);
    bindTip(rect, `${r.label}: ${money(r.value)}${r.detail ? ` · ${r.detail}` : ""}`);
    svg.appendChild(rect);
    axisText(svg, padL + w + 8, y + 17, moneyShort(r.value), "start");
  });
  return svg;
}

// Progress ring for a savings goal.
export function progressRing(pct, color, label) {
  const size = 110;
  const r = 46;
  const c = 2 * Math.PI * r;
  const svg = makeSvg(size, size, label);
  svg.appendChild(svgEl("circle", { cx: 55, cy: 55, r, fill: "none", stroke: "#e5e7eb", "stroke-width": 10 }));
  const arc = svgEl("circle", {
    cx: 55,
    cy: 55,
    r,
    fill: "none",
    stroke: color,
    "stroke-width": 10,
    "stroke-linecap": "round",
    "stroke-dasharray": `${(Math.min(pct, 100) / 100) * c} ${c}`,
    transform: "rotate(-90 55 55)",
  });
  const t = svgEl("title");
  t.textContent = label;
  arc.appendChild(t);
  svg.appendChild(arc);
  const text = svgEl("text", { x: 55, y: 61, "text-anchor": "middle", class: "chart-centre small" });
  text.textContent = `${Math.round(pct)}%`;
  svg.appendChild(text);
  return svg;
}
