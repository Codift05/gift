"""Turn the raw white-background art in assets-source/ into game-ready PNGs.

    python3 scripts/process_assets.py

- White background is removed by flood-filling from the image border only,
  so white areas inside a sprite (penguin belly, milk carton) stay opaque.
- Frames are found by projecting the alpha mask onto the x/y axes, then
  repacked into a sheet with one uniform frame size, feet aligned to the
  bottom-center of each frame.
- Prints the frame sizes; copy them into src/data/assets.ts if they change.
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-source"
OUT = ROOT / "public" / "assets"
OUT.mkdir(parents=True, exist_ok=True)


def remove_white(img: Image.Image, tol: int = 34) -> Image.Image:
    rgb = np.asarray(img.convert("RGB")).astype(np.int16)
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    whiteish = (mn > 255 - tol) & ((mx - mn) < 30)
    labels, _ = ndimage.label(whiteish)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border != 0]
    bg = np.isin(labels, border)
    # soften the halo: pixels next to the background that are still light get partial alpha
    near = ndimage.binary_dilation(bg, iterations=2) & ~bg
    alpha = np.where(bg, 0, 255).astype(np.uint8)
    light = mn > 200
    alpha[near & light] = 90
    rgba = np.dstack([rgb.astype(np.uint8), alpha])
    return Image.fromarray(rgba, "RGBA")


def runs(profile: np.ndarray, min_len: int, merge_gap: int):
    on = profile > 0
    out = []
    start = None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        if not v and start is not None:
            out.append([start, i])
            start = None
    if start is not None:
        out.append([start, len(on)])
    merged = []
    for r in out:
        if merged and r[0] - merged[-1][1] <= merge_gap:
            merged[-1][1] = r[1]
        else:
            merged.append(r)
    return [r for r in merged if r[1] - r[0] >= min_len]


def mask_of(img: Image.Image) -> np.ndarray:
    a = np.asarray(img)[:, :, 3]
    m = a > 128
    # drop specks (jpeg noise, small sparkles are kept if big enough)
    labels, n = ndimage.label(m)
    if n:
        sizes = ndimage.sum(m, labels, range(1, n + 1))
        keep = np.isin(labels, np.where(sizes >= 60)[0] + 1)
        m = m & keep
    return m


def largest_only(m: np.ndarray) -> np.ndarray:
    labels, n = ndimage.label(m)
    if n <= 1:
        return m
    sizes = ndimage.sum(m, labels, range(1, n + 1))
    keep = sizes >= sizes.max() * 0.02  # drop exhaust puffs / loose specks
    return np.isin(labels, np.where(keep)[0] + 1)


def grid_boxes(img, rows_expected, cols_expected, main_only=False):
    m = mask_of(img)
    rows = runs(m.sum(axis=1), 40, 25)
    if len(rows) != rows_expected:
        sys.exit(f"expected {rows_expected} rows, found {len(rows)}: {rows}")
    boxes = []
    for (y0, y1) in rows:
        cols = runs(m[y0:y1].sum(axis=0), 40, 30)
        if len(cols) != cols_expected:
            sys.exit(f"expected {cols_expected} cols, found {len(cols)}: {cols}")
        row = []
        for (x0, x1) in cols:
            sub = m[y0:y1, x0:x1]
            if main_only:
                sub = largest_only(sub)
            ys = np.where(sub.any(axis=1))[0]
            xs = np.where(sub.any(axis=0))[0]
            row.append((x0 + xs[0], y0 + ys[0], x0 + xs[-1] + 1, y0 + ys[-1] + 1))
        boxes.append(row)
    return boxes


def pack(img, boxes, scale, pad=2, align="bottom"):
    flat = [b for row in boxes for b in row]
    fw = max(b[2] - b[0] for b in flat)
    fh = max(b[3] - b[1] for b in flat)
    tw = int(round((fw + pad * 2) * scale))
    th = int(round((fh + pad * 2) * scale))
    nrows = len(boxes)
    ncols = max(len(r) for r in boxes)
    sheet = Image.new("RGBA", (tw * ncols, th * nrows), (0, 0, 0, 0))
    for r, row in enumerate(boxes):
        for c, (x0, y0, x1, y1) in enumerate(row):
            crop = img.crop((x0, y0, x1, y1))
            w = max(1, int(round(crop.width * scale)))
            h = max(1, int(round(crop.height * scale)))
            crop = crop.resize((w, h), Image.LANCZOS)
            ox = c * tw + (tw - w) // 2
            oy = r * th + (th - h - int(pad * scale)) if align == "bottom" else r * th + (th - h) // 2
            sheet.alpha_composite(crop, (ox, oy))
    return sheet, tw, th


report = {}

# Characters: 4x4 (rows: down, up, left, right)
for name in ("player-boy", "player-girl"):
    img = remove_white(Image.open(SRC / f"{name}.jpg"))
    boxes = grid_boxes(img, 4, 4)
    sheet, fw, fh = pack(img, boxes, scale=1 / 3)
    sheet.save(OUT / f"{name}.png", optimize=True)
    report[name] = {"frameW": fw, "frameH": fh, "cols": 4, "rows": 4}

# Scooter: 1 row x 3 frames
img = remove_white(Image.open(SRC / "scooter-cuddle.jpg"))
boxes = grid_boxes(img, 1, 3, main_only=True)
sheet, fw, fh = pack(img, boxes, scale=1 / 3)
sheet.save(OUT / "scooter-cuddle.png", optimize=True)
report["scooter-cuddle"] = {"frameW": fw, "frameH": fh, "cols": 3, "rows": 1}

# Items: two rows (3 + 4) -> repacked as one row of 7 square cells
img = remove_white(Image.open(SRC / "items-sheet.jpg"))
m = mask_of(img)
rows = runs(m.sum(axis=1), 40, 25)
if len(rows) != 2:
    sys.exit(f"items: expected 2 rows, found {rows}")
items = []
for (y0, y1) in rows:
    for (x0, x1) in runs(m[y0:y1].sum(axis=0), 40, 60):
        sub = m[y0:y1, x0:x1]
        ys = np.where(sub.any(axis=1))[0]
        items.append((x0, y0 + ys[0], x1, y0 + ys[-1] + 1))
if len(items) != 7:
    sys.exit(f"items: expected 7, found {len(items)}: {items}")
cell = 128
sheet = Image.new("RGBA", (cell * 7, cell), (0, 0, 0, 0))
biggest = max(max(b[2] - b[0], b[3] - b[1]) for b in items)
s = (cell - 8) / biggest
for i, (x0, y0, x1, y1) in enumerate(items):
    crop = img.crop((x0, y0, x1, y1))
    w, h = crop.size
    k = min(s * 1.25, (cell - 8) / max(w, h))  # small items get a little bigger
    crop = crop.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
    sheet.alpha_composite(crop, (i * cell + (cell - crop.width) // 2, (cell - crop.height) // 2))
sheet.save(OUT / "items-sheet.png", optimize=True)
report["items-sheet"] = {"frameW": cell, "frameH": cell, "cols": 7, "rows": 1}

# Backgrounds
bg = Image.open(SRC / "bg-malalayang-beach-walk.jpg").convert("RGB")
bg.save(OUT / "bg-malalayang-beach-walk.jpg", quality=88, optimize=True)
report["bg-malalayang-beach-walk"] = {"width": bg.width, "height": bg.height}
sunset_src = SRC / "bg-malalayang-sunset.jpg"
if sunset_src.exists():
    s_img = Image.open(sunset_src).convert("RGB")
else:
    # No separate sunset map was supplied: use the sky + sea + island band of the beach walk
    s_img = bg.crop((0, 0, bg.width, int(bg.height * 0.30)))
s_img.save(OUT / "bg-malalayang-sunset.jpg", quality=88, optimize=True)
report["bg-malalayang-sunset"] = {"width": s_img.width, "height": s_img.height}

print(json.dumps(report, indent=2))
