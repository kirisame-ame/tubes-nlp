// Text measurement without a font engine.
// Widths are approximated on Verdana metrics (about as wide as Poppins, wider than Calibri/Arial), which is
// intentionally conservative: if a text fits here it fits in Poppins, Verdana, Calibri and Arial.
// PowerPoint does not shrink text for you, so every text box in this generator is sized through fitSize().

function charEm(ch) {
  if (ch === " ") return 0.34;
  if ("il".includes(ch)) return 0.27;
  if (".,:;!'|".includes(ch)) return 0.34;
  if ("jft`".includes(ch)) return 0.37;
  if (ch === "r") return 0.43;
  if ("-/\\".includes(ch)) return 0.5;
  if ("()[]\"".includes(ch)) return 0.41;
  if (ch === "I") return 0.37;
  if (ch === "m") return 0.97;
  if (ch === "w") return 0.82;
  if ("MW@%".includes(ch)) return 1.0;
  if (/[A-Z]/.test(ch)) return 0.72;
  if (/[0-9]/.test(ch)) return 0.64;
  if (/[a-z]/.test(ch)) return 0.6;
  if (ch.charCodeAt(0) > 0x2000) return 1.0;   // symbols / emoji / arrows
  return 0.65;
}

function textWidthIn(text, pt, bold) {
  let em = 0;
  for (const ch of String(text)) em += charEm(ch);
  return (em * pt / 72) * (bold ? 1.15 : 1);
}

// Number of lines `text` needs when wrapped into `widthIn` inches at `pt`.
function countLines(text, pt, widthIn, bold) {
  let total = 0;
  for (const para of String(text).split("\n")) {
    const words = para.split(" ");
    let line = 0, lines = 1;
    for (const w of words) {
      const ww = textWidthIn(w, pt, bold);
      const sp = line === 0 ? 0 : textWidthIn(" ", pt, bold);
      if (line + sp + ww <= widthIn) { line += sp + ww; continue; }
      // a single word wider than the box would be broken mid-word: treat as "does not fit" so the font shrinks
      if (ww > widthIn) { lines += 1000; line = 0; continue; }
      if (line === 0) { line = ww; continue; }
      lines += 1; line = ww;
    }
    total += lines;
  }
  return total;
}

const LH = 1.25;   // line height multiple; the generator pins exact line spacing to this

// Largest size in [min,max] (step 0.5pt) whose wrapped text fits w x h inches.
function fitSize(text, { w, h, max = 14, min = 10, bold = false, lh = LH, extraPerPara = 0 }) {
  for (let pt = max; pt >= min; pt -= 0.5) {
    const lines = countLines(text, pt, w, bold);
    const need = lines * pt * lh / 72 + extraPerPara;
    if (need <= h + 1e-6) return { pt, overflow: false, lines };
  }
  return { pt: min, overflow: true, lines: countLines(text, min, w, bold) };
}

module.exports = { textWidthIn, countLines, fitSize, LH };
