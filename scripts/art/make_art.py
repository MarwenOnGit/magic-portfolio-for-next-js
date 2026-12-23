"""Draws the site's pixel art into public/images/slides/.

You only need this to change the art itself (another name on the front page,
different blood, a different box). New posts never need it: their slides are put
together by the site from the pieces drawn here.

    pip install numpy scipy pillow
    python3 scripts/art/make_art.py

Everything is drawn at 1 art pixel and shown at 3 CSS pixels.
name.png is the word on the front page, white on black. To change it, replace
that file with any word set in a heavy font, then adjust the drips in main().
"""

from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).parent
OUT = HERE.parent.parent / "public" / "images" / "slides"


def rgb(h):
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


# Each palette runs from shadow to highlight.
BLOOD = [rgb(c) for c in ("4a040b", "7a0914", "a30e1a", "c4121f", "df2a30", "ff7f72")]
WOOD = [rgb(c) for c in ("1c0a07", "34150c", "4d2113", "68301a", "834224", "a35a31", "c57d48")]
LINING = [rgb(c) for c in ("0a1514", "0f1f1d", "152a27", "1d3733")]
GLASS = [rgb(c) for c in ("4f7873", "8fb3ad", "b4d0ca", "cfe3de", "e4f1ed", "ffffff")]
BRASS = [rgb(c) for c in ("4a3110", "7d5718", "b98a2c", "e6be55", "fff1ae")]
FROST, FROST_EDGE = rgb("f4f1e9"), rgb("cfc9ba")
NIGHT = rgb("170709")
DITHER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16

FINE = 6  # blood is shaped at 6x and then shrunk, which keeps its edges liquid

# The box. SlideBox.module.scss uses the same numbers, times 3.
BOX_W, SLOTS, SLOT_W, FIRST_SLOT = 440, 12, 34, 16
SLIDE_W, SLIDE_H, SLIDE_SHOWN = 30, 66, 54
LID, LID_GAP, WALL_H = 7, 9, 36
WALL_Y = LID + LID_GAP + SLIDE_SHOWN

# Drops, from drop size 1 (easy) to 5 (insane). See difficulties in theme.config.ts.
SMALL_RADII = (3.6, 5.4, 6.2, 7.8, 10.2)
SHAPES = 4  # different outlines per size, so neighbours don't look copied
BIG_W, BIG_H, BIG_GLASS_H = 140, 134, 100


# ---- helpers ------------------------------------------------------------------


def canvas(w, h):
    return np.zeros((h, w, 4), np.uint8)


def rect(img, x, y, w, h, colour):
    img[y : y + h, x : x + w] = tuple(colour) + (255,)


def paste(dst, src, x, y):
    """Pastes src at x, y; parts that fall outside dst are dropped."""
    top, left = max(0, -y), max(0, -x)
    bottom, right = min(src.shape[0], dst.shape[0] - y), min(src.shape[1], dst.shape[1] - x)
    part = src[top:bottom, left:right]
    area = dst[y + top : y + bottom, x + left : x + right]
    solid = part[..., 3] > 0
    area[solid] = part[solid]


def shade(mask, softness=5.0):
    """Turns a blood shape into lit pixels, with the light coming from the top left."""
    p = np.pad(mask, 3)
    depth = nd.distance_transform_edt(p)
    height = nd.gaussian_filter(np.sqrt(np.clip(depth / softness, 0, 1)), 0.8)
    gy, gx = np.gradient(height)
    light = (gx * 0.62 + gy * 0.78) * 1.9
    tone = np.full(p.shape, 3)
    tone[light > 0.16], tone[light < -0.10], tone[light < -0.30] = 4, 2, 1
    edge = p & ~nd.binary_erosion(p)
    tone[edge & (light < -0.05)], tone[edge & (light < -0.42)] = 1, 0
    shine, _ = nd.label((light > 0.30) & (depth > 1.2) & (depth < 2.9))
    for i, box in enumerate(nd.find_objects(shine), 1):
        spot = shine[box] == i
        if spot.sum() >= 3:
            tone[box][spot] = 5
    out = np.zeros(p.shape + (4,), np.uint8)
    for i, colour in enumerate(BLOOD):
        out[(tone == i) & p] = colour + (255,)
    return out[3:-3, 3:-3]


def liquid(fine, blur):
    """Lets shapes run into each other like a liquid, then shrinks to art pixels."""
    blob = nd.gaussian_filter(fine.astype(float), blur) > 0.5
    h, w = blob.shape[0] // FINE, blob.shape[1] // FINE
    return blob[: h * FINE, : w * FINE].reshape(h, FINE, w, FINE).mean((1, 3)) > 0.5


def drip(fine, x, y0, y1, r_top, r_end):
    """A drip: thick at the root, uneven on the way down, with a heavy round end."""
    yy, xx = np.ogrid[: fine.shape[0], : fine.shape[1]]
    t = np.clip((yy - y0) / max(1, y1 - y0), 0, 1)
    wobble = 1 + 0.13 * np.sin(yy / (FINE * 6.5) + x) + 0.08 * np.sin(yy / (FINE * 2.7) + 2 * x)
    r = r_top * (1.2 - 0.5 * t**0.6) * wobble
    fine |= (np.abs(xx - x) <= r) & (yy >= y0) & (yy <= y1)
    fine |= (xx - x) ** 2 + ((yy - y1) * 0.8) ** 2 <= r_end**2


# ---- slides -------------------------------------------------------------------


def drop_shape(radius, seed, rough=0.16):
    rng = np.random.default_rng(seed)
    n = int(radius * 2 + 10) * FINE
    yy, xx = np.mgrid[:n, :n]
    x, y = (xx - n / 2) / FINE / 1.04, (yy - n / 2) / FINE / 0.98
    angle = np.arctan2(y, x)
    edge = np.ones_like(angle)
    for f in range(2, 7):
        edge += rough / f**0.6 * rng.uniform(-1, 1) * np.cos(f * angle + rng.uniform(0, 6.3))
    return liquid(np.hypot(x, y) <= radius * edge, FINE * 0.6)


def slide(radius, seed):
    """One upright slide: frosted end for the badge, glass with a drop of blood."""
    img = canvas(SLIDE_W, SLIDE_H)
    rect(img, 0, 0, SLIDE_W, SLIDE_H, GLASS[3])
    yy, xx = np.mgrid[:SLIDE_H, :SLIDE_W]
    d = (xx + yy * 0.9 + seed * 7) % 46
    img[(d < 9) | ((d > 12) & (d < 14))] = GLASS[4] + (255,)
    rect(img, 0, 0, SLIDE_W, 32, FROST)
    rect(img, 0, 32, SLIDE_W, 1, FROST_EDGE)
    img[0, :] = img[:, 0] = img[33:, 1] = GLASS[5] + (255,)
    img[:, -1] = GLASS[1] + (255,)
    img[33:, -1] = GLASS[0] + (255,)
    img[0, 0] = img[0, -1] = 0
    blood = shade(drop_shape(radius, seed + 3), 3.4)
    paste(img, blood, 15 - blood.shape[1] // 2, 44 - blood.shape[0] // 2)
    rng = np.random.default_rng(seed + 50)
    for _ in range(int(2 + radius / 2)):  # a few flecks thrown off the drop
        angle, q = rng.uniform(0, 6.3), radius * rng.uniform(1.25, 1.6) + 1
        x, y = int(15 + np.cos(angle) * q), int(44 + np.sin(angle) * q * 0.8)
        if 2 < x < SLIDE_W - 3 and 34 < y < SLIDE_SHOWN + 4:
            img[y, x] = BLOOD[2] + (255,)
    return img


def slides():
    """Sprite: one row per drop size, one column per shape."""
    rows = [
        np.hstack([slide(r, size * SHAPES + shape) for shape in range(SHAPES)])
        for size, r in enumerate(SMALL_RADII)
    ]
    return np.vstack(rows)


def big_drop(radius, drips, flecks, seed):
    """The pool on a post's header. Drips past BIG_GLASS_H hang off the slide."""
    cx, cy = BIG_W // 2, 47
    fine = np.zeros((BIG_H * FINE, BIG_W * FINE), bool)
    yy, xx = np.mgrid[: fine.shape[0], : fine.shape[1]]
    x, y = xx / FINE - cx, yy / FINE - cy
    a = np.arctan2(y, x) + seed * 1.3
    edge = 1 + 0.07 * np.cos(2 * a + 0.6) + 0.05 * np.cos(3 * a + 2) + 0.045 * np.cos(5 * a + 1)
    fine |= np.hypot(x, y) <= radius * (edge + 0.02 * np.cos(9 * a))
    for dx, end, r in drips:
        drip(fine, (cx + dx) * FINE, (cy + radius * 0.4) * FINE, end * FINE, r * FINE, r * 1.45 * FINE)
    img = canvas(BIG_W, BIG_H)
    rng = np.random.default_rng(seed + 9)
    for _ in range(flecks):
        angle, q = rng.uniform(0, 6.3), radius * 1.15 + abs(rng.normal(0, 9))
        px, py = int(cx + np.cos(angle) * q), int(cy + np.sin(angle) * q)
        size = int(rng.choice([1, 1, 2, 3]))
        if 1 < px < BIG_W - 5 and 4 < py < BIG_GLASS_H - 7:
            rect(img, px, py, size, size, BLOOD[3] if size > 1 else BLOOD[2])
    paste(img, shade(liquid(fine, FINE * 1.3), 7), 0, 0)
    return img


def big_drops():
    """Sprite: one column per drop size."""
    return np.hstack(
        [
            big_drop(13, [(3, 76, 1.5)], 7, 1),
            big_drop(19, [(-7, 82, 1.7), (6, 108, 2.1)], 12, 2),
            big_drop(25, [(-10, 88, 1.8), (2, 112, 2.4)], 16, 3),
            big_drop(33, [(-18, 93, 1.9), (-7, 120, 2.9), (11, 103, 2.2)], 26, 0),
            big_drop(40, [(-25, 104, 2.2), (-12, 128, 3.1), (4, 97, 2.0), (18, 116, 2.6)], 40, 5),
        ]
    )


def glass_tile():
    """Glass for the big slide; repeats sideways, so the slide can be any width."""
    w, h = 150, 240
    img = canvas(w, h)
    rect(img, 0, 0, w, h, GLASS[3])
    yy, xx = np.mgrid[:h, :w]
    d = (xx + yy * 0.9 + 30) % w
    img[(d < 34) | ((d > 42) & (d < 50))] = GLASS[4] + (255,)
    return img


# ---- box ----------------------------------------------------------------------


def wood(w, h, seed, dark=2, light=5):
    rng = np.random.default_rng(seed)
    fine, broad = (rng.standard_normal((h + 8, w + 80)) for _ in range(2))
    grain = nd.gaussian_filter(fine, (0.7, 16)) + 1.1 * nd.gaussian_filter(broad, (1.8, 40))
    grain = grain[4:-4, 40:-40]
    grain = (grain - grain.min()) / (np.ptp(grain) + 1e-9)
    yy, xx = np.mgrid[:h, :w]
    tone = dark + grain * (light - dark + 0.6) + (DITHER[yy % 4, xx % 4] - 0.5) * 0.35
    img = canvas(w, h)
    img[..., :3] = np.array(WOOD, np.uint8)[np.clip(tone.astype(int), dark, light)]
    img[..., 3] = 255
    return img


def box_back():
    img = canvas(BOX_W, WALL_Y + WALL_H)
    x, w = 6, BOX_W - 12
    paste(img, wood(w, LID, 3, 3, 5), x, 0)
    for side in (x, x + w - LID):
        post = np.transpose(wood(WALL_Y + 4 - LID, LID, 5 + side, 2, 4), (1, 0, 2))
        paste(img, post, side, LID)
    rect(img, x, 0, w, 1, WOOD[6])
    rect(img, x, 0, 1, WALL_Y, WOOD[5])
    rect(img, x + w - 1, 0, 1, WALL_Y, WOOD[1])
    for i in range(LID):  # mitred corners
        img[i, x + i] = img[i, x + w - 1 - i] = WOOD[1] + (255,)

    ix, iw, ih = x + LID, w - 2 * LID, WALL_Y + 4 - LID
    yy, xx = np.mgrid[:ih, :iw]
    depth = np.minimum(yy / 16, 1) * np.minimum(np.minimum(xx, iw - 1 - xx) / 12, 1)
    tone = np.clip(np.round(depth * 2.1 + (DITHER[yy % 4, xx % 4] - 0.5) * 0.9), 0, 2).astype(int)
    lining = canvas(iw, ih)
    lining[..., :3] = np.array(LINING, np.uint8)[tone]
    lining[..., 3] = 255
    paste(img, lining, ix, LID)
    rect(img, ix, LID, iw, 1, WOOD[0])
    rect(img, ix, LID, 1, ih, WOOD[0])
    rect(img, ix + iw - 1, LID, 1, ih, WOOD[3])

    for i in range(SLOTS + 1):  # the comb that keeps the slides apart
        cx = FIRST_SLOT + SLOT_W * i - 1
        rect(img, cx, WALL_Y - 13, 2, 17, WOOD[3])
        rect(img, cx, WALL_Y - 13, 1, 17, WOOD[5])
        rect(img, cx, WALL_Y - 14, 2, 1, WOOD[6])

    c = BOX_W // 2  # brass latch
    rect(img, c - 9, 1, 18, 6, BRASS[2])
    rect(img, c - 9, 1, 18, 1, BRASS[4])
    rect(img, c - 9, 6, 18, 1, BRASS[1])
    rect(img, c - 3, 6, 6, 4, BRASS[2])
    rect(img, c - 3, 9, 6, 1, BRASS[1])
    rect(img, c - 1, 3, 2, 2, BRASS[0])

    for x in (67, 206):  # where the two long drips of the name land on the lid
        fine = np.zeros((26 * FINE, 30 * FINE), bool)
        yy, xx = np.ogrid[: 26 * FINE, : 30 * FINE]
        fine |= ((xx - 15 * FINE) / (8.5 * FINE)) ** 2 + ((yy - 3 * FINE) / (3.4 * FINE)) ** 2 <= 1
        for dx, end, r in ((-5, 8, 1.3), (1, 17, 1.7), (6, 5, 1.2)):
            drip(fine, (15 + dx) * FINE, 3 * FINE, end * FINE, r * FINE, r * 1.5 * FINE)
        paste(img, shade(liquid(fine, FINE), 3.2), x - 15, -2)
    return img


def box_front():
    img = canvas(BOX_W, WALL_H + 6)
    paste(img, wood(BOX_W, WALL_H, 11), 0, 0)
    paste(img, wood(BOX_W, 3, 12, 4, 6), 0, 0)
    rect(img, 0, 3, BOX_W, 1, WOOD[1])
    rect(img, 0, 0, 1, WALL_H, WOOD[5])
    rect(img, BOX_W - 1, 0, 1, WALL_H, WOOD[0])
    rect(img, 0, WALL_H - 2, BOX_W, 1, WOOD[1])
    rect(img, 0, WALL_H - 1, BOX_W, 1, WOOD[0])
    for i in range(SLOTS):
        x, y, w, h = FIRST_SLOT + SLOT_W * i + 1, 6, 32, 26
        rect(img, x, 0, w, 1, WOOD[1])  # where the slide goes in
        rect(img, x, y, w, h, BRASS[2])  # label holder
        rect(img, x, y, w, 1, BRASS[4])
        rect(img, x, y, 1, h, BRASS[3])
        rect(img, x, y + h - 1, w, 1, BRASS[1])
        rect(img, x + w - 1, y, 1, h, BRASS[1])
        rect(img, x + 1, y + 1, w - 2, h - 2, rgb("1a0c08"))
    yy, xx = np.mgrid[:6, :BOX_W]
    fade = np.clip((1 - yy / 6) * np.minimum(np.minimum(xx, BOX_W - 1 - xx) / 10, 1), 0, 1)
    img[WALL_H:][fade > DITHER[yy % 4, xx % 4] + 0.02] = WOOD[0] + (90,)
    return img


# ---- the name, the falling drop, the footer pool, the share card ---------------


def name(width, text_width, drips, tail, x0, blur, softness):
    src = Image.open(HERE / "name.png").convert("L")
    src = src.crop(src.point(lambda v: 255 if v > 90 else 0).getbbox())
    size = (text_width * FINE, round(src.height * text_width * FINE / src.width))
    word = np.asarray(src.resize(size, Image.LANCZOS)) > 128
    fine = np.zeros((word.shape[0] + tail * FINE, width * FINE), bool)
    fine[: word.shape[0], x0 * FINE : x0 * FINE + word.shape[1]] = word
    for x, length, r in drips:
        c = int(x * FINE)
        ink = np.nonzero(fine[: word.shape[0], c - 2 : c + 3].any(1))[0]
        if not len(ink):
            raise SystemExit(f"name.png has no letter above x={x}: move that drip")
        drip(fine, c, ink.max() - 2 * FINE, ink.max() + length * FINE, r * FINE, r * 1.45 * FINE)
    return shade(liquid(fine, FINE * blur), softness)


def falling_drop():
    yy, xx = np.mgrid[: 13 * FINE, : 9 * FINE]
    fine = (xx - 27) ** 2 + (yy - 52) ** 2 <= 20**2
    fine |= (np.abs(xx - 27) <= (yy - 6) * 0.42) & (yy > 6) & (yy < 52)
    return shade(liquid(fine, 5), 3)


def pool(w=160, h=14):
    x = 2 * np.pi * np.arange(w) / w
    top = 5 + 2.2 * np.sin(x * 3 + 1) + 1.6 * np.sin(x * 7 + 2) + 1.1 * np.sin(x * 13)
    blood = np.mgrid[:h, :w][0] >= top[None]
    img = canvas(w, h)
    img[blood] = BLOOD[3] + (255,)
    edge = blood & ~np.roll(blood, 1, 0)
    img[edge] = BLOOD[4] + (255,)
    img[np.roll(edge, 2, 0) & blood & ((np.arange(w) // 5) % 7 < 3)[None]] = BLOOD[5] + (255,)
    return img


def disc(size):
    """The badge of a post without a picture; the page writes a letter on it."""
    yy, xx = np.mgrid[:size, :size]
    middle = (size - 1) / 2
    r = np.hypot(xx - middle, yy - middle) / (size / 2)
    img = canvas(size, size)
    img[r <= 1] = GLASS[1] + (255,)
    img[(r <= 1) & (xx + yy < size * 0.55)] = GLASS[3] + (255,)
    img[(r <= 1) & (xx + yy > size * 1.45)] = GLASS[0] + (255,)
    img[r <= 0.84] = LINING[0] + (255,)
    img[r <= 0.76] = LINING[2] + (255,)
    return img


def share_card():
    """Background of the link previews: a slide on a dark table, without its blood."""
    w, h, x, y, sw, sh = 400, 210, 16, 22, 368, 112
    img = canvas(w, h)
    rect(img, 0, 0, w, h, NIGHT)
    glass = glass_tile()
    paste(img, np.hstack([glass] * 3)[:sh, :sw], x, y)
    rect(img, x, y, 104, sh, FROST)
    rect(img, x + 104, y, 1, sh, FROST_EDGE)
    rect(img, x, y, sw, 2, GLASS[5])
    rect(img, x, y, 2, sh, GLASS[5])
    rect(img, x + sw - 2, y, 2, sh, GLASS[1])
    rect(img, x, y + sh - 3, sw, 3, GLASS[1])
    rect(img, x, y + sh - 1, sw, 1, GLASS[0])
    return img


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    # drips: (x, length, thickness). The ones at 67 and 206 reach the box.
    big = [(24, 5, 1.7), (45, 10, 1.5), (67, 39, 2.1), (86, 5, 1.4), (100, 9, 1.7), (113, 4, 1.3)]
    big += [(135, 17, 1.8), (166, 13, 1.7), (188, 6, 1.5), (206, 39, 2.1), (237, 13, 2)]
    big += [(254, 7, 1.4), (279, 21, 1.8)]
    small = [(9, 4, 1.3), (30, 9, 1.2), (47, 3, 1.2), (63, 13, 1.5), (80, 5, 1.2)]
    small += [(92, 9, 1.2), (107, 4, 1.3)]
    art = {
        "name": name(BOX_W, 270, big, 50, 16, 0.95, 4.2)[:84],
        "name-small": name(114, 112, small, 17, 1, 0.75, 2.6),
        "slides": slides(),
        "box-back": box_back(),
        "box-front": box_front(),
        "glass": glass_tile(),
        "blood": big_drops(),
        "drop": falling_drop(),
        "pool": pool(),
        "disc-28": disc(28),
        "disc-84": disc(84),
        "share-card": share_card(),
    }
    for key, img in art.items():
        Image.fromarray(img).save(OUT / f"{key}.png", optimize=True)
        print(f"{key}.png", f"{img.shape[1]}x{img.shape[0]}")


if __name__ == "__main__":
    main()
