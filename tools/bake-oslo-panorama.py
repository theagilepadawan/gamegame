"""Bake the Oslo route from its native paintings. Requires Python, Pillow and NumPy."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ASSETS = Path(__file__).resolve().parents[1] / 'assets' / 'oslo'
MASTERS = ASSETS / 'masters'
TILE_WIDTH, HEIGHT = 1024, 724
STRIDE = 1986  # Adjacent 2172 px landscapes overlap by 186 px.


def master(name):
    return Image.open(MASTERS / f'{name}.png').convert('RGB')


def seam(original, repaint, left, right):
    """Find the least visible connected cut through two paint treatments."""
    box = (left, 0, right, HEIGHT)
    a, b = [np.asarray(im.crop(box).filter(ImageFilter.GaussianBlur(2)), dtype=float)
            for im in (original, repaint)]
    cost = np.mean(np.square(a - b), axis=2)
    cumulative = cost[0]
    offsets = np.zeros(cost.shape, dtype=np.int8)
    for y in range(1, HEIGHT):
        prev = np.pad(cumulative, (1, 1), constant_values=np.inf)
        neighbours = np.stack([prev[:-2], prev[1:-1], prev[2:]])
        offsets[y] = neighbours.argmin(axis=0) - 1
        cumulative = cost[y] + neighbours.min(axis=0)
    x = cumulative.argmin()
    path = np.empty(HEIGHT, dtype=int)
    for y in reversed(range(HEIGHT)):
        path[y] = left + x
        x += offsets[y, x]
    return path


def bridge(panorama, centre, name):
    # Each new painting bridges a change of terrain. Keep the adjacent hero
    # landmarks at their original scale by compositing only its middle.
    width = 1024
    box = (centre - width // 2, 0, centre + width // 2, HEIGHT)
    old = panorama.crop(box)
    new = master(name).resize((width, HEIGHT), Image.Resampling.LANCZOS)
    start = seam(old, new, 72, 242)
    end = seam(old, new, 782, 952)
    xs = np.arange(width)
    strip = (xs >= start[:, None]) & (xs < end[:, None])
    mask = Image.fromarray(strip.astype('uint8') * 255).filter(ImageFilter.GaussianBlur(4))
    panorama.paste(Image.composite(new, old, mask), box)


def bake():
    panorama = Image.new('RGB', (6 * TILE_WIDTH, HEIGHT))
    for i, name in enumerate(('opera', 'cityhall', 'bank')):
        panel = master(name)
        # Use the middle of each overlap as the initial cut.
        trim = 93 if i else 0
        panorama.paste(panel.crop((trim, 0, panel.width, HEIGHT)), (i * STRIDE + trim, 0))

    bridge(panorama, STRIDE + 93, 'quay')
    bridge(panorama, 2 * STRIDE + 93, 'street')
    for i in range(6):
        x = i * TILE_WIDTH
        tile = panorama.crop((x, 0, x + TILE_WIDTH, HEIGHT))
        tile.save(ASSETS / f'backdrop-{i+1:02}.webp', quality=95, method=6)

    postcard = master('opera').crop((196, 76, 1976, 692))
    postcard.thumbnail((1080, 460), Image.Resampling.LANCZOS)
    postcard.save(ASSETS / 'opera-postcard.webp', quality=93, method=6)


if __name__ == '__main__':
    bake()
