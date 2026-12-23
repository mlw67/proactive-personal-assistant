#!/usr/bin/env python3

# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Generate the original Little Sprout mascot frames.

The shipped runtime needs only Python's standard library and Tk. This
development script uses Pillow to draw the committed PNG frames; end users do
not need Pillow or any third-party asset.
"""

from __future__ import annotations

import math
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "mascot" / "assets"
DOCS = ROOT / "docs"
SS = 4
W, H = 176, 184
FRAME_COUNT = 8

INK = (23, 68, 61, 255)
BODY = (122, 214, 185, 255)
BODY_DARK = (95, 198, 168, 255)
BODY_LIGHT = (158, 233, 210, 255)
BELLY = (236, 249, 220, 255)
LEAF = (101, 198, 109, 255)
LEAF_DARK = (79, 175, 100, 255)
CHEEK = (255, 157, 145, 185)
CREAM = (255, 243, 214, 255)
AMBER = (255, 179, 67, 255)


def scaled(values):
    return tuple(int(v * SS) for v in values)


def ellipse(draw, box, fill, outline=None, width=0):
    draw.ellipse(scaled(box), fill=fill, outline=outline, width=max(1, int(width * SS)))


def arc(draw, box, start, end, fill, width=3):
    draw.arc(scaled(box), start=start, end=end, fill=fill, width=max(1, int(width * SS)))


def line(draw, points, fill, width=5):
    draw.line([scaled((x, y)) for x, y in points], fill=fill, width=int(width * SS), joint="curve")


def star(draw, x, y, radius, color):
    points = []
    for i in range(8):
        angle = math.pi / 4 * i
        r = radius if i % 2 == 0 else radius * 0.36
        points.append((x + r * math.cos(angle), y + r * math.sin(angle)))
    draw.polygon([scaled((x, y)) for x, y in points], fill=color)


def draw_sprout_head(draw, y, sway, state, frame):
    stem_x = 88 + sway
    line(draw, [(88, 43 + y), (stem_x, 26 + y)], LEAF_DARK, 4)
    left_box = (stem_x - 18, 16 + y, stem_x - 1, 32 + y)
    right_box = (stem_x + 1, 17 + y, stem_x + 18, 33 + y)
    ellipse(draw, left_box, LEAF)
    ellipse(draw, right_box, LEAF_DARK)
    if state == "thinking":
        orbit = [(-24, -6), (20, -13), (7, 19)]
        for idx, (dx, dy) in enumerate(orbit):
            visible = (frame + idx) % 3 != 2
            if visible:
                ellipse(draw, (stem_x + dx - 2, 22 + y + dy - 2, stem_x + dx + 2, 22 + y + dy + 2), AMBER)
    if state == "happy":
        star(draw, 49, 35 + y, 6, AMBER)
        star(draw, 130, 34 + y, 4, AMBER)


def draw_character(state, frame):
    image = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    bob = [0, -2, -3, -2, 0, 2, 3, 2][frame % FRAME_COUNT]
    y = bob
    sway = [0, -1, -2, -1, 0, 1, 2, 1][frame % FRAME_COUNT]
    if state == "thinking":
        sway -= 2
    if state == "happy":
        sway += 2
        y -= 1

    # Feet and arms sit behind the body.
    ellipse(draw, (61, 161 + y, 82, 176 + y), CREAM)
    ellipse(draw, (94, 161 + y, 115, 176 + y), CREAM)
    if state == "happy":
        ellipse(draw, (15, 87 + y, 43, 116 + y), BODY_DARK)
        ellipse(draw, (133, 87 + y, 161, 116 + y), BODY_DARK)
    elif state == "thinking":
        ellipse(draw, (17, 118 + y, 44, 141 + y), BODY_DARK)
        ellipse(draw, (128, 119 + y, 148, 136 + y), BODY_DARK)
    else:
        ellipse(draw, (15, 116 + y, 44, 141 + y), BODY_DARK)
        ellipse(draw, (132, 116 + y, 161, 141 + y), BODY_DARK)

    body = (31, 43 + y, 145, 169 + y)
    ellipse(draw, body, BODY, BODY_DARK, 2)
    ellipse(draw, (39, 52 + y, 85, 99 + y), BODY_LIGHT)
    ellipse(draw, (48, 101 + y, 128, 166 + y), BELLY)

    draw_sprout_head(draw, y, sway, state, frame)

    eye_y = 95 + y
    if state == "happy":
        arc(draw, (59, eye_y - 5, 77, eye_y + 8), 190, 350, INK, 4)
        arc(draw, (99, eye_y - 5, 117, eye_y + 8), 190, 350, INK, 4)
    elif state == "thinking":
        ellipse(draw, (68, eye_y - 8, 84, eye_y + 8), INK)
        ellipse(draw, (104, eye_y - 8, 120, eye_y + 8), INK)
        ellipse(draw, (72, eye_y - 5, 77, eye_y), (255, 255, 255, 230))
        ellipse(draw, (108, eye_y - 5, 113, eye_y), (255, 255, 255, 230))
    elif state == "alert":
        ellipse(draw, (65, eye_y - 10, 84, eye_y + 10), INK)
        ellipse(draw, (100, eye_y - 10, 119, eye_y + 10), INK)
        ellipse(draw, (70, eye_y - 6, 77, eye_y + 1), (255, 255, 255, 235))
        ellipse(draw, (105, eye_y - 6, 112, eye_y + 1), (255, 255, 255, 235))
    else:
        blink = frame in (5, 6)
        if blink:
            ellipse(draw, (66, eye_y - 2, 83, eye_y + 4), INK)
            ellipse(draw, (101, eye_y - 2, 118, eye_y + 4), INK)
        else:
            ellipse(draw, (67, eye_y - 7, 83, eye_y + 8), INK)
            ellipse(draw, (101, eye_y - 7, 117, eye_y + 8), INK)
            ellipse(draw, (70, eye_y - 4, 76, eye_y + 2), (255, 255, 255, 235))
            ellipse(draw, (104, eye_y - 4, 110, eye_y + 2), (255, 255, 255, 235))

    ellipse(draw, (47, 111 + y, 61, 124 + y), CHEEK)
    ellipse(draw, (115, 111 + y, 129, 124 + y), CHEEK)

    if state == "happy":
        arc(draw, (75, 112 + y, 101, 134 + y), 15, 165, INK, 4)
    elif state == "alert":
        ellipse(draw, (81, 118 + y, 95, 131 + y), INK)
    elif state == "thinking":
        arc(draw, (80, 117 + y, 96, 128 + y), 20, 160, INK, 3)
    else:
        arc(draw, (79, 115 + y, 97, 130 + y), 25, 155, INK, 3)

    if state == "thinking":
        # A small tilt makes the same geometry feel contemplative.
        angle = [-3, -3, -4, -5, -5, -4, -3, -3][frame % FRAME_COUNT]
        image = image.rotate(angle, resample=Image.Resampling.BICUBIC, center=(88 * SS, 100 * SS), expand=False)

    result = image.resize((W, H), Image.Resampling.LANCZOS)
    # Tk's PhotoImage handles alpha; a hard cut avoids color fringes on Windows
    # when the layered window uses -transparentcolor.
    alpha = result.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    result.putalpha(alpha)
    return result


def rounded_panel(size, color, radius=28):
    image = Image.new("RGBA", size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((0, 0, size[0] - 1, size[1] - 1), radius=radius, fill=color)
    return image


def save_icon(frame):
    image = frame.copy()
    alpha = image.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    image.putalpha(alpha)
    image = image.resize((128, 134), Image.Resampling.LANCZOS)
    image.save(ASSETS / "icon.png", optimize=True)


def save_showcase(frames):
    canvas = Image.new("RGBA", (760, 260), (244, 249, 247, 255))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((8, 8, 752, 252), radius=34, fill=(255, 255, 255, 255))
    draw.rounded_rectangle((8, 8, 752, 252), radius=34, outline=(211, 229, 226, 255), width=2)
    positions = [(38, 42), (218, 36), (398, 40), (578, 28)]
    for (x, y), frame in zip(positions, frames):
        canvas.alpha_composite(frame, (x, y))
    canvas.convert("RGB").save(DOCS / "mascot-preview.png", optimize=True)


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)
    generated = {}
    for state in ("idle", "thinking", "alert", "happy"):
        target = ASSETS / state
        target.mkdir(parents=True, exist_ok=True)
        frames = [draw_character(state, index) for index in range(FRAME_COUNT)]
        generated[state] = frames
        for index, frame in enumerate(frames):
            frame.save(target / f"frame-{index:02d}.png", optimize=True, compress_level=9)
    save_icon(generated["idle"][0])
    save_showcase([generated["idle"][0], generated["thinking"][3], generated["alert"][4], generated["happy"][2]])
    total = sum(p.stat().st_size for p in ASSETS.rglob("*") if p.is_file())
    print(f"generated {sum(len(v) for v in generated.values())} frames, {total / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
