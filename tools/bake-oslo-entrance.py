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


def vestibule(native):
    """Project the walls, ceiling and walkable floor into one open aperture."""
    width, height = DOOR_WIDTH * 4, (THRESHOLD - DOOR_TOP) * 4
    row, col = np.mgrid[:height, :width]
    y, u = (row + .5) / height, 2 * (col + .5) / width - 1
    horizon, rear = .415, 2.05
    v = y - horizon
    side_z = 1 / np.maximum(abs(u), .001)
    slab_z = np.where(v > 0, (1 - horizon) / np.maximum(v, .001),
                      horizon / np.maximum(-v, .001))
    z = np.minimum(np.minimum(side_z, slab_z), rear)
    x, elevation = u * z, horizon + v * z
    back = z == rear
    floor = (z == slab_z) & (v > 0)
    ceiling = (z == slab_z) & (v < 0)
    side = ~(back | floor | ceiling)
    rgb = np.empty((height, width, 3))

    # Use the real elevation's stone grain, projected along each surface.
    quarry = np.asarray(native.convert('L').crop((65, 317, 282, 341)), dtype=float)
    quarry -= quarry.mean()
    s = np.where(side, z, x)
    t = np.where(floor | ceiling, z, elevation)
    grain = quarry[(t * 245).astype(int) % quarry.shape[0],
                   (s * 173).astype(int) % quarry.shape[1]]
    def paint(mask, colour, light, texture):
        rgb[mask] = np.asarray(colour) + (light + grain * texture)[mask, None]

    # A deeply set side passage breaks up the rear wall. The lobby has no
    # second set of leaves or glass bars across the walking line.
    glow = np.exp(-((x + .38) / (.2 + elevation * .69)) ** 2 - ((elevation - .30) / .59) ** 2)
    paint(back, (134, 102, 75), 49 * glow - 19 * elevation, .40)
    cove = np.exp(-elevation * 8) * np.exp(-((x + .12) / .98) ** 4)
    rgb[back] += cove[back, None] * (88, 69, 41)
    passage = back & (x > .19) & (elevation > .20)
    reveal = np.clip((x - .19) * 5.5, 0, 1)
    paint(passage, (75, 69, 65), 16 * reveal + 9 * (1 - elevation), .42)
    paint(passage & (x < .27), (58, 53, 51), 13 * (1 - elevation), .38)
    # The off-axis passage continues round the corner; its strip of floor
    # gives the reveal depth even when the visitor covers the middle of it.
    distant_floor = passage & (elevation > np.maximum(.83, 1 - (x - .19) * .51))
    paint(distant_floor, (116, 108, 97), 8 * reveal, .32)
    # A small framed print of Akershus on the back wall.
    art_rect = (x > -.76) & (x < -.04) & (elevation > .28) & (elevation < .54) & back
    paint(art_rect, (91, 73, 55), 21 * glow, .45)
    mount = art_rect & (x > -.73) & (x < -.07) & (elevation > .30) & (elevation < .52)
    paint(mount, (177, 157, 130), 15 * glow, .25)
    print_rect = mount & (x > -.69) & (x < -.11) & (elevation > .32) & (elevation < .50)
    artwork = Image.open(MASTERS / 'quay.png').convert('RGB')
    aw, ah = artwork.size
    xs = (.12 + .78 * (x[print_rect] + .69) / .58) * aw
    ys = (.25 + .59 * (elevation[print_rect] - .32) / .18) * ah
    rgb[print_rect] = np.asarray(artwork)[ys.astype(int), xs.astype(int)] * (.70, .66, .55) + (31, 24, 18)
    # Broad warm washes and cove light keep the room quiet at game scale.
    edge_light = np.exp(-np.maximum(elevation, 0) * 6)
    wall_joint = np.exp(-((z - 1.57) / .008) ** 2)
    paint(side, (131, 101, 76), 35 * edge_light + 7 * (z - 1) - 19 * elevation - 14 * wall_joint, .46)
    paint(ceiling, (160, 131, 99), 21 * (z - 1) - 11 * np.abs(x), .15)
    strip = np.exp(-((abs(x) - .79) / .027) ** 2) * (z > 1.08) * (z < 1.91)
    rgb[ceiling] += (strip[ceiling, None] * (75, 66, 48))
    spot = np.exp(-((x + .38) / .068) ** 2 - ((z - 1.71) / .04) ** 2)
    rgb[ceiling] += spot[ceiling, None] * (79, 72, 59)
    # Receding, honed limestone extends across the whole threshold. Give the
    # central treads a broad uninterrupted slab, with finer joints in depth.
    reflection = np.exp(-((x + .13) / .65) ** 2)
    paint(floor, (157, 145, 128), 10 * reflection + 6 * (z - 1), .36)
    side_joint = np.exp(-((abs(x) - .64) / .012) ** 2)
    cross_joint = sum(np.exp(-((z - seam) / .009) ** 2) for seam in (1.32, 1.61, 1.88))
    rgb[floor] -= (side_joint + cross_joint)[floor, None] * (15, 14, 12)
    # Recessed walk-off mat, seen obliquely. Its pale stone surround and
    # converging dark hems still describe a floor at a 55-pixel-wide portal.
    mat = floor & (abs(x) < .65) & (z > 1.042) & (z < 1.47)
    paint(mat, (65, 60, 55), 4 * reflection, .31)
    pile = mat & (abs(x) < .616) & (z > 1.066) & (z < 1.439)
    rib = 6 * np.cos(z * 124) + 2 * np.cos(x * 226)
    paint(pile, (91, 85, 78), 4 * reflection + rib, .33)
    # Contact with the back walls and a shallow brass nosing at the street.
    rgb[floor] -= (np.exp(-(rear - z) * 29) + np.exp(-(1 - abs(x)) * 35))[floor, None] * (22, 18, 14)
    paint(y > .980, (132, 119, 101), 8 * reflection, .37)
    paint(y > .992, (170, 153, 127), 7 * reflection, .35)
    return Image.fromarray(np.uint8(np.clip(rgb, 0, 255)))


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
    vestibule(native).save(ASSETS / 'bank-vestibule.webp', quality=95, method=6)


if __name__ == '__main__':
    bake()
