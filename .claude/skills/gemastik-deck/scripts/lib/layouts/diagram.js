// pipeline, chips, flow, mapping, profile_cards
const { C, G, color, tint } = require("../theme");
const { textWidthIn } = require("../fit");
const { contentSlide, callout } = require("./frame");
const { markRuns } = require("./data");

// ------------------------------------------------------------------ pipeline
// steps:[{num,title,value,caption,highlight}] outputs:[{from,text,dots[]}] result:"text"
function pipeline(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const n = s.steps.length, gap = n > 5 ? 0.4 : 0.5, cw = (G.cw - (n - 1) * gap) / n, chH = 1.85;
  const cx = (i) => G.mx + i * (cw + gap);
  s.steps.forEach((st, i) => {
    const x = cx(i), hi = !!st.highlight;
    ui.rect(slide, { x, y: top, w: cw, h: chH, fill: hi ? C.pinkTint : C.white, line: hi ? C.magenta : C.line, lw: hi ? 2.25 : 1, radius: 0.12, shadow: true, name: "Step card" });
    ui.badge(slide, st.num || i + 1, x + 0.15, top + 0.16, 0.34, { size: 12, fill: hi ? C.magenta : C.primary });
    ui.text(slide, st.title, { x: x + 0.6, y: top + 0.13, w: cw - 0.7, h: 0.4, size: 13, min: 10, bold: true, color: hi ? C.magenta : C.primary, valign: "middle", name: "Step title" });
    ui.text(slide, st.value, { x: x + 0.15, y: top + 0.65, w: cw - 0.3, h: 0.65, size: 28, min: 14, bold: true, head: true, color: C.ink, valign: "middle", name: "Step value" });
    if (st.caption) ui.text(slide, st.caption, { x: x + 0.15, y: top + 1.32, w: cw - 0.3, h: 0.42, size: 12, min: 10, color: C.muted, name: "Step caption" });
    if (i < n - 1) ui.arrow(slide, x + cw + 0.05, top + chH / 2, x + cw + gap - 0.05, top + chH / 2, { color: C.magenta, width: 2 });
  });
  const outs = s.outputs || [];
  const oy = top + chH + 0.7;
  let maxH = 0;
  const boxes = outs.map((o) => {
    const ow = Math.min(3.4, Math.max(cw, 2.2)), oh = o.dots ? 1.1 : 0.8;
    const ox = Math.min(G.mx + G.cw - ow, Math.max(G.mx, cx(o.from) + cw / 2 - ow / 2));
    maxH = Math.max(maxH, oh);
    return { o, ow, oh, ox };
  });
  boxes.forEach(({ o, ow, oh, ox }) => {
    ui.arrow(slide, cx(o.from) + cw / 2, top + chH, cx(o.from) + cw / 2, oy, { color: C.muted, width: 1.5 });
    ui.rect(slide, { x: ox, y: oy, w: ow, h: oh, fill: C.white, line: C.muted, lw: 1.25, radius: 0.12, name: "Output box" });
    let ty = oy + 0.05, th = oh - 0.1;
    if (o.dots) {
      const dd = 0.24, dg = 0.1, tw = o.dots.length * dd + (o.dots.length - 1) * dg;
      o.dots.forEach((c, k) => ui.oval(slide, { x: ox + (ow - tw) / 2 + k * (dd + dg), y: oy + 0.15, w: dd, h: dd, fill: color(c), name: "Dot" }));
      ty = oy + 0.45; th = oh - 0.5;
    }
    ui.text(slide, o.text, { x: ox + 0.1, y: ty, w: ow - 0.2, h: th, size: 13, min: 10, bold: true, color: C.muted, align: "center", valign: "middle", name: "Output text" });
  });
  if (s.result) {
    const ry = outs.length ? oy + maxH + 0.55 : top + chH + 0.7;
    boxes.forEach(({ o, ow, ox }) => ui.arrow(slide, ox + ow / 2, oy + (o.dots ? 1.1 : 0.8), ox + ow / 2, ry, { color: C.muted, width: 1.5 }));
    if (!outs.length) s.steps.forEach((_, i) => ui.arrow(slide, cx(i) + cw / 2, top + chH, cx(i) + cw / 2, ry, { color: C.muted, width: 1.5 }));
    callout(d, slide, s.result, { x: G.mx, y: ry, w: G.cw, h: 0.78 }, { size: 20 });
  }
}

// ------------------------------------------------------------------ chips (examples + keyword chips + stat banner)
// examples:[{tag,text,result:{label,style:"dark"|"outline"}}] groups:[{title,chips[]}] stat:{value,text}
function chips(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const lw = 4.7, rx = G.mx + lw + 0.5, rw = G.cw - lw - 0.5;
  const bottom = G.bottom - (s.stat ? 1.15 : 0);
  const ex = s.examples || [];
  if (ex.length) {
    const eh = Math.min(1.9, (bottom - top - (ex.length - 1) * 0.25) / ex.length);
    ex.forEach((e, i) => {
      const y = top + i * (eh + 0.25);
      ui.card(slide, { x: G.mx, y, w: lw, h: eh });
      ui.chip(slide, e.tag, G.mx + 0.25, y + 0.18, { size: 11, h: 0.32 });
      ui.text(slide, e.text, { x: G.mx + 0.25, y: y + 0.62, w: lw - 0.5, h: eh - 0.62 - 0.62, size: 14, min: 10, name: "Example text" });
      if (e.result) {
        const dark = e.result.style !== "outline", w = textWidthIn(e.result.label, 12, true) + 0.5;
        ui.text(slide, e.result.label, {
          x: G.mx + 0.25, y: y + eh - 0.55, w, h: 0.36, size: 12, fit: false, bold: true, align: "center", valign: "middle", radius: 0.18,
          fill: dark ? C.gray : C.white, line: dark ? undefined : C.primary, lw: 1.5, color: dark ? C.white : C.primary, name: "Result tag",
        });
      }
    });
  }
  // right column: chip groups, flowed into rows. Try roomy -> compact presets until it fits above the banner.
  const presets = [
    { size: 12, h: 0.36, pitch: 0.46, title: 0.45, gap: 0.28, pad: 0.36 },
    { size: 11, h: 0.32, pitch: 0.4, title: 0.4, gap: 0.16, pad: 0.3 },
    { size: 10, h: 0.3, pitch: 0.37, title: 0.36, gap: 0.1, pad: 0.26 },
  ];
  const layoutGroups = (P, draw) => {
    let y = top;
    (s.groups || []).forEach((g) => {
      if (draw) ui.text(slide, g.title, { x: rx, y, w: rw, h: 0.35, size: 14, bold: true, color: C.magenta, valign: "middle", name: "Group title" });
      y += P.title;
      let x = rx;
      g.chips.forEach((t) => {
        const w = textWidthIn(t, P.size, true) + P.pad;
        if (x + w > rx + rw + 0.001) { x = rx; y += P.pitch; }
        if (draw) ui.chip(slide, t, x, y, { size: P.size, h: P.h, pad: P.pad });
        x += w + 0.12;
      });
      y += P.pitch + P.gap;
    });
    return y - P.gap;
  };
  const P = presets.find((p) => layoutGroups(p, false) <= bottom + 0.02) || presets[presets.length - 1];
  const endY = layoutGroups(P, true);
  if (endY > bottom + 0.05) ui.warn(`chip groups overflow the slide (y=${endY.toFixed(2)}in) - use fewer/shorter chips`);
  if (s.stat) {
    const by = G.bottom - 0.95;
    ui.rect(slide, { x: G.mx, y: by, w: G.cw, h: 0.95, fill: C.primary, radius: 0.12, name: "Stat banner" });
    ui.text(slide, s.stat.value, { x: G.mx + 0.35, y: by, w: 2.7, h: 0.95, size: 36, min: 22, bold: true, head: true, color: C.yellow, valign: "middle", name: "Stat value" });
    ui.text(slide, s.stat.text, { x: G.mx + 3.2, y: by + 0.05, w: G.cw - 3.5, h: 0.85, size: 15, min: 11, color: C.white, valign: "middle", hl: C.yellow, name: "Stat text" });
  }
}

// ------------------------------------------------------------------ flow (lanes of step cards + vertical links)
// lanes:[{badge,offset,steps:[{label,title,sub,highlight}]}] links:[{from:[lane,step],to:[lane,step],label}]
function flow(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const lanes = s.lanes, cols = Math.max(...lanes.map((l) => (l.offset || 0) + l.steps.length));
  const gap = 0.45, cw = (G.cw - (cols - 1) * gap) / cols, chH = 1.4, bH = 0.36, laneH = bH + 0.15 + chH;
  const avail = G.bottom - top;
  const gapL = lanes.length > 1 ? Math.min(1.9, (avail - lanes.length * laneH) / (lanes.length - 1)) : 0;
  if (gapL < 0.6 && lanes.length > 1) ui.warn("flow: lanes too tight, reduce to 2 lanes");
  const pos = lanes.map(() => []);
  lanes.forEach((lane, li) => {
    const y0 = top + li * (laneH + gapL), cy = y0 + bH + 0.15;
    ui.chip(slide, lane.badge, G.mx, y0, { size: 12, h: bH, fill: C.primary, color: C.white, pad: 0.5 });
    lane.steps.forEach((st, i) => {
      const x = G.mx + ((lane.offset || 0) + i) * (cw + gap), hi = !!st.highlight;
      pos[li][i] = { x, cx: x + cw / 2, top: cy, bottom: cy + chH };
      ui.rect(slide, { x, y: cy, w: cw, h: chH, fill: hi ? C.magenta : C.white, line: hi ? C.magenta : C.line, radius: 0.12, shadow: true, name: "Flow card" });
      ui.text(slide, st.label || "", { x: x + 0.12, y: cy + 0.12, w: cw - 0.24, h: 0.3, size: 11, min: 10, bold: true, color: hi ? C.white : C.muted, name: "Flow label" });
      ui.text(slide, st.title, { x: x + 0.12, y: cy + 0.45, w: cw - 0.24, h: 0.5, size: 18, min: 12, bold: true, head: true, color: hi ? C.white : C.ink, valign: "middle", name: "Flow title" });
      if (st.sub) ui.text(slide, st.sub, { x: x + 0.12, y: cy + 0.98, w: cw - 0.24, h: 0.34, size: 11, min: 10, color: hi ? "FFFFFF" : C.muted, name: "Flow sub" });
      if (i < lane.steps.length - 1) ui.arrow(slide, x + cw + 0.04, cy + chH / 2, x + cw + gap - 0.04, cy + chH / 2, { color: C.magenta, width: 2 });
    });
  });
  (s.links || []).forEach((l) => {
    const a = pos[l.from[0]][l.from[1]], b = pos[l.to[0]][l.to[1]];
    ui.arrow(slide, a.cx, a.bottom + 0.04, b.cx, b.top - 0.04, { color: C.magenta, width: 2 });
    if (l.label) {
      const my = (a.bottom + b.top) / 2, mx = (a.cx + b.cx) / 2;
      ui.text(slide, l.label, { x: mx + 0.15, y: my - 0.2, w: 2.4, h: 0.4, size: 13, min: 10, bold: true, color: C.magenta, valign: "middle", name: "Link label" });
    }
  });
}

// ------------------------------------------------------------------ mapping (before -> after rows)
// headers[3] rows:[{id,sub,from:{text,color},to:{text,color},swap:"tukar"}]
function mapping(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const heads = s.headers || ["cluster", "mapping awal", "mapping revisi"];
  const gw = [1.5, 0.7, 3.0, 1.6, 3.0], total = gw.reduce((a, b) => a + b, 0), x0 = G.mx + (G.cw - total) / 2;
  const px = [x0, x0 + gw[0] + gw[1], x0 + gw[0] + gw[1] + gw[2] + gw[3]];
  const aw = gw[3];
  [0, 1, 2].forEach((k) => {
    const w = k === 0 ? gw[0] : gw[2];
    ui.text(slide, heads[k], { x: px[k], y: top, w, h: 0.38, size: 13, bold: true, color: C.muted, align: "center", valign: "middle", name: "Header" });
  });
  const n = s.rows.length, rgap = 0.14, rh = Math.min(0.8, (G.bottom - top - 0.55 - (n - 1) * rgap) / n);
  s.rows.forEach((r, i) => {
    const y = top + 0.55 + i * (rh + rgap);
    if (r.swap) ui.rect(slide, { x: x0 - 0.5, y: y - 0.07, w: total + 1.0, h: rh + 0.14, fill: C.pinkTint, radius: 0.12, name: "Swap band" });
    ui.text(slide, "", {
      x: px[0], y, w: gw[0], h: rh, size: 15, fill: C.white, line: C.line, radius: 0.1, align: "center", valign: "middle", name: "Cluster id", fit: false,
      runs: [{ text: r.id, options: { bold: true, fontSize: 15, color: C.ink, breakLine: !!r.sub } }].concat(r.sub ? [{ text: r.sub, options: { fontSize: 11, color: C.muted } }] : []),
    });
    const fc = color(r.from.color), tc = color(r.to.color);
    ui.pill(slide, r.from.text, { x: px[1], y, w: gw[2], h: rh, size: 15, min: 11, outline: true, fill: fc, r: 0.12, name: "Mapping awal" });
    const ax1 = px[1] + gw[2] + 0.12, ax2 = px[2] - 0.12;
    ui.arrow(slide, ax1, y + rh / 2, ax2, y + rh / 2, { color: r.swap ? C.magenta : C.lavender2, width: r.swap ? 2.5 : 1.5 });
    if (r.swap) ui.text(slide, r.swap, { x: ax1, y: y + rh / 2 - 0.36, w: ax2 - ax1, h: 0.32, size: 12, bold: true, color: C.magenta, align: "center", valign: "middle", name: "Swap label" });
    ui.pill(slide, r.to.text, { x: px[2], y, w: gw[2], h: rh, size: 15, min: 11, fill: tc, r: 0.12, name: "Mapping revisi" });
  });
}

// ------------------------------------------------------------------ profile_cards (tag, title, big number, progress, quote)
// cards:[{tag,flag,title,value,unit,progress,caption,quote,color,highlight}]
function profile_cards(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  const n = s.cards.length, gap = n > 4 ? 0.2 : 0.3, cw = (G.cw - (n - 1) * gap) / n, h = G.bottom - top - 0.05;
  s.cards.forEach((c, i) => {
    const x = G.mx + i * (cw + gap), hi = !!c.highlight, col = color(c.color, C.primary), iw = cw - 0.3;
    ui.rect(slide, { x, y: top, w: cw, h, fill: C.white, line: hi ? C.magenta : C.line, lw: hi ? 2.25 : 1, radius: 0.14, shadow: true, name: "Profile card" });
    ui.chip(slide, c.tag, x + 0.15, top + 0.18, { size: 11, h: 0.32, fill: hi ? C.magenta : C.primary, color: C.white, pad: 0.3 });
    if (c.flag) {
      const fw = textWidthIn(c.flag, 10, true) + 0.28;
      ui.chip(slide, c.flag, x + cw - 0.15 - fw, top + 0.2, { size: 10, h: 0.28, fill: C.pinkTint, color: C.magenta, pad: 0.28 });
    }
    ui.text(slide, c.title, { x: x + 0.15, y: top + 0.65, w: iw, h: 0.85, size: 17, min: 12, bold: true, head: true, color: col, valign: "top", name: "Profile title" });
    ui.text(slide, c.value, { x: x + 0.15, y: top + 1.6, w: iw, h: 0.6, size: 30, min: 18, bold: true, head: true, color: C.ink, valign: "middle", name: "Profile value" });
    if (c.unit) ui.text(slide, c.unit, { x: x + 0.15, y: top + 2.2, w: iw, h: 0.3, size: 11, min: 10, color: C.muted, name: "Profile unit" });
    if (c.progress != null) {
      ui.rect(slide, { x: x + 0.15, y: top + 2.62, w: iw, h: 0.13, fill: C.lavender, radius: 0.065, name: "Progress track" });
      ui.rect(slide, { x: x + 0.15, y: top + 2.62, w: Math.max(0.15, iw * Math.min(1, c.progress)), h: 0.13, fill: col, radius: 0.065, name: "Progress" });
    }
    if (c.caption) ui.text(slide, c.caption, { x: x + 0.15, y: top + 2.82, w: iw, h: 0.3, size: 11, min: 10, bold: true, color: C.muted, name: "Profile caption" });
    ui.line(slide, x + 0.15, top + 3.25, x + cw - 0.15, top + 3.25, { color: C.line, width: 1 });
    if (c.quote) ui.text(slide, c.quote, { x: x + 0.15, y: top + 3.38, w: iw, h: h - 3.38 - 0.15, size: 13, min: 10, italic: true, color: C.ink, name: "Profile quote" });
  });
}


// ------------------------------------------------------------------ step_cards (numbered steps, each with an In -> Out example)
// steps:[{title,desc,before,after,mark:[parts of `before` that get removed or changed]}]  cols (default 2)
function step_cards(d, s) {
  const { ui } = d;
  const { slide, top } = contentSlide(d, s);
  if (s.flow) return step_flow(d, s, slide, top);
  const cols = s.cols || 2, n = s.steps.length, rows = Math.ceil(n / cols);
  const gx = 0.3, gy = 0.2, cw = (G.cw - (cols - 1) * gx) / cols, ch = (G.bottom - top - (rows - 1) * gy) / rows;
  s.steps.forEach((st, i) => {
    const x = G.mx + (i % cols) * (cw + gx), y = top + Math.floor(i / cols) * (ch + gy);
    ui.card(slide, { x, y, w: cw, h: ch, name: "Step card" });
    ui.badge(slide, i + 1, x + 0.2, y + 0.17, 0.4, { size: 14, fill: C.primary });
    ui.text(slide, st.title, { x: x + 0.75, y: y + 0.12, w: cw - 0.95, h: 0.32, size: 16, min: 12, bold: true, color: C.primary, valign: "middle", name: "Step title" });
    ui.text(slide, st.desc, { x: x + 0.75, y: y + 0.45, w: cw - 0.95, h: 0.3, size: 12, min: 10, color: C.muted, valign: "middle", name: "Step description" });
    const ly = y + 0.88, lh = (ch - 0.88 - 0.12) / 2, lab = 0.62;
    [["In", st.before, true], ["Out", st.after, false]].forEach(([tag, text, isIn], k) => {
      const yy = ly + k * lh;
      ui.chip(slide, tag, x + 0.2, yy + (lh - 0.3) / 2, { size: 11, h: 0.3, fill: isIn ? C.pinkTint : C.lavender, color: isIn ? C.magenta : C.primary, pad: 0.3 });
      ui.text(slide, "", {
        x: x + 0.2 + lab + 0.1, y: yy, w: cw - 0.4 - lab - 0.1, h: lh, size: 13, min: 10, valign: "middle", color: isIn ? C.ink : C.primary, bold: !isIn,
        runs: isIn ? markRuns(text, st.mark, {}) : [{ text, options: {} }], name: isIn ? "Example in" : "Example out",
      });
    });
  });
}

// snake-shaped flow of step cards joined by arrows: row 1 runs left to right, the last card of row 1 points down,
// row 2 runs right to left. Each card shows the example as In -> arrow -> Out.
function step_flow(d, s, slide, top) {
  const { ui } = d;
  const cols = s.cols || 3, n = s.steps.length, rows = Math.ceil(n / cols);
  top -= 0.1;
  const gx = 0.6, gy = 0.45, cw = (G.cw - (cols - 1) * gx) / cols, ch = (G.bottom - top - (rows - 1) * gy) / rows;
  const at = (i) => {
    const r = Math.floor(i / cols), c = i % cols, col = r % 2 === 0 ? c : cols - 1 - c;
    return { x: G.mx + col * (cw + gx), y: top + r * (ch + gy), r, col };
  };
  s.steps.forEach((st, i) => {
    const { x, y } = at(i);
    ui.card(slide, { x, y, w: cw, h: ch, name: "Step card" });
    ui.badge(slide, i + 1, x + 0.2, y + 0.16, 0.42, { size: 15, fill: C.primary });
    ui.text(slide, st.title, { x: x + 0.78, y: y + 0.14, w: cw - 0.95, h: 0.46, size: 17, min: 12, bold: true, color: C.primary, valign: "middle", name: "Step title" });
    ui.text(slide, st.desc, { x: x + 0.22, y: y + 0.72, w: cw - 0.44, h: 0.5, size: 12, min: 10, color: C.muted, name: "Step description" });
    const bodyY = y + 1.25, gapR = 0.08, rowH = (ch - 1.25 - gapR - 0.14) / 2, labW = 0.82, tx = x + 0.22 + labW + 0.1, tw = cw - 0.44 - labW - 0.1;
    [["Before", st.before, true], ["After", st.after, false]].forEach(([tag, text, isIn], k) => {
      const yy = bodyY + k * (rowH + gapR);
      ui.chip(slide, tag, x + 0.22, yy + (rowH - 0.28) / 2, { size: 10, h: 0.28, fill: isIn ? C.pinkTint : C.lavender, color: isIn ? C.magenta : C.primary, pad: 0.2 });
      ui.text(slide, "", {
        x: tx, y: yy, w: tw, h: rowH, size: 13, min: 10, valign: "middle", color: isIn ? C.ink : C.primary, bold: !isIn,
        runs: isIn ? markRuns(text, st.mark, {}) : [{ text, options: {} }], name: isIn ? "Example before" : "Example after",
      });
    });
    if (i < n - 1) {
      const nx = at(i + 1);
      if (nx.r === at(i).r) {
        const dir = nx.x > x ? 1 : -1, y0 = y + ch / 2;
        ui.arrow(slide, dir > 0 ? x + cw + 0.06 : x - 0.06, y0, dir > 0 ? x + cw + gx - 0.06 : x - gx + 0.06, y0, { color: C.magenta, width: 2.5 });
      } else {
        ui.arrow(slide, x + cw / 2, y + ch + 0.05, x + cw / 2, y + ch + gy - 0.05, { color: C.magenta, width: 2.5 });
      }
    }
  });
}

module.exports = { pipeline, chips, flow, mapping, profile_cards, step_cards };
