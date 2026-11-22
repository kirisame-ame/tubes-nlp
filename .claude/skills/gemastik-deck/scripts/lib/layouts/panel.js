// task_overview: the framed "Task 1 / Task 2" slide (example card on the left, topic grid on the right)
const { C, G, color, tint } = require("../theme");
const { textWidthIn } = require("../fit");
const { newSlide } = require("./frame");

function heading(d, slide, raw, x, y, w) {
  const { ui } = d;
  ui.rect(slide, { x, y: y + 0.1, w: 0.14, h: 0.5, fill: C.magenta, radius: 0.07, name: "Title marker" });
  const i = raw.indexOf(":");
  const runs = i > 0 ? [
    { text: raw.slice(0, i + 1), options: { color: C.primary } },
    { text: raw.slice(i + 1), options: { color: C.magenta } },
  ] : [{ text: raw, options: { color: C.primary } }];
  runs.forEach((r) => Object.assign(r.options, { bold: true }));
  ui.text(slide, "", { x: x + 0.3, y, w: w - 0.3, h: 0.7, size: 26, min: 16, bold: true, head: true, valign: "middle", runs, name: "Panel heading" });
}

// left:{heading,subtitle,card:{tag,date,text,question,options:[{label,color,selected}],hint},footer:{text,pill}}
// right:{heading,subtitle,grid:[{title,color,items[],more,selected}],note}
function task_overview(d, s) {
  const { ui } = d;
  const slide = newSlide(d, "PANEL", s);
  const L = s.left, R = s.right;
  const lx = 0.95, lw = 5.6, rx = 7.05, rw = 5.45, top = 2.0;

  heading(d, slide, L.heading, lx, 0.62, lw);
  ui.text(slide, L.subtitle || "", { x: lx, y: 1.32, w: lw, h: 0.55, size: 14, min: 11, bold: true, color: C.ink, name: "Panel subtitle" });
  heading(d, slide, R.heading, rx, 0.62, rw);
  ui.text(slide, R.subtitle || "", { x: rx, y: 1.32, w: rw, h: 0.55, size: 14, min: 11, bold: true, color: C.ink, name: "Panel subtitle" });

  // --- left: example card (two ghost cards behind it, like a stack)
  const c = L.card, ch = 3.95;
  ui.rect(slide, { x: lx + 0.14, y: top + 0.14, w: lw, h: ch, fill: C.white, line: C.line, radius: 0.14, name: "Card stack" });
  ui.rect(slide, { x: lx + 0.07, y: top + 0.07, w: lw, h: ch, fill: C.white, line: C.line, radius: 0.14, name: "Card stack" });
  ui.card(slide, { x: lx, y: top, w: lw, h: ch, shadow: true });
  let cx = lx + 0.25;
  if (c.tag) cx += ui.chip(slide, c.tag, cx, top + 0.2, { size: 11, h: 0.3 }) + 0.15;
  if (c.date) ui.text(slide, c.date, { x: cx, y: top + 0.2, w: lw - (cx - lx) - 0.25, h: 0.3, size: 11, min: 10, color: C.muted, valign: "middle", name: "Card date" });
  ui.text(slide, c.text, { x: lx + 0.25, y: top + 0.62, w: lw - 0.5, h: 1.15, size: 14, min: 10, name: "Card text" });
  ui.badge(slide, "?", lx + 0.25, top + 1.88, 0.34, { size: 14, fill: C.magenta });
  ui.text(slide, c.question, { x: lx + 0.72, y: top + 1.85, w: lw - 0.97, h: 0.4, size: 14, min: 11, bold: true, valign: "middle", name: "Card question" });
  const opts = c.options || [], ocols = 3, og = 0.12, ow = (lw - 0.5 - (ocols - 1) * og) / ocols, oh = 0.48;
  const optPos = [];
  opts.forEach((o, i) => {
    const x = lx + 0.25 + (i % ocols) * (ow + og), y = top + 2.4 + Math.floor(i / ocols) * (oh + 0.1), col = color(o.color);
    optPos.push({ x, y, w: ow, h: oh });
    ui.text(slide, o.label, {
      x, y, w: ow, h: oh, size: 12, min: 9, bold: true, align: "center", valign: "middle", margin: 4, radius: 0.1,
      fill: o.selected ? col : C.white, line: col, lw: 1.5, color: o.selected ? C.white : col, name: "Option",
    });
  });
  if (c.hint) ui.text(slide, c.hint, { x: lx + 0.25, y: top + ch - 0.42, w: lw - 0.5, h: 0.3, size: 10, min: 10, color: C.muted, name: "Card hint" });

  if (L.footer) {
    const f = L.footer, fy = top + ch + 0.35;
    ui.text(slide, f.text, { x: lx, y: fy, w: 2.0, h: 0.6, size: 12, min: 10, bold: true, color: C.primary, valign: "middle", name: "Footer text" });
    ui.arrow(slide, lx + 2.05, fy + 0.3, lx + 2.45, fy + 0.3, { color: C.magenta, width: 2 });
    ui.text(slide, f.pill, { x: lx + 2.55, y: fy, w: lw - 2.55, h: 0.6, size: 12, min: 10, bold: true, color: C.white, fill: C.primary, radius: 0.1, valign: "middle", margin: 8, hl: C.yellow, name: "Footer pill" });
  }

  // --- right: 2 x 3 topic grid
  const grid = R.grid || [], gcols = 2, gg = 0.15, gw = (rw - gg) / gcols, gh = 1.5, gv = 0.1;
  const cardPos = [];
  grid.forEach((g, i) => {
    const x = rx + (i % gcols) * (gw + gg), y = top + Math.floor(i / gcols) * (gh + gv), col = color(g.color);
    cardPos.push({ x, y, w: gw, h: gh });
    ui.rect(slide, { x, y, w: gw, h: gh, fill: C.white, line: g.selected ? C.magenta : C.line, lw: g.selected ? 2.5 : 1, radius: 0.12, shadow: true, name: "Topic card" });
    ui.text(slide, g.title, { x: x + 0.15, y: y + 0.08, w: gw - 0.3, h: 0.32, size: 13, min: 10, bold: true, color: col, valign: "middle", name: "Topic title" });
    (g.items || []).slice(0, 3).forEach((it, k) => {
      const iy = y + 0.45 + k * 0.29, bw = (gw - 0.3) * [1, 0.8, 0.62][k];
      ui.text(slide, `${k + 1}  ${it}`, { x: x + 0.15, y: iy, w: gw - 0.3, h: 0.22, size: 11, min: 10, color: C.ink, valign: "middle", name: "Topic item" });
      ui.rect(slide, { x: x + 0.15, y: iy + 0.22, w: bw, h: 0.04, fill: col, name: "Topic bar" });
    });
    if (g.more) ui.text(slide, g.more, { x: x + 0.15, y: y + gh - 0.27, w: gw - 0.3, h: 0.2, size: 10, fit: false, color: C.muted, name: "Topic more" });
  });
  // arrow from the selected option to the selected topic card
  const si = opts.findIndex((o) => o.selected), sj = grid.findIndex((g) => g.selected);
  if (si >= 0 && sj >= 0) {
    const a = optPos[si], b = cardPos[sj];
    ui.arrow(slide, a.x + a.w + 0.03, a.y + a.h / 2, b.x - 0.04, b.y + b.h / 2, { color: C.magenta, width: 1.75 });
  }
  if (R.note) ui.text(slide, R.note, { x: rx, y: top + 3 * gh + 2 * gv + 0.06, w: rw, h: 0.25, size: 10, fit: false, italic: true, color: C.muted, align: "right", name: "Note" });
}

module.exports = { task_overview };
