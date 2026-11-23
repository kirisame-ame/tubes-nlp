// compare_chart (illustration blocks on the left + native chart on the right), score (chart + step cards)
const fs = require("fs");
const { C, G, color, tint } = require("../theme");
const { contentSlide, callout, addChart } = require("./frame");

const isZero = (v) => ["0", "0,0", "0.0", ""].includes(String(v).trim()) || Number(v) === 0;

// left block heights, used to stack blocks and warn on overflow
function blockHeight(b) {
  return { vector: 1.35, quote: 0.8, image: b.h || 2.4, note: 0.8 }[b.type] || 0.8;
}

// ------------------------------------------------------------------ compare_chart
// left:[{type:"vector"|"quote"|"image"|"note", ...}] chart:{...} callout footnote
function compare_chart(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const rw = 5.9, lw = G.cw - rw - 0.45, cx0 = G.mx, bx = G.mx + rw + 0.45; // chart on the left, notes on the right
  let y = top;
  (s.left || []).forEach((b) => {
    const h = blockHeight(b);
    if (b.type === "vector") {
      const cells = b.cells || (b.values || []).map((v) => ({ v }));
      const n = cells.length, gap = 0.05, cw = Math.min(0.66, (lw - (n - 1) * gap - (b.suffix ? 0.7 : 0)) / n);
      cells.forEach((c, i) => {
        const x = bx + i * (cw + gap);
        if (c.t) ui.text(slide, c.t, { x: x - 0.04, y, w: cw + 0.08, h: 0.28, size: 9, fit: false, color: C.muted, align: "center", valign: "middle", name: "Vector label" });
        if (b.values) {
          const v = Math.max(0.12, Math.min(1, Number(c.v)));
          ui.rect(slide, { x, y: y + 0.3, w: cw, h: 0.42, fill: tint(b.color ? color(b.color) : C.primary, 1 - v), name: "Dense cell" });
        } else {
          const on = !isZero(c.v);
          ui.text(slide, String(c.v), { x, y: y + 0.3, w: cw, h: 0.42, size: 12, fit: false, bold: true, color: on ? C.white : C.muted, fill: on ? color(b.color, C.primary) : C.white, line: on ? undefined : C.line, align: "center", valign: "middle", name: "Sparse cell" });
        }
      });
      if (b.suffix) ui.text(slide, b.suffix, { x: bx + n * (cw + gap) + 0.05, y: y + 0.3, w: 0.65, h: 0.42, size: 12, fit: false, bold: true, color: C.muted, valign: "middle", name: "Vector size" });
      if (b.quote) ui.text(slide, b.quote, { x: bx, y: y + 0.82, w: lw, h: 0.4, size: 14, min: 11, italic: true, color: C.muted, name: "Vector quote" });
    } else if (b.type === "quote") {
      ui.card(slide, { x: bx, y, w: lw, h: h - 0.1 });
      ui.text(slide, b.text, { x: bx + 0.25, y: y + 0.05, w: lw - 0.5, h: h - 0.2, size: 15, min: 11, italic: true, color: C.ink, valign: "middle", name: "Quote" });
    } else if (b.type === "image") {
      if (b.image && fs.existsSync(b.image)) ui.image(slide, b.image, { x: bx, y, w: lw, h: h - 0.1 }, { alt: b.alt || "" });
      else ui.warn(`image not found: ${b.image}`);
    } else if (b.type === "note") {
      const col = color(b.color, C.magenta);
      ui.text(slide, b.text, { x: bx, y, w: lw, h: h - 0.1, size: 15, min: 11, bold: true, color: col, fill: tint(col, 0.9), radius: 0.12, valign: "middle", align: "center", margin: 10, name: "Note" });
    }
    y += h + 0.3;
  });
  if (y - 0.3 > G.bottom + 0.05) ui.warn(`left blocks too tall (end y=${(y - 0.3).toFixed(2)}in)`);

  const hasCall = !!s.callout;
  const chartH = G.bottom - top - (hasCall ? 1.0 : 0) - (s.footnote ? 0.35 : 0);
  addChart(d, slide, s.chart, { x: cx0, y: top, w: rw, h: chartH });
  const an = s.chart.annotation;
  if (an) ui.text(slide, an.text, { x: cx0 + rw * (an.x || 0.3), y: top + chartH * (an.y || 0.12), w: rw * 0.6, h: 0.5, size: 13, min: 10, bold: true, color: C.magenta, name: "Chart annotation" });
  if (s.footnote) ui.text(slide, s.footnote, { x: cx0, y: top + chartH + 0.05, w: rw, h: 0.3, size: 11, min: 10, italic: true, color: C.muted, name: "Footnote" });
  if (hasCall) callout(d, slide, s.callout, { x: cx0, y: G.bottom - 0.8, w: rw, h: 0.8 }, { size: 17 });
}

// ------------------------------------------------------------------ score (chart left, step cards right, callout under chart)
// chart steps:[{label,text}] callout
function score(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const lw = 5.9, hasCall = !!s.callout;
  const chartH = G.bottom - top - (hasCall ? 1.3 : 0);
  addChart(d, slide, s.chart, { x: G.mx, y: top, w: lw, h: chartH });
  if (hasCall) callout(d, slide, s.callout, { x: G.mx, y: top + chartH + 0.25, w: lw, h: 1.05 }, { size: 16, hl: C.yellow });
  const rx = G.mx + lw + 0.5, rw = G.cw - lw - 0.5, n = s.steps.length, gap = 0.25;
  const sh = Math.min(1.5, (G.bottom - top - (n - 1) * gap) / n), lbw = 1.85;
  s.steps.forEach((st, i) => {
    const y = top + i * (sh + gap);
    ui.text(slide, st.label, { x: rx, y, w: lbw, h: sh, size: 15, min: 11, bold: true, color: C.white, fill: C.primary, radius: 0.12, align: "center", valign: "middle", margin: 6, name: "Step label" });
    ui.card(slide, { x: rx + lbw + 0.12, y, w: rw - lbw - 0.12, h: sh });
    ui.text(slide, st.text, { x: rx + lbw + 0.3, y: y + 0.05, w: rw - lbw - 0.48, h: sh - 0.1, size: 14, min: 10, valign: "middle", name: "Step text" });
  });
}

module.exports = { compare_chart, score };
