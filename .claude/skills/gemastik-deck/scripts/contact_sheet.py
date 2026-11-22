"""Tile slide PNGs (from render_preview.ps1) into labelled contact sheets for a quick visual QA pass.

Usage: python contact_sheet.py preview_dir [--cols 2] [--per-sheet 6]
Writes preview_dir/sheet-1.png, sheet-2.png, ...
"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw


def main():
    args = sys.argv[1:]
    cols, per = 2, 6
    if "--cols" in args:
        i = args.index("--cols"); cols = int(args[i + 1]); del args[i:i + 2]
    if "--per-sheet" in args:
        i = args.index("--per-sheet"); per = int(args[i + 1]); del args[i:i + 2]
    d = Path(args[0])
    files = sorted(d.glob("slide-*.png"))
    if not files:
        sys.exit("no slide-*.png in " + str(d))
    for old in d.glob("sheet-*.png"):
        old.unlink()
    thumb_w = 900
    for s, start in enumerate(range(0, len(files), per), 1):
        chunk = files[start:start + per]
        ims = [Image.open(f).convert("RGB") for f in chunk]
        th = int(thumb_w * ims[0].height / ims[0].width)
        rows = (len(ims) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * (thumb_w + 12) + 12, rows * (th + 12) + 12), (205, 205, 215))
        dr = ImageDraw.Draw(sheet)
        for k, (f, im) in enumerate(zip(chunk, ims)):
            x = 12 + (k % cols) * (thumb_w + 12)
            y = 12 + (k // cols) * (th + 12)
            sheet.paste(im.resize((thumb_w, th), Image.LANCZOS), (x, y))
            dr.rectangle([x, y, x + 62, y + 26], fill=(40, 30, 110))
            dr.text((x + 8, y + 6), f.stem.replace("slide-", "#"), fill=(255, 255, 255))
        out = d / f"sheet-{s}.png"
        sheet.save(out)
        print(out)


if __name__ == "__main__":
    main()
