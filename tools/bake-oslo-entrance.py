"""Fit the reference Bankplassen elevation inside the original street painting.

Coordinates are local to the native 2172×724 bank.png. Nothing is written to
that painting or to any of the six panorama tiles.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


ASSETS = Path(__file__).resolve().parents[1] / 'assets' / 'oslo'
MASTERS = ASSETS / 'masters'
BOUNDS = (1210, 314, 1657, 620)
SCALE = 3
# Pairs of leaves, not individual doors. Both sets use the same measurements.
DOOR_LEFTS = (1338, 1456)
DOOR_WIDTH, DOOR_TOP, THRESHOLD = 74, 521, 615
SIGN_WIDTH, SIGN_TOP = 76, 501
GLASS_TOP = 435
# Apertures traced in the native reference painting. Everything else is stone.
UPPER_GLASS = [(55, 87, 303, 255), (440, 88, 697, 255),
               (841, 88, 1100, 255), (1245, 89, 1478, 255)]
LOWER_GLASS = [(62, 404, 301, 934), (444, 404, 696, 961),
               (842, 404, 1103, 961), (1244, 404, 1481, 934)]


def stone_grade(front):
    rgb = np.asarray(front).astype(float)
    light = rgb @ np.array([.26, .64, .10])
    sand = np.stack((1.03 * light + 25, 1.01 * light + 11, .93 * light + 3), axis=2)
    # Preserve small variations in the grain, and leave the deepest cavities cool.
    sand += (rgb - light[:, :, None]) * .19
    strength = np.clip((light - 28) / 73, 0, 1)[:, :, None]
    graded = np.uint8(np.clip(rgb * (1 - strength) + sand * strength, 0, 255))
    stone = Image.new('L', front.size, 255)
    paint = ImageDraw.Draw(stone)
    for opening in UPPER_GLASS + LOWER_GLASS:
        paint.rectangle(opening, fill=0)
    stone = stone.filter(ImageFilter.GaussianBlur(1.6))
    return Image.composite(Image.fromarray(graded), front, stone)


def bake():
    native = Image.open(MASTERS / 'venue' / 'bankplassen-2.png').convert('RGB')
    street = Image.open(MASTERS / 'bank.png').convert('RGB')
    front = stone_grade(native)
    # The existing warm upper-storey interiors remain reflected in the new
    # glazing. Original light, native tree reflections and the mullions overlap.
    previous = [(1236, 361, 1290, 414), (1317, 361, 1369, 414),
                (1399, 361, 1556, 414), (1587, 361, 1639, 414)]
    for aperture, original in zip(UPPER_GLASS, previous):
        glass = native.crop(aperture)
        lit = street.crop(original).resize(glass.size, Image.Resampling.LANCZOS)
        front.paste(Image.blend(glass, lit, .39), aperture)

    left, top, right, bottom = BOUNDS
    size = ((right - left) * SCALE, (bottom - top) * SCALE)
    sheet = front.crop((13, 24, 1523, 972)).resize(size, Image.Resampling.LANCZOS)

    def place(source, destination):
        x1, y1, x2, y2 = destination
        patch = native.crop(source).resize(((x2 - x1) * SCALE, (y2 - y1) * SCALE), Image.Resampling.LANCZOS)
        sheet.paste(patch, ((x1 - left) * SCALE, (y1 - top) * SCALE))

    # The two cast signs have different text. Their mounts and lettering
    # baseline align, with equal transoms above and matching double leaves below.
    sets = [((446, 410, 693, 600), (444, 603, 695, 647), (446, 648, 693, 958)),
            ((846, 410, 1098, 600), (844, 603, 1101, 647), (846, 648, 1098, 958))]
    door_boxes, sign_boxes = [], []
    for x, (glass, sign, leaves) in zip(DOOR_LEFTS, sets):
        door = (x, DOOR_TOP, x + DOOR_WIDTH, THRESHOLD)
        canopy = (x - 1, SIGN_TOP, x - 1 + SIGN_WIDTH, DOOR_TOP)
        place(glass, (x, GLASS_TOP, x + DOOR_WIDTH, SIGN_TOP))
        place(sign, canopy)
        place(leaves, door)
        door_boxes.append(door)
        sign_boxes.append(canopy)
    for pair in (door_boxes, sign_boxes):
        a, b = pair
        assert (a[2] - a[0], a[1], a[3]) == (b[2] - b[0], b[1], b[3])
    assert 1.2 < (THRESHOLD - DOOR_TOP) / DOOR_WIDTH < 1.3

    # The roof's snowy crown, neighboring masonry, ground and threshold outside
    # this inner face remain the original painting. Feather inside the outline.
    u, v = np.meshgrid(np.arange(size[0]), np.arange(size[1]))
    inset = np.minimum.reduce([u, size[0]-1-u, v, size[1]-1-v])
    alpha = np.uint8(np.clip(inset / (SCALE * 3), 0, 1) * 255)
    sheet.putalpha(Image.fromarray(alpha))
    sheet.save(ASSETS / 'bank-entrance.webp', lossless=True, method=6)
    street.crop((1399, 474, 1545, 617)).save(ASSETS / 'bank-vestibule.webp', quality=95, method=6)


if __name__ == '__main__':
    bake()
