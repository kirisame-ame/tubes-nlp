// anatomy (sample -> fields), table (+bars, stats), samples (text examples), transform (before -> after)
const { C, G, color, tint } = require("../theme");
const { textWidthIn } = require("../fit");
const { contentSlide, callout } = require("./frame");

// split `text` into runs, styling every occurrence of the terms in `marks`
function markRuns(text, marks, base = {}, markStyle) {
  const style = markStyle || { color: C.red, bold: true, highlight: C.redTint };
  const terms = (marks || []).filter(Boolean).sort((a, b) => b.length - a.length);
  if (!terms.length) return [{ text, options: base }];
  const re = new RegExp("(" + terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "g");
  return text.split(re).filter((p) => p !== "").map((p) => ({ text: p, options: terms.includes(p) ? Object.assign({}, base, style) : base }));
}

// ------------------------------------------------------------------ anatomy
function anatomy(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const bx = G.mx + 0.4, bw = G.cw - 0.8, by = top + 0.05, bh = 1.4;
  ui.text(slide, s.sample, {
    x: bx, y: by, w: bw, h: bh, size: 16, min: 11, align: "center", valign: "middle", fill: C.white, line: C.primary, lw: 2.25, margin: 14, name: "Sample",
  });
  const n = s.parts.length, colW = G.cw / n, y2 = by + bh + 1.25;
  s.parts.forEach((p, i) => {
    const cx = G.mx + colW * (i + 0.5);
    const sx = n === 1 ? bx + bw / 2 : bx + 0.9 + (bw - 1.8) * (i / (n - 1));
    ui.arrow(slide, sx, by + bh + 0.03, cx, y2, { color: C.ink, width: 1.5 });
    ui.text(slide, p.value, { x: cx - colW / 2 + 0.15, y: y2 + 0.12, w: colW - 0.3, h: G.bottom - 1.0 - (y2 + 0.12), size: 15, min: 11, align: "center", name: "Field value" });
    ui.text(slide, p.label, { x: cx - colW / 2 + 0.1, y: G.bottom - 0.85, w: colW - 0.2, h: 0.7, size: 26, min: 16, bold: true, head: true, color: C.primary, align: "center", valign: "middle", name: "Field label" });
  });
}

// ------------------------------------------------------------------ table
// columns:[{label,w,align,bar}] rows:[{color,cells[],bar:{from,to},highlight,dark,note,chips[]}]
// bar:{min,max,ticks[]}  stats:[{value,label}]  banner:"text"
function table(d, s) {
  const { ui } = d;
  let { slide, top } = contentSlide(d, s);
  if (s.banner) { callout(d, slide, s.banner, { x: G.mx, y: top, w: G.cw, h: 1.0 }, { size: 16 }); top += 1.25; }
  const cols = s.columns, totalW = cols.reduce((a, c) => a + (c.w || 1), 0);
  const bottom = G.bottom - (s.stats ? 1.3 : 0);
  const hdrH = 0.52, gap = 0.1, n = s.rows.length;
  const rh = Math.min(0.85, (bottom - top - hdrH - 0.12 - (n - 1) * gap) / n);
  const padX = 0.25, innerW = G.cw - 2 * padX;
  let acc = 0;
  const colX = [], colW = [];
  cols.forEach((c) => { colX.push(G.mx + padX + (innerW * acc) / totalW); colW.push((innerW * (c.w || 1)) / totalW - 0.1); acc += c.w || 1; });
  const bar = s.bar, barIdx = cols.findIndex((c) => c.bar);

  ui.rect(slide, { x: G.mx, y: top, w: G.cw, h: hdrH, fill: C.primary, radius: 0.08, name: "Table header" });
  cols.forEach((c, i) => {
    if (c.bar && bar && bar.ticks) {
      bar.ticks.forEach((t) => {
        const tx = colX[i] + ((t - bar.min) / (bar.max - bar.min)) * colW[i];
        ui.text(slide, String(t), { x: tx - 0.3, y: top + 0.1, w: 0.6, h: 0.32, size: 10, fit: false, bold: true, color: C.white, align: "center", valign: "middle", name: "Axis tick" });
      });
    } else {
      ui.text(slide, c.label || "", { x: colX[i], y: top, w: colW[i], h: hdrH, size: 13, min: 10, bold: true, color: C.white, align: c.align || "left", valign: "middle", name: "Column header" });
    }
  });

  s.rows.forEach((r, ri) => {
    const y = top + hdrH + 0.12 + ri * (rh + gap);
    const dark = !!r.dark;
    ui.rect(slide, {
      x: G.mx, y, w: G.cw, h: rh, fill: dark ? C.primary : C.white, line: r.highlight ? C.magenta : dark ? C.primary : C.line,
      lw: r.highlight ? 2.5 : 1, radius: 0.1, shadow: !dark, name: "Table row",
    });
    const txtColor = dark ? C.white : C.ink;
    cols.forEach((c, ci) => {
      if (c.bar) {
        if (r.bar && bar) {
          const th = 0.24, ty = y + (rh - th) / 2;
          ui.rect(slide, { x: colX[ci], y: ty, w: colW[ci], h: th, fill: C.grayTint, radius: 0.12, name: "Bar track" });
          const bx = colX[ci] + ((r.bar.from - bar.min) / (bar.max - bar.min)) * colW[ci];
          const bw = Math.max(0.12, ((r.bar.to - r.bar.from) / (bar.max - bar.min)) * colW[ci]);
          ui.rect(slide, { x: bx, y: ty, w: bw, h: th, fill: color(r.color, C.primary), radius: 0.12, name: "Bar" });
        }
        return;
      }
      let cx = colX[ci], cw = colW[ci];
      if (ci === 0 && r.color) {
        ui.rect(slide, { x: cx, y: y + rh / 2 - 0.1, w: 0.2, h: 0.2, fill: color(r.color), name: "Colour marker" });
        cx += 0.34; cw -= 0.34;
      }
      if (dark && ci === 1 && (r.note || r.chips)) {
        let nx = cx;
        if (r.note) {
          const nw = textWidthIn(r.note, 13, false) + 0.25;
          ui.text(slide, r.note, { x: nx, y, w: nw, h: rh, size: 13, fit: false, color: C.white, valign: "middle", name: "Note" });
          nx += nw + 0.1;
        }
        (r.chips || []).forEach((t) => { nx += ui.chip(slide, t, nx, y + (rh - 0.34) / 2, { size: 11, h: 0.34, fill: C.white, color: C.primary }) + 0.14; });
        return;
      }
      const cell = (r.cells || [])[ci];
      if (cell == null || (dark && ci > 0 && !r.cells[ci])) return;
      ui.text(slide, String(cell), {
        x: cx, y, w: cw, h: rh, size: 14, min: 10, bold: ci === 0 || !!c.bold, color: txtColor, align: c.align || "left", valign: "middle", head: ci === 0 && false, name: "Cell",
      });
    });
  });

  if (s.stats) {
    const m = s.stats.length, sg = 0.3, sw = (G.cw - (m - 1) * sg) / m, sy = bottom + 0.25, sh = 0.95;
    s.stats.forEach((st, i) => {
      const x = G.mx + i * (sw + sg);
      ui.card(slide, { x, y: sy, w: sw, h: sh, name: "Stat tile" });
      ui.text(slide, st.value, { x: x + 0.25, y: sy, w: sw * 0.45, h: sh, size: 28, min: 16, bold: true, head: true, color: i === 0 ? C.magenta : C.primary, valign: "middle", name: "Stat value" });
      ui.text(slide, st.label, { x: x + sw * 0.45 + 0.2, y: sy, w: sw * 0.55 - 0.45, h: sh, size: 14, min: 10, bold: true, color: C.muted, align: "right", valign: "middle", name: "Stat label" });
    });
  }
}

// ------------------------------------------------------------------ samples (text examples with label buttons)
// samples:[{text,label,mark:[substrings]}]  cols
function samples(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const cols = s.cols || 2, n = s.samples.length, rows = Math.ceil(n / cols);
  const gx = 0.7, gy = 0.2, cw = (G.cw - (cols - 1) * gx) / cols, ch = (G.bottom - top - (rows - 1) * gy) / rows;
  s.samples.forEach((it, i) => {
    const x = G.mx + (i % cols) * (cw + gx), y = top + Math.floor(i / cols) * (ch + gy);
    const bw = cw * 0.8, bh = 0.55;
    ui.text(slide, "", {
      x, y, w: cw, h: ch - bh - 0.2, size: 16, min: 11, align: "center", valign: "middle", color: C.ink, name: "Sample text",
      runs: markRuns(it.text, it.mark, {}),
    });
    ui.pill(slide, it.label, { x: x + (cw - bw) / 2, y: y + ch - bh, w: bw, h: bh, size: 15, min: 11, r: 0.1, italic: !!it.italic_label, name: "Sample label" });
  });
}

// ------------------------------------------------------------------ transform (before -> action -> after)
// rows:[{before,label,after,mark:[..]}]  headers:["Sebelum","Sesudah"]
function transform(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const n = s.rows.length, hh = s.headers ? 0.45 : 0;
  const rh = Math.min(1.1, (G.bottom - top - hh) / n);
  const bx = G.mx, bw = 4.4, ax = G.mx + 4.7, aw = 2.6, rx = G.mx + 7.6, rw = G.cw - 7.6;
  if (s.headers) {
    ui.text(slide, s.headers[0], { x: bx, y: top, w: bw, h: hh, size: 13, bold: true, color: C.muted, align: "center", valign: "middle", name: "Header" });
    ui.text(slide, s.headers[1], { x: rx, y: top, w: rw, h: hh, size: 13, bold: true, color: C.muted, align: "center", valign: "middle", name: "Header" });
  }
  s.rows.forEach((r, i) => {
    const y = top + hh + i * rh, ym = y + rh / 2;
    ui.text(slide, "", { x: bx, y: y + 0.05, w: bw, h: rh - 0.1, size: 15, min: 10, align: "center", valign: "middle", color: C.ink, runs: markRuns(r.before, r.mark, {}), name: "Before" });
    ui.text(slide, r.label, { x: ax, y: ym - 0.44, w: aw, h: 0.38, size: 14, min: 10, bold: true, align: "center", valign: "middle", color: C.ink, name: "Action" });
    ui.arrow(slide, ax, ym + 0.08, ax + aw, ym + 0.08, { color: C.ink, width: 1.5 });
    ui.text(slide, r.after, { x: rx, y: y + 0.05, w: rw, h: rh - 0.1, size: 15, min: 10, align: "center", valign: "middle", bold: true, color: C.primary, name: "After" });
    if (i < n - 1) ui.line(slide, G.mx, y + rh, G.mx + G.cw, y + rh, { color: C.line, width: 0.75 });
  });
}

module.exports = { anatomy, table, samples, transform, markRuns };
