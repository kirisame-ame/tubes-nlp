// cover, section, closing, cards, bullets, stats, image
const fs = require("fs");
const path = require("path");
const { C, G, color, tint } = require("../theme");
const { newSlide, contentSlide, callout } = require("./frame");

// ------------------------------------------------------------------ cover
function cover(d, s) {
  const { ui } = d;
  const slide = newSlide(d, "COVER", s);
  ui.text(slide, s.title, {
    x: 0.45, y: 2.3, w: 6.0, h: 2.9, size: 34, min: 20, bold: true, head: true, align: "right", valign: "middle", color: C.ink, name: "Title",
  });
  if (s.subtitle) ui.text(slide, s.subtitle, { x: 0.45, y: 5.3, w: 6.0, h: 0.7, size: 14, min: 11, align: "right", color: C.muted, name: "Subtitle" });
  if (s.team_name) {
    ui.text(slide, "", {
      x: 0.85, y: 6.3, w: 5.8, h: 0.7, size: 28, min: 18, bold: true, head: true, valign: "middle", name: "Team",
      runs: [{ text: (s.team_label || "Oleh:") + " ", options: { color: C.primary } }, { text: s.team_name, options: { color: C.magenta } }],
    });
  }
  const m = s.members || [];
  if (!m.length) return;
  const top = 1.55, bottom = 7.1, bh = Math.min(1.85, (bottom - top) / m.length);
  m.forEach((p, i) => {
    const y0 = top + i * bh;
    if (i < m.length - 1) ui.line(slide, 7.3, y0 + bh - 0.05, 12.55, y0 + bh - 0.05, { color: C.lavender2, dash: "dash", width: 1.25 });
    const pad = Math.min(0.12, bh * 0.08);
    ui.text(slide, p.name, { x: 7.35, y: y0 + pad, w: 3.9, h: 0.45, size: 22, min: 15, bold: true, head: true, color: C.primary, valign: "middle", name: "Member name" });
    let ry = y0 + pad + 0.58;
    if (p.role) {
      ui.text(slide, p.role, { x: 7.35, y: ry - 0.03, w: 3.9, h: 0.4, size: 16, min: 12, valign: "middle", color: C.ink, name: "Role" });
      ry += 0.45;
    }
    if (p.email) {
      ui.text(slide, "M", { x: 7.35, y: ry, w: 0.34, h: 0.3, size: 12, fit: false, bold: true, align: "center", valign: "middle", color: C.gmail, fill: C.white, line: C.line, radius: 0.05, name: "Mail icon" });
      ui.text(slide, p.email, { x: 7.82, y: ry - 0.03, w: 3.4, h: 0.36, size: 13, min: 10, valign: "middle", color: C.ink, name: "Email" });
      ry += 0.45;
    }
    if (p.linkedin) {
      ui.text(slide, "in", { x: 7.35, y: ry, w: 0.34, h: 0.3, size: 11, fit: false, bold: true, align: "center", valign: "middle", color: C.white, fill: C.linkedin, radius: 0.05, name: "LinkedIn icon" });
      ui.text(slide, p.linkedin, { x: 7.82, y: ry - 0.03, w: 3.4, h: 0.36, size: 13, min: 10, valign: "middle", color: C.primary, underline: true, name: "LinkedIn" });
    }
    const ph = Math.min(1.5, bh - 0.3), pw = ph * 0.9, px = 12.55 - pw, py = y0 + (bh - ph) / 2 - 0.03;
    if (p.photo && fs.existsSync(p.photo)) {
      slide.addImage({ path: p.photo, x: px, y: py, w: pw, h: ph, sizing: { type: "cover", w: pw, h: ph }, altText: `Foto ${p.name}` });
    }
  });
}

// ------------------------------------------------------------------ section divider / closing
function section(d, s) {
  const { ui } = d;
  const slide = newSlide(d, "SECTION", s);
  if (s.kicker) ui.text(slide, s.kicker, { x: 2.2, y: 1.95, w: 9.7, h: 0.4, size: 16, bold: true, color: C.magenta, align: "center", name: "Kicker" });
  ui.text(slide, s.title, { x: 3.2, y: 2.4, w: 7.7, h: 2.5, size: 48, min: 28, bold: true, head: true, color: C.primary, align: "center", valign: "middle", name: "Section title" });
  if (s.subtitle) ui.text(slide, s.subtitle, { x: 2.7, y: 5.05, w: 8.7, h: 0.9, size: 18, min: 13, color: C.muted, align: "center", name: "Subtitle" });
}

function closing(d, s) {
  const { ui } = d;
  const slide = newSlide(d, "SECTION", s);
  const alone = !s.subtitle && !(s.contacts || []).length;   // title only: centre it exactly like a section title
  if (alone) {
    ui.text(slide, s.title || "Terima Kasih", { x: 3.5, y: 2.5, w: 7.7, h: 2.5, size: 54, min: 30, bold: true, head: true, color: C.primary, align: "center", valign: "middle", name: "Closing title" });
    return;
  }
  ui.text(slide, s.title || "Terima Kasih", { x: 2.2, y: 2.2, w: 9.7, h: 1.6, size: 54, min: 30, bold: true, head: true, color: C.primary, align: "center", valign: "middle", name: "Closing title" });
  if (s.subtitle) ui.text(slide, s.subtitle, { x: 2.7, y: 3.9, w: 8.7, h: 0.8, size: 20, min: 14, color: C.ink, align: "center", name: "Subtitle" });
  const lines = s.contacts || [];
  if (lines.length) {
    ui.text(slide, lines.join("\n"), { x: 3.2, y: 4.9, w: 7.7, h: Math.min(1.9, 0.38 * lines.length + 0.2), size: 14, min: 11, color: C.muted, align: "center", name: "Contacts" });
  }
}

// ------------------------------------------------------------------ cards (icon + heading + text, optional banner)
function cards(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const n = s.cards.length, gap = n > 3 ? 0.35 : 0.6;
  const cw = (G.cw - (n - 1) * gap) / n;
  const hasCallout = !!s.callout;
  const bottom = hasCallout ? 5.6 : G.bottom;
  const iconD = Math.min(1.7, (bottom - top) * 0.42);
  s.cards.forEach((c, i) => {
    const x = G.mx + i * (cw + gap), col = color(c.color, C.magenta);
    const iy = top + 0.05;
    if (c.icon && fs.existsSync(c.icon)) {
      ui.image(slide, c.icon, { x: x + (cw - iconD) / 2, y: iy, w: iconD, h: iconD }, { alt: c.heading });
    } else {
      const dd = iconD * 0.82;
      ui.badge(slide, c.icon_text || i + 1, x + (cw - dd) / 2, iy + (iconD - dd) / 2, dd, { size: Math.round(dd * 30), fill: tint(col, 0.88), color: col });
    }
    const hy = iy + iconD + 0.25;
    ui.text(slide, c.heading, { x, y: hy, w: cw, h: 0.5, size: 18, min: 13, bold: true, head: true, color: col, align: "center", valign: "middle", name: "Card heading" });
    ui.text(slide, c.body, { x: x + 0.1, y: hy + 0.6, w: cw - 0.2, h: bottom - (hy + 0.6), size: 15, min: 12, align: "center", color: C.ink, name: "Card text" });
  });
  if (hasCallout) callout(d, slide, s.callout, { x: G.mx, y: 5.85, w: G.cw, h: 1.05 });
}

// ------------------------------------------------------------------ bullets (numbered rows, optional picture)
function bullets(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const items = (s.items || []).map((it) => (typeof it === "string" ? { body: it } : it));
  const hasImg = s.image && fs.existsSync(s.image);
  const colW = hasImg ? 6.9 : G.cw;
  const hasCallout = !!s.callout;
  const bottom = hasCallout ? 5.7 : G.bottom;
  const gap = 0.2, n = items.length;
  const rh = Math.min(1.35, (bottom - top - (n - 1) * gap) / n);
  items.forEach((it, i) => {
    const y = top + i * (rh + gap);
    ui.card(slide, { x: G.mx, y, w: colW, h: rh });
    const bd = Math.min(0.6, rh - 0.3);
    ui.badge(slide, s.numbered === false ? "•" : i + 1, G.mx + 0.25, y + (rh - bd) / 2, bd, { fill: C.primary, size: 18 });
    const tx = G.mx + 0.25 + bd + 0.25, tw = colW - (tx - G.mx) - 0.25;
    if (it.title) {
      ui.text(slide, it.title, { x: tx, y: y + 0.1, w: tw, h: 0.4, size: 16, min: 13, bold: true, color: C.primary, valign: "middle", name: "Item title" });
      ui.text(slide, it.body || "", { x: tx, y: y + 0.5, w: tw, h: rh - 0.58, size: 14, min: 11, color: C.ink, name: "Item text" });
    } else {
      ui.text(slide, it.body || "", { x: tx, y: y + 0.08, w: tw, h: rh - 0.16, size: 16, min: 12, color: C.ink, valign: "middle", name: "Item text" });
    }
  });
  if (hasImg) {
    const bx = G.mx + colW + 0.4, bw = G.mx + G.cw - bx;
    ui.image(slide, s.image, { x: bx, y: top, w: bw, h: bottom - top }, { alt: s.image_alt || "" });
  }
  if (hasCallout) callout(d, slide, s.callout, { x: G.mx, y: 5.95, w: G.cw, h: 0.95 });
}

// ------------------------------------------------------------------ stats (big numbers)
function stats(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const n = s.stats.length, gap = 0.35;
  const cw = (G.cw - (n - 1) * gap) / n;
  const hasCallout = !!s.callout;
  const bottom = hasCallout ? 5.6 : G.bottom;
  const hasCap = s.stats.some((x) => x.caption);
  const h = Math.min(hasCap ? 3.4 : 2.7, bottom - top);
  s.stats.forEach((st, i) => {
    const x = G.mx + i * (cw + gap), col = color(st.color, [C.primary, C.magenta, C.cyan, C.orange][i % 4]);
    ui.card(slide, { x, y: top, w: cw, h });
    ui.text(slide, st.value, { x: x + 0.15, y: top + 0.35, w: cw - 0.3, h: h * 0.38, size: 48, min: 24, bold: true, head: true, color: col, align: "center", valign: "middle", name: "Stat value" });
    ui.text(slide, st.label, { x: x + 0.2, y: top + 0.35 + h * 0.4, w: cw - 0.4, h: 0.5, size: 16, min: 12, bold: true, color: C.ink, align: "center", name: "Stat label" });
    if (st.caption) ui.text(slide, st.caption, { x: x + 0.2, y: top + 0.35 + h * 0.4 + 0.55, w: cw - 0.4, h: h - (0.35 + h * 0.4 + 0.7), size: 13, min: 11, color: C.muted, align: "center", name: "Stat caption" });
  });
  if (hasCallout) callout(d, slide, s.callout, { x: G.mx, y: Math.min(5.85, top + h + 0.4), w: G.cw, h: 1.05 });
}

// ------------------------------------------------------------------ image (+ optional side text)
function image(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const side = s.side || s.bullets;
  const hasCap = !!s.caption;
  const bottom = hasCap ? G.bottom - 0.5 : G.bottom;
  const imgW = side ? 7.2 : G.cw;
  if (s.image && fs.existsSync(s.image)) {
    ui.card(slide, { x: G.mx, y: top, w: imgW, h: bottom - top, shadow: false });
    ui.image(slide, s.image, { x: G.mx + 0.1, y: top + 0.1, w: imgW - 0.2, h: bottom - top - 0.2 }, { alt: s.image_alt || s.caption || "" });
  } else {
    ui.text(slide, `[gambar tidak ditemukan: ${s.image}]`, { x: G.mx, y: top, w: imgW, h: bottom - top, size: 14, color: C.muted, fill: C.grayTint, align: "center", valign: "middle" });
    ui.warn(`image not found: ${s.image}`);
  }
  if (hasCap) ui.text(slide, s.caption, { x: G.mx, y: bottom + 0.1, w: imgW, h: 0.4, size: 12, min: 10, italic: true, color: C.muted, align: "center", name: "Caption" });
  if (side) {
    const lines = Array.isArray(side) ? side : [side];
    const x = G.mx + imgW + 0.4, w = G.mx + G.cw - x;
    const h = (bottom - top - (lines.length - 1) * 0.2) / lines.length;
    lines.forEach((t, i) => {
      const y = top + i * (h + 0.2);
      ui.card(slide, { x, y, w, h: Math.min(h, 1.5) });
      ui.text(slide, t, { x: x + 0.25, y: y + 0.1, w: w - 0.5, h: Math.min(h, 1.5) - 0.2, size: 15, min: 11, color: C.ink, valign: "middle", name: "Side text" });
    });
  }
}

module.exports = { cover, section, closing, cards, bullets, stats, image };
