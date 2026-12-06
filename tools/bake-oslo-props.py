"""Export compact transparent textures for Oslo's delivery route. Requires Pillow."""
from pathlib import Path
from PIL import Image

OSLO = Path(__file__).resolve().parents[1] / 'assets' / 'oslo'
# Two transparent pixels around each sprite isolate it during filtered draws.
CELLS = {
    'postal-cart': (2, 2, 512, 326),
    'hamper-cart': (518, 2, 512, 326),
    'garland': (2, 332, 1024, 228),
    'wrapped-present': (2, 564, 226, 256),
}


def trim(name):
    source = Image.open(OSLO / 'masters' / 'props' / (name + '.png')).convert('RGBA')
    # Suppress isolated, nearly invisible alpha specks when locating the outer
    # edge. Keep the original anti-aliasing and snow all the way to that edge.
    bounds = source.getchannel('A').point(lambda alpha: 255 if alpha >= 18 else 0).getbbox()
    return source.crop(bounds)


def widen_plaque(source, width, height):
    # At the 134-unit playable width the plaque needs room for its inscription.
    # Scale the central board, retaining the curvature of the hooks at each end.
    obj = Image.new('RGBA', (width, height))
    source_edges = (0, 0.29, 0.697, 1)
    target_edges = (0, 0.205, 0.795, 1)
    for i in range(3):
        x, right = [round(p * source.width) for p in source_edges[i:i+2]]
        start, end = [round(p * width) for p in target_edges[i:i+2]]
        strip = source.crop((x, 0, right, source.height))
        obj.paste(strip.resize((end-start, height), Image.Resampling.LANCZOS), (start, 0))
    return obj


def bake():
    atlas = Image.new('RGBA', (1032, 822))
    for name, (x, y, w, h) in CELLS.items():
        source = trim(name)
        if name == 'garland':
            sprite = widen_plaque(source, w, h)
        else:
            sprite = source.resize((w, h), Image.Resampling.LANCZOS)
        atlas.paste(sprite, (x, y))
    atlas.save(OSLO / 'delivery-props.webp', quality=95, method=6, alpha_quality=100)


if __name__ == '__main__':
    bake()
