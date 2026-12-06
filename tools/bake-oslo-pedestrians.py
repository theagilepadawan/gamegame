"""Bake the painted Oslo promenade vignettes with their snow contact shadows."""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


OSLO = Path(__file__).resolve().parents[1] / 'assets' / 'oslo'
CELL_W, CELL_H, FOOT, PERSON_H = 256, 320, 304, 288
# Offset and radius from the cell centre, in atlas pixels. Each group has a
# diffuse pool of blue skylight and small, darker shadows directly at its boots.
SHADOWS = [
    [(-45, 41, 4), (51, 36, 3)],
    [(-45, 41, 4), (47, 43, 4)],
    [(-20, 17, 3), (24, 22, 4)],
]


def bake():
    source = Image.open(OSLO / 'masters' / 'people' / 'oslo-walkers-native.png').convert('RGBA')
    if source.size != (2172, 724):
        raise ValueError('Expected the three native 724-pixel panels')
    atlas = Image.new('RGBA', (3 * CELL_W, CELL_H))
    for index, pools in enumerate(SHADOWS):
        cell = source.crop((724 * index, 0, 724 * (index + 1), 724))
        # Locate the true silhouette while keeping its original antialiased edge.
        mask = cell.getchannel('A').point(lambda a: 255 if a >= 22 else 0)
        x0, y0, x1, y1 = mask.getbbox()
        body = cell.crop((x0 - 2, y0 - 2, x1 + 2, y1 + 2))
        body = body.resize((round(PERSON_H * body.width / body.height), PERSON_H), Image.Resampling.LANCZOS)
        vignette = Image.new('RGBA', (CELL_W, CELL_H))
        for blur, alpha, width, height in [(4.4, 54, 1.35, 1.5), (1.6, 83, .85, .74)]:
            layer = Image.new('RGBA', vignette.size)
            pen = ImageDraw.Draw(layer)
            for dx, rx, ry in pools:
                x = CELL_W // 2 + dx
                pen.ellipse((x - rx * width, FOOT - 2 - ry * height,
                             x + rx * width, FOOT - 2 + ry * height), fill=(42, 51, 79, alpha))
            vignette.alpha_composite(layer.filter(ImageFilter.GaussianBlur(blur)))
        vignette.alpha_composite(body, ((CELL_W - body.width) // 2, FOOT - PERSON_H))
        atlas.paste(vignette, (index * CELL_W, 0))
    atlas.save(OSLO / 'promenade-people.webp', quality=94, alpha_quality=100, method=6)


if __name__ == '__main__':
    bake()
