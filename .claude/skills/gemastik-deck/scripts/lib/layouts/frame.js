// Slide scaffolding shared by all layouts: title block, subtitle, callout banner, native chart helper.
const { C, G, color, tint } = require("../theme");
const { fitSize } = require("../fit");

function newSlide(d, master, spec) {
  d.ui.slideNo++;
  const slide = d.pres.addSlide({ masterName: master, sectionTitle: d.section });
  if (spec.notes) slide.addNotes(String(spec.notes));
  return slide;
}

// pill marker + two-tone title ("Prefix: Accent" -> accent after the first colon is magenta, like the template)
function titleBlock(d, slide, spec, o = {}) {
  const x = o.x == null ? G.mx : o.x, y = o.y == null ? G.titleY : o.y;
  const w = o.w || G.cw - 0.45;
  d.ui.rect(slide, { x, y: y + 0.1, w: 0.14, h: 0.5, fill: C.magenta, radius: 0.07, name: "Title marker" });
  const raw = String(spec.title || "");
  const plain = raw.replace(/\*|_|=/g, "");
  const fit = fitSize(plain, { w: w - 0.05, h: G.titleH - 0.05, max: 30, min: 20, bold: true });
  if (fit.overflow) d.ui.warn(`title too long for one line: "${plain}"`);
  const i = raw.indexOf(":");
  let runs;
  if (i > 0 && i < raw.length - 1) {
    runs = [
      { text: raw.slice(0, i + 1), options: { color: C.primary } },
      { text: raw.slice(i + 1), options: { color: C.magenta } },
    ];
  } else runs = [{ text: raw, options: { color: C.primary } }];
  const base = { bold: true, fontSize: fit.pt, fontFace: d.ui.headFont };
  runs = runs.map((r) => ({ text: r.text, options: Object.assign({}, base, r.options) }));
  slide.addText(runs, {
    placeholder: "title", x: x + 0.3, y, w, h: G.titleH, margin: 0, align: "left", valign: "middle", fit: "none",
  });
}

// Standard titled slide. Returns { slide, top } where top = y where content may start.
function contentSlide(d, spec, master = "CONTENT") {
  const slide = newSlide(d, master, spec);
  titleBlock(d, slide, spec);
  let top = G.topNoSub;
  if (spec.subtitle) {
    d.ui.text(slide, spec.subtitle, {
      x: G.mx, y: 1.08, w: G.cw, h: 0.5, size: 16, min: 12, bold: true, color: C.ink, valign: "middle", name: "Subtitle",
    });
    top = G.topSub;
  }
  return { slide, top };
}

// Indigo banner with white text; **bold** = white bold, ==word== = yellow bold.
function callout(d, slide, text, box, o = {}) {
  d.ui.text(slide, text, Object.assign({
    x: box.x, y: box.y, w: box.w, h: box.h, size: o.size || 18, min: 12, color: C.white, fill: o.fill || C.primary,
    radius: 0.12, align: o.align || "center", valign: "middle", margin: 12, hl: o.hl || C.yellow, name: "Callout",
  }, o.extra || {}));
}

// Native, editable PowerPoint chart in a white card.
// ch: { type: bar|column|line|pie|doughnut, title, labels[], series:[{name,values[]}], colors[], format,
//       highlight: index (single series: dark bar for that point, pale for the rest), reference:{value,label} }
function addChart(d, slide, ch, box) {
  const { pres, ui } = d;
  d.ui.card(slide, { x: box.x, y: box.y, w: box.w, h: box.h, name: "Chart card" });
  const horizontal = ch.type === "bar";
  const kind = { bar: pres.charts.BAR, column: pres.charts.BAR, line: pres.charts.LINE, pie: pres.charts.PIE, doughnut: pres.charts.DOUGHNUT }[ch.type] || pres.charts.BAR;
  const data = ch.series.map((s) => ({ name: s.name || "Seri", labels: ch.labels, values: s.values }));
  const single = data.length === 1;
  let colors;
  if (ch.colors) colors = ch.colors.map((c) => color(c));
  else if (single && ch.highlight != null) colors = ch.labels.map((_, i) => (i === ch.highlight ? C.primary : C.lavender2));
  else if (single && (ch.type === "pie" || ch.type === "doughnut")) colors = [C.primary, C.magenta, C.cyan, C.yellow, C.orange, C.green];
  else if (single) colors = ch.labels.map(() => C.primary);
  else colors = [C.primary, C.magenta, C.cyan, C.yellow, C.orange, C.green];
  if (single && colors.length > 1 && colors.length < ch.labels.length) colors = ch.labels.map((_, i) => colors[i % colors.length]);

  const pad = 0.15;
  const o = {
    x: box.x + pad, y: box.y + pad, w: box.w - 2 * pad, h: box.h - 2 * pad,
    chartColors: colors,
    showLegend: !single || !!ch.reference || ch.type === "pie" || ch.type === "doughnut", legendPos: "b",
    legendFontSize: 12, legendColor: C.muted, legendFontFace: "+mn-lt",
    showValue: ch.showValue !== false, dataLabelFontSize: 13, dataLabelColor: C.ink, dataLabelFontFace: "+mn-lt", dataLabelFontBold: true,
    dataLabelFormatCode: ch.format || "General",
    catAxisLabelFontSize: 12, catAxisLabelColor: C.muted, catAxisLabelFontFace: "+mn-lt",
    valAxisLabelFontSize: 11, valAxisLabelColor: C.muted, valAxisLabelFontFace: "+mn-lt",
    valGridLine: { color: C.line, size: 0.75 }, catGridLine: { style: "none" },
    showTitle: !!ch.title, title: ch.title || "", titleFontSize: 14, titleColor: C.ink, titleFontFace: "+mj-lt",
    valAxisHidden: !!ch.hideValueAxis, valAxisLabelFormatCode: ch.axisFormat || ch.format || "General",
  };
  if (ch.min != null) o.valAxisMinVal = ch.min;
  if (ch.max != null) o.valAxisMaxVal = ch.max;
  if (ch.type === "bar" || ch.type === "column") {
    o.barDir = horizontal ? "bar" : "col";
    o.barGapWidthPct = 45;
    o.dataLabelPosition = "outEnd";
    if (ch.max == null) { const mx = Math.max(...ch.series.flatMap((x) => x.values)); o.valAxisMaxVal = horizontal ? mx * 1.2 : undefined; }
    if (horizontal) { o.catAxisOrientation = "maxMin"; o.valAxisHidden = true; o.valGridLine = { style: "none" }; }
  }
  if (ch.type === "line") { o.lineSize = 3; o.lineDataSymbolSize = 8; o.dataLabelPosition = "t"; }
  if (ch.type === "pie" || ch.type === "doughnut") { o.dataLabelPosition = "bestFit"; o.dataLabelColor = C.white; o.showPercent = false; }

  if (ch.reference) {
    // bar + dashed reference line (e.g. random-guess baseline)
    const ref = { name: ch.reference.label || "Referensi", labels: ch.labels, values: ch.labels.map(() => ch.reference.value) };
    const bars = { type: pres.charts.BAR, data, options: { barDir: "col", chartColors: colors, barGapWidthPct: 45 } };
    const ln = { type: pres.charts.LINE, data: [ref], options: { chartColors: [C.red], lineSize: 2, lineDash: "dash", lineDataSymbol: "none", showValue: false } };
    slide.addChart([bars, ln], o);
  } else {
    slide.addChart(kind, data, o);
  }
}

module.exports = { newSlide, titleBlock, contentSlide, callout, addChart, tint };
