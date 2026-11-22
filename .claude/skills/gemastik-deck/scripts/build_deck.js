#!/usr/bin/env node
/*
 * GEMASTIK XIX 2026 deck generator (template "Three Params").
 *
 *   node build_deck.js spec.json out.pptx [--font Verdana] [--head-font Poppins] [--no-warn-exit]
 *
 * spec.json = { "deck": {...meta}, "slides": [ { "type": "cover", ... }, ... ] }.
 * See ../references/layouts.md for every slide type and its fields.
 */
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
const { C, G, FONT, ASSETS, pngSize } = require("./lib/theme");
const { Ui } = require("./lib/ui");

const layouts = Object.assign(
  {},
  require("./lib/layouts/basic"),
  require("./lib/layouts/data"),
  require("./lib/layouts/diagram"),
  require("./lib/layouts/charts"),
  require("./lib/layouts/panel")
);

// ------------------------------------------------------------------ args
const argv = process.argv.slice(2);
const flag = (name) => { const i = argv.indexOf(name); if (i < 0) return null; const v = argv[i + 1]; argv.splice(i, 2); return v; };
const fontArg = flag("--font"), headArg = flag("--head-font");
const files = argv.filter((a) => !a.startsWith("--"));
if (files.length < 2) {
  console.error("usage: node build_deck.js spec.json out.pptx [--font NAME] [--head-font NAME]");
  process.exit(2);
}
const specPath = path.resolve(files[0]), outPath = path.resolve(files[1]);
const spec = JSON.parse(fs.readFileSync(specPath, "utf8").replace(/^﻿/, ""));
const deckMeta = spec.deck || {};

// make every path-like field absolute (relative to the spec file)
const PATH_KEYS = new Set(["image", "photo", "icon", "src"]);
(function absolutize(o) {
  if (Array.isArray(o)) return o.forEach(absolutize);
  if (o && typeof o === "object") {
    for (const k of Object.keys(o)) {
      if (PATH_KEYS.has(k) && typeof o[k] === "string" && !path.isAbsolute(o[k])) o[k] = path.resolve(path.dirname(specPath), o[k]);
      else absolutize(o[k]);
    }
  }
})(spec);

const bodyFont = fontArg || deckMeta.font || FONT.body;
const headFont = headArg || deckMeta.head_font || fontArg || deckMeta.font || FONT.head;

// ------------------------------------------------------------------ deck + masters
const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
pres.title = deckMeta.title || "Presentasi GEMASTIK";
pres.author = deckMeta.author || "";
pres.company = (deckMeta.company || "").replace(/&/g, "&amp;");
pres.subject = deckMeta.subject || "";
pres.theme = { headFontFace: headFont, bodyFontFace: bodyFont };

const A = (f) => path.join(ASSETS, f);
const logoH = pngSize(A("logos-header.png")), logoUI = pngSize(A("logo-ui-fasilkom.png"));
const logosW = 7.6, logosHh = (logosW * logoH.h) / logoH.w;
const logosObj = { image: { x: 5.5, y: 0.42, w: logosW, h: logosHh, path: A("logos-header.png"), altText: "Logo Kemdiktisaintek, Diktisaintek Berdampak, Belmawa, BINUS University, GEMASTIK XIX 2026" } };
const uiH = 1.15, uiObj = { image: { x: G.mx - 0.1, y: 0.38, w: (uiH * logoUI.w) / logoUI.h, h: uiH, path: A("logo-ui-fasilkom.png"), altText: "Universitas Indonesia - Fakultas Ilmu Komputer" } };
const showLogos = deckMeta.show_logos !== false; // false = drop the Kemdiktisaintek/Belmawa/BINUS/GEMASTIK strip
const showUiLogo = deckMeta.show_ui_logo !== false; // false = drop the UI / Fasilkom logo on the cover
const slideNo = deckMeta.slide_numbers ? { slideNumber: { x: 12.0, y: 7.02, w: 0.9, h: 0.3, fontFace: bodyFont, fontSize: 10, color: C.muted, align: "right" } } : {};
const titlePh = (x, y, w) => ({
  placeholder: { options: { name: "title", type: "title", x, y, w, h: G.titleH, fontFace: headFont, fontSize: 30, bold: true, color: C.primary, align: "left", valign: "middle", margin: 0 }, text: "" },
});

pres.defineSlideMaster({ title: "COVER", background: { path: A("bg-content.png") }, objects: [].concat(showUiLogo ? [uiObj] : [], showLogos ? [logosObj] : []) });
pres.defineSlideMaster({ title: "SECTION", background: { path: A("bg-section.png") }, objects: showLogos ? [logosObj] : [] });
pres.defineSlideMaster({ title: "CONTENT", background: { path: A("bg-content.png") }, objects: [titlePh(G.mx + 0.3, G.titleY, G.cw - 0.45)], ...slideNo });
pres.defineSlideMaster({ title: "PANEL", background: { path: A("bg-panel.png") }, objects: [], ...slideNo });

// ------------------------------------------------------------------ build
const ui = new Ui(pres, { headFont, bodyFont });
const d = { pres, ui, section: null };

function openSection(title) {
  d.section = String(title).replace(/\*|_|=/g, "");
  pres.addSection({ title: d.section });
}

(spec.slides || []).forEach((s, idx) => {
  const fn = layouts[s.type];
  if (!fn) { console.error(`slide ${idx + 1}: unknown type "${s.type}". Known: ${Object.keys(layouts).join(", ")}`); process.exit(1); }
  if (s.type === "section") openSection(s.title);
  else if (s.type === "closing") openSection(s.section || "Penutup");
  else if (!d.section) openSection(s.section || (s.type === "cover" ? "Pembuka" : "Isi"));
  else if (s.section) openSection(s.section);
  fn(d, s);
});

(async () => {
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await pres.writeFile({ fileName: outPath });
  console.log(`wrote ${outPath} (${(spec.slides || []).length} slides, font ${bodyFont})`);
  if (ui.warnings.length) {
    console.warn(`\n${ui.warnings.length} layout warning(s):`);
    ui.warnings.forEach((w) => console.warn("  - " + w));
    console.warn("Shorten the text, split the slide, or reduce items; then rebuild.");
  }
})();
