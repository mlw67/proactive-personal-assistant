#!/usr/bin/env python3

# This Source Code Form is subject to the terms of the Mozilla Public
# License, v. 2.0. If a copy of the MPL was not distributed with this
# file, You can obtain one at https://mozilla.org/MPL/2.0/.
"""Generate the three mascot themes: Little Sprout, the Datawhale whale and Lituan.

The shipped runtime needs only Python's standard library and Tk. This
development script uses Pillow to draw the committed PNG frames; end users do
not need Pillow or any third-party package. The Datawhale whale is redrawn here
from shapes with reference to the supplied Datawhale sticker sheets; the
Datawhale name and character belong to their respective rights holder.
The third character, Lituan (栗团), is an original star-chestnut creature:
rounded apricot body, teal leaf-bud ears, a golden four-point star crest and a
comet-star tail. Its animation borrows only broad performance ideas — bounce,
ear-acting, startled eyes and confetti — not any existing character's design.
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


WHALE = (119, 198, 241, 255)
WHALE_LIGHT = (172, 224, 250, 255)
WHALE_DARK = (77, 150, 201, 255)
WHALE_LINE = (37, 84, 124, 255)
WHALE_BELLY = (238, 250, 255, 255)
WHALE_CHEEK = (255, 151, 159, 205)
WHALE_SPOUT = (101, 183, 229, 255)


def polygon(draw, points, fill):
    draw.polygon([scaled((x, y)) for x, y in points], fill=fill)


def draw_whale(state, frame):
    """A blue whale companion for Datawhale, drawn from original geometry."""
    image = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    bob = [0, -2, -3, -2, 0, 2, 3, 2][frame % FRAME_COUNT]
    y = bob - (1 if state == "happy" else 0)
    sway = [0, -1, -2, -1, 0, 1, 2, 1][frame % FRAME_COUNT]
    if state == "thinking":
        sway -= 2
    if state == "happy":
        sway += 2

    # Flippers sit behind the round body.
    if state == "happy":
        ellipse(draw, (10, 83 + y, 39, 111 + y), WHALE_DARK)
        ellipse(draw, (137, 83 + y, 166, 111 + y), WHALE_DARK)
    elif state == "thinking":
        ellipse(draw, (14, 117 + y, 41, 140 + y), WHALE_DARK)
        ellipse(draw, (127, 120 + y, 147, 137 + y), WHALE_DARK)
    else:
        ellipse(draw, (12, 115 + y, 40, 140 + y), WHALE_DARK)
        ellipse(draw, (136, 115 + y, 164, 140 + y), WHALE_DARK)

    # A two-lobed water heart above the head, echoing the whale's spout.
    hx = 88 + sway
    hy = 27 + y + (1 if frame in (2, 3, 4, 5) else 0)
    ellipse(draw, (hx - 13, hy, hx - 2, hy + 11), WHALE_SPOUT)
    ellipse(draw, (hx - 1, hy - 2, hx + 11, hy + 10), WHALE_SPOUT)
    polygon(draw, [(hx - 10, hy + 8), (hx + 9, hy + 8), (hx, hy + 19)], WHALE_SPOUT)

    ellipse(draw, (27, 46 + y, 149, 170 + y), WHALE, WHALE_LINE, 2)
    ellipse(draw, (37, 55 + y, 82, 92 + y), WHALE_LIGHT)
    ellipse(draw, (46, 110 + y, 130, 170 + y), WHALE_BELLY)
    # Soft belly ribs, like the folds in the reference stickers.
    arc(draw, (62, 128 + y, 86, 160 + y), 250, 310, (214, 239, 252, 255), 2)
    arc(draw, (76, 127 + y, 100, 164 + y), 250, 310, (214, 239, 252, 255), 2)
    arc(draw, (91, 128 + y, 115, 160 + y), 250, 310, (214, 239, 252, 255), 2)

    eye_y = 96 + y
    if state == "happy":
        arc(draw, (57, eye_y - 4, 77, eye_y + 9), 190, 350, WHALE_LINE, 4)
        arc(draw, (99, eye_y - 4, 119, eye_y + 9), 190, 350, WHALE_LINE, 4)
    elif state == "thinking":
        ellipse(draw, (66, eye_y - 8, 83, eye_y + 8), WHALE_LINE)
        ellipse(draw, (104, eye_y - 8, 121, eye_y + 8), WHALE_LINE)
        ellipse(draw, (72, eye_y - 5, 77, eye_y), (255, 255, 255, 235))
        ellipse(draw, (110, eye_y - 5, 115, eye_y), (255, 255, 255, 235))
        for i, (bx, by, br) in enumerate([(127, 55, 3), (137, 42, 2), (143, 31, 2)]):
            if (frame + i) % 3 != 2:
                ellipse(draw, (bx - br, by - br + y, bx + br, by + br + y), WHALE_LIGHT, WHALE_DARK, 1)
    elif state == "alert":
        ellipse(draw, (64, eye_y - 10, 84, eye_y + 10), WHALE_LINE)
        ellipse(draw, (99, eye_y - 10, 119, eye_y + 10), WHALE_LINE)
        ellipse(draw, (70, eye_y - 6, 77, eye_y + 1), (255, 255, 255, 235))
        ellipse(draw, (105, eye_y - 6, 112, eye_y + 1), (255, 255, 255, 235))
        star(draw, 143, 56 + y, 5, AMBER)
    else:
        blink = frame in (5, 6)
        if blink:
            ellipse(draw, (65, eye_y - 2, 83, eye_y + 4), WHALE_LINE)
            ellipse(draw, (101, eye_y - 2, 119, eye_y + 4), WHALE_LINE)
        else:
            ellipse(draw, (66, eye_y - 7, 83, eye_y + 8), WHALE_LINE)
            ellipse(draw, (101, eye_y - 7, 118, eye_y + 8), WHALE_LINE)
            ellipse(draw, (70, eye_y - 4, 76, eye_y + 2), (255, 255, 255, 235))
            ellipse(draw, (105, eye_y - 4, 111, eye_y + 2), (255, 255, 255, 235))

    ellipse(draw, (47, 112 + y, 62, 125 + y), WHALE_CHEEK)
    ellipse(draw, (116, 112 + y, 131, 125 + y), WHALE_CHEEK)

    if state == "happy":
        arc(draw, (74, 112 + y, 102, 135 + y), 15, 165, WHALE_LINE, 4)
        star(draw, 48, 48 + y, 5, AMBER)
        star(draw, 130, 55 + y, 3, AMBER)
    elif state == "alert":
        ellipse(draw, (81, 119 + y, 96, 132 + y), WHALE_LINE)
    elif state == "thinking":
        arc(draw, (80, 117 + y, 97, 128 + y), 20, 160, WHALE_LINE, 3)
    else:
        arc(draw, (78, 114 + y, 98, 130 + y), 20, 160, WHALE_LINE, 3)
        arc(draw, (86, 117 + y, 94, 124 + y), 10, 170, WHALE_LINE, 2)

    if state == "thinking":
        angle = [-2, -2, -3, -4, -4, -3, -2, -2][frame % FRAME_COUNT]
        image = image.rotate(angle, resample=Image.Resampling.BICUBIC, center=(88 * SS, 102 * SS), expand=False)
    result = image.resize((W, H), Image.Resampling.LANCZOS)
    alpha = result.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    result.putalpha(alpha)
    return result


# Lituan (栗团) is deliberately a different silhouette from both earlier
# themes: a round chestnut-coloured seed creature with short leaf-bud ears,
# a four-point star crest and a star-tipped tail. It has no lightning bolt,
# long rabbit ears, red circular cheeks or other protected character markers.
LITUAN_BODY = (231, 158, 93, 255)
LITUAN_DARK = (194, 116, 68, 255)
LITUAN_LIGHT = (248, 199, 146, 255)
LITUAN_CREAM = (255, 241, 211, 255)
LITUAN_INK = (67, 42, 56, 255)
LITUAN_EAR = (105, 197, 167, 255)
LITUAN_EAR_DARK = (77, 164, 137, 255)
LITUAN_EAR_LIGHT = (169, 231, 207, 255)
LITUAN_STAR = (255, 204, 94, 255)
LITUAN_STAR_LIGHT = (255, 230, 151, 255)
LITUAN_CHEEK = (247, 139, 120, 195)


def lituan_leaf_ear(draw, cx, top, height, width, lean, fill):
    """A short rounded leaf-bud ear with a midrib vein."""
    points = [
        (cx + lean * 0.25, top),
        (cx + width * 0.54, top + height * 0.23),
        (cx + width * 0.43 + lean * 0.65, top + height * 0.68),
        (cx + lean, top + height),
        (cx - width * 0.43 + lean * 0.65, top + height * 0.68),
        (cx - width * 0.54, top + height * 0.23),
    ]
    polygon(draw, points, fill)
    line(draw, points + [points[0]], LITUAN_INK, 2)
    line(draw, [(cx + lean * 0.22, top + height * 0.27), (cx + lean * 0.8, top + height * 0.77)], LITUAN_EAR_LIGHT, 2)


def draw_lituan(state, frame):
    """A star-chestnut companion: bouncy, ear-expressive and entirely original."""
    image = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    if state == "happy":
        bob = [0, -4, -8, -4, 0, 3, 2, -2][frame % FRAME_COUNT]
    else:
        bob = [0, -2, -3, -2, 0, 2, 3, 2][frame % FRAME_COUNT]
    y = bob - (1 if state == "alert" else 0)
    sway = [0, -1, -2, -1, 0, 1, 2, 1][frame % FRAME_COUNT]
    if state == "thinking":
        sway -= 2
    if state == "happy":
        sway += 2

    # Star-tipped tail, behind the body. The tail lifts for alert/happy moods.
    if state == "happy":
        tail = [(130, 136 + y), (151, 126 + y), (159, 107 + y), (152, 88 + y)]
    elif state == "alert":
        tail = [(132, 135 + y), (151, 127 + y), (158, 112 + y), (156, 93 + y)]
    elif state == "thinking":
        tail = [(132, 137 + y), (150, 139 + y), (158, 129 + y), (154, 116 + y)]
    else:
        tail = [(132, 137 + y), (150, 132 + y), (157, 119 + y), (151 + sway, 105 + y)]
    line(draw, tail, LITUAN_DARK, 5)
    star(draw, tail[-1][0], tail[-1][1], 8 if state == "happy" else 6, LITUAN_STAR)
    ellipse(draw, (tail[-1][0] - 2, tail[-1][1] - 2, tail[-1][0] + 2, tail[-1][1] + 2), LITUAN_STAR_LIGHT)

    # Leaf-bud ears act like mood antennae: perked for alert, lopsided while thinking.
    if state == "happy":
        lituan_leaf_ear(draw, 60 + sway * 0.5, 18 + y, 39, 25, -4 + sway * 0.3, LITUAN_EAR)
        lituan_leaf_ear(draw, 116 + sway * 0.5, 16 + y, 41, 25, 4 + sway * 0.3, LITUAN_EAR_DARK)
    elif state == "alert":
        lituan_leaf_ear(draw, 59 + sway * 0.3, 15 + y, 43, 24, -5 + sway * 0.3, LITUAN_EAR)
        lituan_leaf_ear(draw, 117 + sway * 0.3, 15 + y, 43, 24, 5 + sway * 0.3, LITUAN_EAR_DARK)
    elif state == "thinking":
        lituan_leaf_ear(draw, 59 + sway, 30 + y, 31, 23, 9, LITUAN_EAR)
        lituan_leaf_ear(draw, 116 + sway, 23 + y, 37, 24, -1, LITUAN_EAR_DARK)
    else:
        lituan_leaf_ear(draw, 60 + sway * 0.3, 25 + y, 39, 24, -3 + sway * 0.4, LITUAN_EAR)
        lituan_leaf_ear(draw, 116 + sway * 0.3, 25 + y, 39, 24, 3 + sway * 0.4, LITUAN_EAR_DARK)

    # Paws and little chestnut boots sit behind the body.
    ellipse(draw, (59, 164 + y, 81, 178 + y), LITUAN_CREAM, LITUAN_INK, 1)
    ellipse(draw, (95, 164 + y, 118, 178 + y), LITUAN_CREAM, LITUAN_INK, 1)
    if state == "happy":
        ellipse(draw, (13, 92 + y, 39, 111 + y), LITUAN_DARK)
        ellipse(draw, (137, 92 + y, 163, 111 + y), LITUAN_DARK)
    elif state == "alert":
        ellipse(draw, (15, 113 + y, 38, 132 + y), LITUAN_DARK)
        ellipse(draw, (138, 113 + y, 161, 132 + y), LITUAN_DARK)
    else:
        ellipse(draw, (19, 127 + y, 39, 140 + y), LITUAN_DARK)
        ellipse(draw, (137, 127 + y, 157, 140 + y), LITUAN_DARK)

    # Warm chestnut body + big cream face-belly, with a star crest.
    ellipse(draw, (31, 47 + y, 145, 169 + y), LITUAN_BODY, LITUAN_INK, 2)
    ellipse(draw, (38, 58 + y, 81, 89 + y), LITUAN_LIGHT)
    ellipse(draw, (45, 106 + y, 131, 168 + y), LITUAN_CREAM)
    star(draw, 88 + sway, 69 + y, 6.5, LITUAN_STAR)
    ellipse(draw, (86 + sway, 67 + y, 90 + sway, 71 + y), LITUAN_STAR_LIGHT)

    eye_y = 101 + y
    if state == "happy":
        arc(draw, (58, eye_y - 5, 79, eye_y + 9), 190, 350, LITUAN_INK, 4)
        arc(draw, (97, eye_y - 5, 118, eye_y + 9), 190, 350, LITUAN_INK, 4)
    elif state == "thinking":
        ellipse(draw, (64, eye_y - 9, 82, eye_y + 8), LITUAN_INK)
        ellipse(draw, (100, eye_y - 9, 118, eye_y + 8), LITUAN_INK)
        ellipse(draw, (68, eye_y - 6, 74, eye_y), (255, 255, 255, 235))
        ellipse(draw, (104, eye_y - 6, 110, eye_y), (255, 255, 255, 235))
    elif state == "alert":
        ellipse(draw, (62, eye_y - 11, 82, eye_y + 11), LITUAN_INK)
        ellipse(draw, (96, eye_y - 11, 116, eye_y + 11), LITUAN_INK)
        ellipse(draw, (68, eye_y - 8, 76, eye_y), (255, 255, 255, 235))
        ellipse(draw, (102, eye_y - 8, 110, eye_y), (255, 255, 255, 235))
        star(draw, 142, 58 + y, 4, LITUAN_STAR)
    else:
        blink = frame in (5, 6)
        if blink:
            arc(draw, (63, eye_y - 2, 82, eye_y + 5), 200, 340, LITUAN_INK, 3)
            arc(draw, (98, eye_y - 2, 117, eye_y + 5), 200, 340, LITUAN_INK, 3)
        else:
            ellipse(draw, (64, eye_y - 9, 82, eye_y + 9), LITUAN_INK)
            ellipse(draw, (98, eye_y - 9, 116, eye_y + 9), LITUAN_INK)
            ellipse(draw, (68, eye_y - 6, 75, eye_y + 1), (255, 255, 255, 235))
            ellipse(draw, (102, eye_y - 6, 109, eye_y + 1), (255, 255, 255, 235))
            ellipse(draw, (76, eye_y + 3, 80, eye_y + 7), (255, 255, 255, 150))
            ellipse(draw, (110, eye_y + 3, 114, eye_y + 7), (255, 255, 255, 150))

    ellipse(draw, (48, 116 + y, 63, 125 + y), LITUAN_CHEEK)
    ellipse(draw, (113, 116 + y, 128, 125 + y), LITUAN_CHEEK)

    if state == "happy":
        ellipse(draw, (80, 119 + y, 97, 131 + y), LITUAN_INK)
        ellipse(draw, (85, 125 + y, 94, 131 + y), LITUAN_CHEEK)
        for idx, (sx, sy, radius) in enumerate([(38, 57 + y, 5), (139, 52 + y, 4), (130, 81 + y, 3)]):
            if (frame + idx) % 4 != 3:
                star(draw, sx, sy, radius, LITUAN_STAR)
        star(draw, 35, 86 + y, 3, LITUAN_STAR_LIGHT)
    elif state == "alert":
        ellipse(draw, (82, 119 + y, 95, 130 + y), LITUAN_INK)
        star(draw, 41, 70 + y, 4, LITUAN_STAR)
    elif state == "thinking":
        arc(draw, (82, 117 + y, 96, 127 + y), 20, 160, LITUAN_INK, 3)
        for idx, (sx, sy) in enumerate([(128, 55 + y), (140, 43 + y), (147, 30 + y)]):
            if (frame + idx) % 3 != 2:
                star(draw, sx, sy, 3.2 if idx == 0 else 2.4, LITUAN_STAR)
    else:
        arc(draw, (81, 114 + y, 96, 127 + y), 20, 160, LITUAN_INK, 3)
        arc(draw, (86, 118 + y, 92, 123 + y), 10, 170, LITUAN_INK, 2)

    if state == "thinking":
        image = image.rotate([-2, -2, -3, -4, -4, -3, -2, -2][frame % FRAME_COUNT], resample=Image.Resampling.BICUBIC, center=(88 * SS, 104 * SS), expand=False)
    result = image.resize((W, H), Image.Resampling.LANCZOS)
    alpha = result.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    result.putalpha(alpha)
    return result


def save_icon(frame, destination):
    image = frame.copy()
    alpha = image.getchannel("A").point(lambda value: 255 if value >= 96 else 0)
    image.putalpha(alpha)
    image = image.resize((128, 134), Image.Resampling.LANCZOS)
    image.save(destination, optimize=True)


def save_showcase(frames, destination, background=(244, 249, 247, 255)):
    canvas = Image.new("RGBA", (760, 260), background)
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((8, 8, 752, 252), radius=34, fill=(255, 255, 255, 255))
    draw.rounded_rectangle((8, 8, 752, 252), radius=34, outline=(211, 229, 226, 255), width=2)
    positions = [(38, 42), (218, 36), (398, 40), (578, 28)]
    for (x, y), frame in zip(positions, frames):
        canvas.alpha_composite(frame, (x, y))
    canvas.convert("RGB").save(destination, optimize=True)


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    DOCS.mkdir(parents=True, exist_ok=True)
    generated = {}
    drawers = {"sprout": draw_character, "datawhale": draw_whale, "lituan": draw_lituan}
    previews = {
        "sprout": ("mascot-preview.png", (244, 249, 247, 255)),
        "datawhale": ("mascot-preview-datawhale.png", (241, 248, 253, 255)),
        "lituan": ("mascot-preview-lituan.png", (253, 247, 235, 255)),
    }
    for theme, drawer in drawers.items():
        generated[theme] = {}
        for state in ("idle", "thinking", "alert", "happy"):
            target = ASSETS / theme / state
            target.mkdir(parents=True, exist_ok=True)
            frames = [drawer(state, index) for index in range(FRAME_COUNT)]
            generated[theme][state] = frames
            for index, frame in enumerate(frames):
                frame.save(target / f"frame-{index:02d}.png", optimize=True, compress_level=9)
        save_icon(generated[theme]["idle"][0], ASSETS / theme / "icon.png")
        showcase = [generated[theme]["idle"][0], generated[theme]["thinking"][3], generated[theme]["alert"][4], generated[theme]["happy"][2]]
        preview_name, preview_background = previews[theme]
        save_showcase(showcase, DOCS / preview_name, preview_background)
    total = sum(p.stat().st_size for p in ASSETS.rglob("*") if p.is_file())
    frame_count = sum(len(frames) for theme in generated.values() for frames in theme.values())
    print(f"generated {frame_count} frames across {len(generated)} themes, {total / 1024:.1f} KiB")


if __name__ == "__main__":
    main()
