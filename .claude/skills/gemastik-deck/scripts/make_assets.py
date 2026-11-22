"""Regenerate the decorative assets used by the GEMASTIK deck template.

Outputs (into ../assets):
  strip.png            - the 2 x 11 geometric tile strip (transparent-free, white tiles)
  bg-content.png       - white slide + faint corner sparkles   (content slides, cover)
  bg-section.png       - white slide + geometric strip on the left (section dividers, closing)
  bg-panel.png         - purple right half + white framed panel (task overview slide)

The logos (logos-header.png, logo-ui-fasilkom.png) are NOT drawn here: they are crops of the
original template and live in ../assets already. Replace them with higher-resolution
originals if you have them (keep the file names).

Usage:  python make_assets.py
"""
from pathlib import Path
from PIL import Image, ImageDraw

ASSETS = Path(__file__).resolve().parent.parent / "assets"
ASSETS.mkdir(exist_ok=True)

PURPLE = (74, 56, 180)
MAGENTA = (196, 34, 154)
YELLOW = (253, 203, 92)
CYAN = (93, 220, 245)
WHITE = (255, 255, 255)

W, H = 2000, 1125          # 13.333in x 7.5in @150dpi
ROWS = 11
T = 240                    # tile size (supersampled)


# ----------------------------------------------------------------- tiles
def tile(bg=WHITE):
    im = Image.new("RGB", (T, T), bg)
    return im, ImageDraw.Draw(im)


def t_square(offset=(0, 0)):
    im, d = tile(PURPLE)
    s = int(T * 0.56)
    x = (T - s) // 2 + offset[0]
    y = (T - s) // 2 + offset[1]
    d.rectangle([x, y, x + s, y + s], fill=CYAN)
    return im


def t_ring():
    im, d = tile(WHITE)
    m = int(T * 0.03)
    d.ellipse([m, m, T - m, T - m], fill=YELLOW)
    r = int(T * 0.24)
    d.ellipse([T / 2 - r, T / 2 - r, T / 2 + r, T / 2 + r], fill=WHITE)
    return im


def t_cyan_ring():
    im, d = tile(CYAN)
    r = int(T * 0.33)
    d.ellipse([T / 2 - r, T / 2 - r, T / 2 + r, T / 2 + r], fill=WHITE)
    return im


def t_quarter(corner="tl"):
    im, d = tile(WHITE)
    box = {"tl": ([0, 0, 2 * T, 2 * T], 180, 270),
           "tr": ([-T, 0, T, 2 * T], 270, 360)}[corner]
    d.pieslice(box[0], box[1], box[2], fill=MAGENTA)
    return im


def t_tri(points, color=PURPLE, bg=WHITE):
    im, d = tile(bg)
    d.polygon([(x * T, y * T) for x, y in points], fill=color)
    return im


def t_diag():
    im, d = tile(PURPLE)
    d.polygon([(0, 0), (0.55 * T, 0), (0, 0.55 * T)], fill=MAGENTA)
    d.polygon([(0, 0.62 * T), (0.62 * T, T), (0, T)], fill=WHITE)
    d.polygon([(T, 0.45 * T), (T, T), (0.45 * T, T)], fill=MAGENTA)
    return im


def t_tri_pm():
    im, d = tile(WHITE)
    d.polygon([(0, 0), (0, T), (T, T)], fill=PURPLE)
    d.polygon([(0.55 * T, 0.7 * T), (T, 0.62 * T), (T, T), (0.8 * T, T)], fill=MAGENTA)
    return im


def build_strip():
    L = [t_diag(), t_ring(), t_square(), t_quarter("tl"), t_tri([(0, 0), (T / T, 0), (0, 1)]),
         t_cyan_ring(), t_diag(), t_tri([(0, 0), (1, 0), (0, 1)], MAGENTA), t_ring(), t_square(), t_diag()]
    R = [t_square((30, -20)), t_tri_pm(), t_ring(), t_square((20, -10)), t_quarter("tr"),
         t_tri([(1, 0), (1, 1), (0, 1)]), t_cyan_ring(), t_tri_pm(), t_tri_pm(), t_ring(), t_square()]
    strip = Image.new("RGB", (2 * T, ROWS * T), WHITE)
    for i in range(ROWS):
        strip.paste(L[i], (0, i * T))
        strip.paste(R[i], (T, i * T))
    return strip


# --------------------------------------------------------------- sparkles
def sparkle(size, color, alpha):
    """4-point curved star as an RGBA image."""
    S = 4
    n = size * S
    im = Image.new("RGBA", (n, n), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    c = n / 2
    tips = [(c, 0), (n, c), (c, n), (0, c)]
    pts = []
    for i in range(4):
        p0, p1 = tips[i], tips[(i + 1) % 4]
        ctrl = (c + (p0[0] + p1[0] - 2 * c) * 0.06, c + (p0[1] + p1[1] - 2 * c) * 0.06)
        for k in range(24):
            t = k / 24
            x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * ctrl[0] + t ** 2 * p1[0]
            y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * ctrl[1] + t ** 2 * p1[1]
            pts.append((x, y))
    d.polygon(pts, fill=color + (alpha,))
    return im.resize((size, size), Image.LANCZOS)


def put(base, im, cx, cy):
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))


def bg_content():
    base = Image.new("RGBA", (W, H), WHITE + (255,))
    lav, yel = (118, 98, 214), (253, 203, 92)
    # bottom-left
    put(base, sparkle(300, lav, 38), 90, H - 95)
    put(base, sparkle(120, yel, 60), 20, H - 215)
    # top-right
    put(base, sparkle(230, yel, 52), W - 70, 70)
    put(base, sparkle(150, lav, 34), W - 260, 120)
    # faint bottom-right
    put(base, sparkle(170, lav, 24), W - 110, H - 80)
    return base.convert("RGB")


def bg_section(strip):
    base = Image.new("RGB", (W, H), WHITE)
    tile_px = H / ROWS
    s = strip.resize((int(round(2 * tile_px)), H), Image.LANCZOS)
    base.paste(s, (0, 0))
    return base


def bg_panel(strip):
    base = Image.new("RGB", (W, H), WHITE)
    d = ImageDraw.Draw(base)
    d.rectangle([int(W * 0.477), 0, W, H], fill=PURPLE)
    tile_px = H / ROWS
    s = strip.resize((int(round(2 * tile_px)), H), Image.LANCZOS)
    crop = s.crop((s.width - int(0.4 * 150), 0, s.width, H))
    base.paste(crop, (0, 0))
    # white framed panel
    k = 150
    sup = Image.new("L", (W * 2, H * 2), 0)
    ImageDraw.Draw(sup).rounded_rectangle([int(0.45 * k) * 2, int(0.4 * k) * 2, int(13.0 * k) * 2,
                                           int(7.1 * k) * 2], radius=int(0.18 * k) * 2, fill=255)
    mask = sup.resize((W, H), Image.LANCZOS)
    base.paste(Image.new("RGB", (W, H), WHITE), (0, 0), mask)
    return base


if __name__ == "__main__":
    strip = build_strip()
    strip.save(ASSETS / "strip.png")
    bg_content().save(ASSETS / "bg-content.png", optimize=True)
    bg_section(strip).save(ASSETS / "bg-section.png", optimize=True)
    bg_panel(strip).save(ASSETS / "bg-panel.png", optimize=True)
    print("assets written to", ASSETS)
