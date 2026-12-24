#!/usr/bin/env python3

# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Lituan, the original pixel-art star-bunny mascot.

Drawn on a 44 x 46 logical pixel grid and nearest-neighbour scaled to
176 x 184. Every frame is built from rectangles, pixel ellipses, and points;
there are no external images, fonts, or third-party runtime requirements.
The mascot is an original character: honey-apricot coat, strawberry-tipped
long ears, a mint star clip, cream belly and a pom tail.
"""

from __future__ import annotations

from PIL import Image, ImageDraw

PIXEL = 4
W, H = 176, 184
GW, GH = W // PIXEL, H // PIXEL

# A small, deliberate pixel palette: plum ink, apricot fur, strawberry ears,
# mint accents and golden sparkles.
INK = (53, 36, 60, 255)
FUR = (255, 201, 143, 255)
FUR_LIGHT = (255, 231, 193, 255)
FUR_SHADE = (229, 151, 101, 255)
BELLY = (255, 247, 224, 255)
EAR_TIP = (238, 119, 134, 255)
EAR_INNER = (255, 179, 172, 255)
EAR_SHINE = (255, 188, 185, 255)
CHEEK = (255, 132, 146, 255)
CHEEK_LIGHT = (255, 176, 176, 255)
MOUTH = (104, 48, 62, 255)
TONGUE = (255, 131, 137, 255)
WHITE = (255, 255, 255, 255)
EYE_GLINT = (121, 92, 136, 255)
MINT = (99, 214, 194, 255)
GOLD = (255, 211, 103, 255)
GOLD_LIGHT = (255, 240, 171, 255)


def ell(draw, box, fill, outline=None, width=1):
    draw.ellipse(box, fill=fill, outline=outline, width=width)


def rect(draw, box, fill, radius=0, outline=None, width=1):
    if radius:
        draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)
    else:
        draw.rectangle(box, fill=fill, outline=outline, width=width)


def pixel_star(draw, cx, cy, color, outline=None, size="small"):
    """A crisp 4-point sparkle, drawn as a handful of pixels."""
    if outline:
        for dx, dy in ((0, 0), (1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)):
            draw.point((cx + dx, cy + dy), fill=outline)
    if size == "big":
        pts = [(0, -3), (1, -1), (3, 0), (1, 1), (0, 3), (-1, 1), (-3, 0), (-1, -1)]
    else:
        pts = [(0, -2), (1, -1), (2, 0), (1, 1), (0, 2), (-1, 1), (-2, 0), (-1, -1)]
    for dx, dy in pts:
        draw.point((cx + dx, cy + dy), fill=color)


def make_ear(width, height, lean, top_y):
    """Build an upright pixel ear, then shift each row horizontally to lean."""
    ear = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    d = ImageDraw.Draw(ear)
    d.rounded_rectangle((0, 0, width - 1, height - 1), radius=width // 2, fill=FUR, outline=INK, width=1)
    # Strawberry cap recolors only interior fur pixels, keeping the ink outline.
    for y in range(5):
        for x in range(width):
            if ear.getpixel((x, y)) == FUR:
                ear.putpixel((x, y), EAR_TIP)
    ear.putpixel((3, 2), EAR_SHINE)
    # Inner ear starts below the tip.
    d.rounded_rectangle((2, 6, width - 3, height - 3), radius=2, fill=EAR_INNER)
    for y in range(height - 7, height - 3):
        for x in range(width - 4, width - 2):
            if ear.getpixel((x, y)) == FUR:
                ear.putpixel((x, y), FUR_SHADE)
    layer = Image.new("RGBA", (GW, GH), (0, 0, 0, 0))
    for y in range(height):
        target_y = top_y + y
        if not 0 <= target_y < GH:
            continue
        t = (height - 1 - y) / max(1, height - 1)
        dx = int(round(lean * t))
        layer.alpha_composite(ear.crop((0, y, width, y + 1)), (dx, target_y))
    return layer


def draw_lituan(state, frame):
    """Draw one of the 32 Lituan frames (four states, eight frames each)."""
    low = Image.new("RGBA", (GW, GH), (0, 0, 0, 0))
    d = ImageDraw.Draw(low)
    index = frame % 8

    if state == "happy":
        bob = [0, -1, -2, -3, -4, -3, -2, -1][index]
        ear_lean = [2, 3, 4, 4, 3, 2, 1, 1][index]
    elif state == "alert":
        bob = [0, -1, -1, -2, -2, -1, -1, 0][index]
        ear_lean = 0
    elif state == "thinking":
        bob = [0, 0, -1, -1, 0, 0, 0, 0][index]
        ear_lean = 0
    else:
        bob = [0, 0, -1, -1, 0, 0, 0, 0][index]
        ear_lean = 0

    # Fluffy pom tail, behind the body.
    tail_y = bob + ([0, 0, 1, 1, 0, -1, -1, 0][index] if state == "happy" else 0)
    tail_x = 0 if state == "thinking" else [0, 1, 1, 0, 0, 1, 1, 0][index]
    ell(d, (32 + tail_x, 28 + tail_y, 40 + tail_x, 37 + tail_y), BELLY, INK, 1)
    ell(d, (34 + tail_x, 25 + tail_y, 40 + tail_x, 31 + tail_y), BELLY, INK, 1)
    rect(d, (34 + tail_x, 29 + tail_y, 38 + tail_x, 33 + tail_y), BELLY)
    d.point((37 + tail_x, 31 + tail_y), EAR_TIP)
    d.point((38 + tail_x, 32 + tail_y), EAR_TIP)
    d.point((36 + tail_x, 32 + tail_y), CHEEK_LIGHT)

    # Feet stay near the ground while breathing.
    foot_shift = 0 if state in ("idle", "thinking") else bob
    rect(d, (11, 37 + foot_shift, 20, 42 + foot_shift), FUR_LIGHT, 2, INK, 1)
    rect(d, (24, 37 + foot_shift, 33, 42 + foot_shift), FUR_LIGHT, 2, INK, 1)
    d.point((15, 40 + foot_shift), EAR_INNER)
    d.point((29, 40 + foot_shift), EAR_INNER)

    # Raised paws for the happy bounce; alert paws a little out.
    if state == "happy":
        arm_lift = [0, 0, 1, 1, 0, 0, 0, 0][index]
        ell(d, (3, 24 + bob - arm_lift, 9, 31 + bob - arm_lift), FUR, INK, 1)
        ell(d, (35, 24 + bob - arm_lift, 41, 31 + bob - arm_lift), FUR, INK, 1)
        d.point((5, 27 + bob - arm_lift), EAR_INNER)
        d.point((39, 27 + bob - arm_lift), EAR_INNER)
    elif state == "alert":
        ell(d, (4, 26 + bob, 10, 32 + bob), FUR, INK, 1)
        ell(d, (34, 26 + bob, 40, 32 + bob), FUR, INK, 1)
    else:
        ell(d, (4, 28 + bob, 10, 34 + bob), FUR, INK, 1)
        ell(d, (34, 28 + bob, 40, 34 + bob), FUR, INK, 1)

    # Long expressive ears, behind the body. Thinking tilts one ear.
    if state == "happy":
        left = make_ear(10, 23, -3 - ear_lean, 5 + bob)
        right = make_ear(10, 23, 3 + ear_lean, 5 + bob)
    elif state == "alert":
        left = make_ear(10, 25, -1, 3 + bob)
        right = make_ear(10, 25, 1, 3 + bob)
    elif state == "thinking":
        left = make_ear(10, 24, -3, 4 + bob)
        right = make_ear(10, 21, 5, 7 + bob)
    else:
        left = make_ear(10, 23, [-2, -2, -3, -2, -2, -1, -2, -2][index], 4 + bob)
        right = make_ear(10, 23, [2, 2, 2, 3, 2, 2, 2, 1][index], 4 + bob)
    low.alpha_composite(left, (11, 0))
    low.alpha_composite(right, (23, 0))

    # Honey-apricot fur body with cream belly and soft pixel shading.
    top = 17 + bob
    ell(d, (8, top, 36, 41 + bob), FUR, INK, 1)
    d.point((7, 27 + bob), FUR)
    d.point((37, 27 + bob), FUR)
    ell(d, (25, 31 + bob, 35, 40 + bob), FUR_SHADE)
    ell(d, (11, 19 + bob, 25, 29 + bob), FUR_LIGHT)
    ell(d, (14, 28 + bob, 30, 40 + bob), BELLY)
    d.point((17, 31 + bob), WHITE)
    d.point((18, 31 + bob), WHITE)
    d.ellipse((8, top, 36, 41 + bob), outline=INK, width=1)

    # Mint star clip at the left ear base + forehead shine.
    pixel_star(d, 13, 21 + bob, MINT, INK)
    d.point((13, 21 + bob), GOLD_LIGHT)
    d.point((21, 22 + bob), WHITE)
    d.point((22, 22 + bob), FUR_LIGHT)

    # Eyes and mouth by mood.
    ey = 25 + bob
    if state == "happy":
        for x0 in (15, 26):
            d.point((x0, ey + 1), INK)
            d.point((x0 + 1, ey), INK)
            d.point((x0 + 2, ey), INK)
            d.point((x0 + 3, ey + 1), INK)
        rect(d, (20, ey + 4, 25, ey + 7), MOUTH, 1, INK, 1)
        rect(d, (22, ey + 6, 24, ey + 7), TONGUE, 0)
    elif state == "alert":
        for x0 in (14, 26):
            ell(d, (x0, ey - 1, x0 + 4, ey + 4), INK)
            d.point((x0 + 1, ey), WHITE)
            d.point((x0 + 2, ey), WHITE)
            d.point((x0 + 1, ey + 1), WHITE)
            d.point((x0 + 3, ey + 3), EYE_GLINT)
        rect(d, (21, ey + 4, 24, ey + 7), MOUTH, 1, INK, 1)
        d.point((22, ey + 6), TONGUE)
    elif state == "thinking":
        for x0 in (15, 27):
            rect(d, (x0, ey - 2, x0 + 2, ey + 1), INK, 1)
            d.point((x0 + 1, ey - 2), WHITE)
        d.point((21, ey + 5), INK)
        d.point((22, ey + 5), INK)
        d.point((23, ey + 5), INK)
    else:
        if index in (5, 6):
            for x0 in (15, 27):
                d.line((x0, ey + 1, x0 + 2, ey + 1), fill=INK)
                d.point((x0 - 1, ey), INK)
                d.point((x0 + 3, ey), INK)
        else:
            for x0 in (15, 27):
                rect(d, (x0, ey, x0 + 2, ey + 3), INK, 1)
                d.point((x0, ey), WHITE)
                d.point((x0 + 1, ey), WHITE)
                d.point((x0 + 2, ey + 3), EYE_GLINT)
        d.point((20, ey + 5), INK)
        d.point((21, ey + 6), INK)
        d.point((22, ey + 5), INK)
        d.point((23, ey + 6), INK)
        d.point((24, ey + 5), INK)

    # Soft diagonal pixel blush.
    for bx in (10, 31):
        col = CHEEK_LIGHT if state == "thinking" else CHEEK
        d.point((bx, ey + 3), col)
        d.point((bx + 1, ey + 3), col)
        d.point((bx + 2, ey + 4), col)
        d.point((bx + 3, ey + 4), col)
        if state in ("alert", "happy"):
            d.point((bx - 1, ey + 4), CHEEK_LIGHT)

    # Mood accents: idea sparks, an ! pop, or bouncing star confetti.
    if state == "thinking":
        for i, (sx, sy, col) in enumerate(((33, 12, GOLD), (37, 9, MINT), (39, 15, GOLD_LIGHT), (35, 6, MINT))):
            if (index + i) % 4 in (0, 1):
                pixel_star(d, sx, sy + (0 if (index + i) % 2 == 0 else 1), col)
        d.point((30, 8 + (index % 3)), GOLD)
        d.point((40, 19 - (index % 3)), MINT)
    elif state == "alert":
        d.rectangle((38, 5, 39, 10), fill=INK)
        d.rectangle((38, 6, 39, 8), fill=GOLD)
        d.point((38, 12), INK)
        d.point((39, 12), INK)
        pixel_star(d, 35, 7 + (index % 2), GOLD_LIGHT, INK)
        if index % 2 == 0:
            pixel_star(d, 7, 19, MINT, INK)
        else:
            pixel_star(d, 35, 18, MINT, INK)
    elif state == "happy":
        positions = ((7, 14, GOLD), (35, 12, MINT), (38, 21, GOLD_LIGHT), (5, 24, GOLD), (17, 6, MINT), (28, 5, GOLD))
        for i, (sx, sy, col) in enumerate(positions):
            phase = (index + i * 2) % 8
            lift = [0, -1, -2, -2, -1, 0, 1, 1][phase]
            if (index + i) % 5 != 0:
                pixel_star(d, sx, sy + lift, col, INK if i < 2 else None)
        d.point((11, 23 + bob), TONGUE)
        d.point((33, 24 + bob), TONGUE)

    return low.resize((W, H), Image.Resampling.NEAREST)


def save_lituan_icon(frame, destination):
    """Keep pixels crisp: shrink 4x frames to an exact 3x pixel grid."""
    image = frame.copy()
    alpha = image.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    image.putalpha(alpha)
    image = image.resize((GW * 3, GH * 3), Image.Resampling.NEAREST)
    image.save(destination, optimize=True)


def save_lituan_preview(frames, destination):
    """Four-state showcase card with pixel confetti and translucent shadows."""
    canvas = Image.new("RGBA", (760, 260), (250, 238, 218, 255))
    d = ImageDraw.Draw(canvas)
    d.rounded_rectangle((8, 8, 752, 252), radius=28, fill=(255, 250, 240, 255), outline=(231, 197, 178, 255), width=2)
    for x, y in ((32, 28), (40, 28), (32, 36), (48, 28), (32, 44)):
        d.rectangle((x, y, x + 3, y + 3), fill=(255, 226, 190, 255))
    positions = ((38, 42), (218, 36), (398, 40), (578, 28))
    for (x, y), frame in zip(positions, frames):
        shadow = Image.new("RGBA", (120, 16), (0, 0, 0, 0))
        ImageDraw.Draw(shadow).ellipse((8, 4, 111, 11), fill=(83, 52, 76, 34))
        canvas.alpha_composite(shadow, (x + 28, y + 156))
        canvas.alpha_composite(frame, (x, y))
    canvas.convert("RGB").save(destination, optimize=True)


__all__ = ["draw_lituan", "save_lituan_icon", "save_lituan_preview", "W", "H"]
