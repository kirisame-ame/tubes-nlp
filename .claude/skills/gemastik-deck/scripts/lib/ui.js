// Drawing primitives shared by every layout. One Ui instance per deck.
const { C, G, color } = require("./theme");
const { fitSize, textWidthIn, LH } = require("./fit");

class Ui {
  constructor(pres, { headFont, bodyFont }) {
    this.pres = pres;
    this.S = pres.ShapeType;
    this.headFont = headFont;
    this.bodyFont = bodyFont;
    this.warnings = [];
    this.slideNo = 0;
  }

  warn(msg) { this.warnings.push(`slide ${this.slideNo}: ${msg}`); }

  // ------------------------------------------------------------ rich text
  // **bold**  ==accent bold==  __italic__ ; "\n" = new paragraph
  runs(str, o = {}) {
    const hl = o.hl || C.yellow;
    const parts = String(str).split(/(\*\*.+?\*\*|==.+?==|__.+?__)/g).filter((s) => s !== "");
    const out = [];
    for (const p of parts) {
      let text = p, options = {};
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) { text = p.slice(2, -2); options = { bold: true }; }
      else if (p.startsWith("==") && p.endsWith("==") && p.length > 4) { text = p.slice(2, -2); options = { bold: true, color: hl }; }
      else if (p.startsWith("__") && p.endsWith("__") && p.length > 4) { text = p.slice(2, -2); options = { italic: true }; }
      const lines = text.split("\n");
      lines.forEach((ln, i) => {
        const opt = Object.assign({}, options);
        if (i < lines.length - 1) opt.breakLine = true;
        out.push({ text: ln, options: opt });
      });
    }
    return out;
  }

  plain(str) { return String(str).replace(/\*\*(.+?)\*\*|==(.+?)==|__(.+?)__/g, (m, a, b, c) => a || b || c); }

  // ------------------------------------------------------------ text
  // o: x y w h size min bold italic color align valign head fit hl margin(pt) fill line radius shadow name
  //    runs (pre-built run array, skips markup parsing), psa (paragraph spacing after, pt)
  text(slide, content, o) {
    const marginPt = o.margin == null ? 0 : o.margin;
    const mIn = marginPt / 72;
    const innerW = o.w - 2 * mIn, innerH = o.h - 2 * mIn;
    const str = o.runs ? o.runs.map((r) => r.text).join("") : this.plain(content);
    let size = o.size || 14;
    if (o.fit !== false) {
      const r = fitSize(str, { w: innerW * (/\s/.test(str.trim()) ? 0.95 : 0.85) - 0.02, h: innerH, max: size, min: o.min || Math.min(size, 10), bold: !!o.bold });
      size = r.pt;
      if (r.overflow) this.warn(`text may overflow its box: "${str.slice(0, 48)}${str.length > 48 ? "…" : ""}"`);
    }
    const opts = {
      x: o.x, y: o.y, w: o.w, h: o.h,
      fontFace: o.head ? this.headFont : this.bodyFont,
      fontSize: size,
      color: color(o.color, C.ink),
      bold: !!o.bold, italic: !!o.italic,
      align: o.align || "left", valign: o.valign || "top",
      margin: marginPt,
      lineSpacing: Math.round(size * LH * 10) / 10,
      isTextBox: true,
      objectName: o.name || "Text",
      fit: "none",
    };
    if (o.psa != null) opts.paraSpaceAfter = o.psa;
    if (o.fill) opts.fill = { color: color(o.fill) };
    if (o.line) opts.line = { color: color(o.line), width: o.lw || 1 };
    if (o.radius != null) { opts.shape = this.S.roundRect; opts.rectRadius = o.radius; }
    else if (o.fill || o.line) opts.shape = this.S.rect;
    if (o.shadow) opts.shadow = this.shadow();
    if (o.underline) opts.underline = { style: "sng" };
    const runs = o.runs || this.runs(content, o);
    slide.addText(runs, opts);
    return size;
  }

  // ------------------------------------------------------------ shapes
  shadow() { return { type: "outer", color: "3A2C94", opacity: 0.14, blur: 9, offset: 2, angle: 90 }; }

  rect(slide, o) {
    const opts = { x: o.x, y: o.y, w: o.w, h: o.h, objectName: o.name || "Shape" };
    opts.fill = o.fill ? { color: color(o.fill), transparency: o.transparency || 0 } : { type: "none" };
    opts.line = o.line ? { color: color(o.line), width: o.lw || 1, dashType: o.dash || "solid" } : { type: "none" };
    if (o.radius != null) { opts.rectRadius = o.radius; }
    if (o.shadow) opts.shadow = this.shadow();
    slide.addShape(o.radius != null ? this.S.roundRect : this.S.rect, opts);
  }

  oval(slide, o) {
    slide.addShape(this.S.ellipse, {
      x: o.x, y: o.y, w: o.w, h: o.h, objectName: o.name || "Circle",
      fill: o.fill ? { color: color(o.fill) } : { type: "none" },
      line: o.line ? { color: color(o.line), width: o.lw || 1 } : { type: "none" },
    });
  }

  card(slide, o) {
    this.rect(slide, Object.assign({ fill: C.white, line: C.line, radius: 0.12, shadow: true, name: "Card" }, o));
  }

  // straight line / arrow from (x1,y1) to (x2,y2)
  line(slide, x1, y1, x2, y2, o = {}) {
    const opts = {
      x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1),
      flipH: x2 < x1, flipV: y2 < y1, objectName: o.name || "Line",
      line: {
        color: color(o.color, C.muted), width: o.width || 1.5, dashType: o.dash || "solid",
        endArrowType: o.arrow ? "triangle" : undefined,
      },
    };
    slide.addShape(this.S.line, opts);
  }

  arrow(slide, x1, y1, x2, y2, o = {}) { this.line(slide, x1, y1, x2, y2, Object.assign({ arrow: true, color: C.magenta, width: 2 }, o)); }

  // rounded label: filled (default) or outlined
  pill(slide, label, o) {
    const fill = o.outline ? C.white : color(o.fill, C.primary);
    return this.text(slide, label, Object.assign({
      size: 14, bold: true, align: "center", valign: "middle", margin: 4, radius: Math.min(o.h / 2, o.r == null ? o.h / 2 : o.r),
      color: o.outline ? color(o.fill, C.primary) : C.white, fill, line: o.outline ? color(o.fill, C.primary) : undefined, lw: 1.5, name: "Pill",
    }, o));
  }

  // small tinted tag, auto width. returns width used
  chip(slide, label, x, y, o = {}) {
    const size = o.size || 12, h = o.h || 0.36;
    const w = textWidthIn(label, size, true) + (o.pad || 0.34);
    this.text(slide, label, {
      x, y, w, h, size, fit: false, bold: true, align: "center", valign: "middle", margin: 0, radius: h / 2,
      fill: o.fill || C.lavender, color: o.color || C.primary, name: "Chip",
    });
    return w;
  }

  // numbered / lettered circle badge
  badge(slide, label, x, y, d, o = {}) {
    this.text(slide, String(label), {
      x, y, w: d, h: d, size: o.size || Math.round(d * 28), fit: false, bold: true, align: "center", valign: "middle",
      margin: 0, radius: d / 2, fill: o.fill || C.primary, color: o.color || C.white, name: "Badge", head: true,
    });
  }

  // picture that keeps its aspect ratio inside the box
  image(slide, path, box, o = {}) {
    slide.addImage({ path, x: box.x, y: box.y, w: box.w, h: box.h, sizing: { type: o.cover ? "cover" : "contain", w: box.w, h: box.h }, altText: o.alt || "" });
  }
}

module.exports = { Ui };
