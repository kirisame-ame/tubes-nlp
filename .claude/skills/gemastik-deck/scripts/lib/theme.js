// Design tokens of the GEMASTIK XIX 2026 "Three Params" template.
// Everything visual (colours, fonts, geometry) lives here so the whole deck can be re-skinned in one place.
const path = require("path");
const fs = require("fs");

const ASSETS = path.join(__dirname, "..", "..", "assets");

// Hex colours WITHOUT '#', never 8 digits (pptxgenjs corrupts the file otherwise).
const C = {
  primary: "4A38B4",   // indigo: titles, banners, buttons
  primaryDark: "372A8F",
  ink: "23204F",       // body text
  muted: "6E6A9A",     // captions
  magenta: "C4229A",   // heading accents, pill marker
  pinkTint: "FBEAF7",
  yellow: "FDCB5C",    // highlight on dark banners
  cyan: "2BB8DC",
  cyanLight: "5DDCF5",
  orange: "E58A1F",
  green: "1FA383",
  lavender: "EEEBFA",  // pale tint of primary (chips, tracks)
  lavender2: "CFC8F2",
  line: "E2DEF4",      // card borders
  white: "FFFFFF",
  red: "D6384A",
  redTint: "FFE4E7",
  gray: "6F6C86",
  grayTint: "F4F3F9",
  gmail: "EA4335",
  linkedin: "0A66C2",
};

// Colour names usable in a spec ("color": "magenta"), plus the generation names used by the original deck.
const NAMED = Object.assign({}, C, {
  boomers: C.orange, genx: C.green, millennials: C.magenta, genz: C.primary, genalpha: C.cyan,
  nonindividu: C.gray, indigo: C.primary, pink: C.magenta,
});

function color(v, fallback) {
  if (!v) return fallback || C.primary;
  const s = String(v).replace(/^#/, "");
  if (NAMED[s]) return NAMED[s];
  if (/^[0-9a-fA-F]{6}$/.test(s)) return s.toUpperCase();
  return fallback || C.primary;
}

const G = {
  W: 13.333, H: 7.5,
  mx: 0.9,                 // left/right margin
  cw: 11.533,              // content width
  titleY: 0.27, titleH: 0.7,
  topNoSub: 1.5,           // content top when the slide has no subtitle
  topSub: 1.8,             // content top when it has a subtitle
  bottom: 6.95,            // lowest y a content block may reach
};

const FONT = { head: "Poppins", body: "Poppins" };

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

module.exports = { C, G, FONT, ASSETS, color, pngSize, NAMED };

// mix a colour with white: tint("4A38B4", 0.9) -> very pale indigo
function tint(hex, p) {
  const h = color(hex);
  const ch = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
  return ch.map((v) => Math.round(v + (255 - v) * p).toString(16).padStart(2, "0")).join("").toUpperCase();
}
module.exports.tint = tint;
