"""Register the painted Christmas present as two independently movable layers."""
from pathlib import Path
from xml.etree import ElementTree

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps


ASSETS = Path(__file__).resolve().parents[1] / 'assets' / 'oslo-christmas'
MASTER = ASSETS / 'masters' / 'victory-gift-exploded.png'
LOGO = ASSETS.parent / 'original-09.svg'
# Same native crop for both layers, with room below the box for its shadow.
STAGE = (95, 242, 1119, 1266)
LID_DROP = 229
SIZE = (704, 704)


def stamp_foil(art):
    # The front face of the original box drops slightly to the right. Follow
    # that face with both exact N polygons and leave the space between them clear.
    mark = ElementTree.parse(LOGO).getroot()
    region = (646, 864, 850, 1050)
    size = (region[2] - region[0], region[3] - region[1])
    solid = Image.new('L', size)
    draw = ImageDraw.Draw(solid)
    for polygon in mark.findall('{*}polygon'):
        numbers = list(map(float, polygon.attrib['points'].replace(',', ' ').split()))
        draw.polygon([(7 + .737 * x + .002 * y, 5 + .010 * x + .718 * y)
                      for x, y in zip(numbers[::2], numbers[1::2])], fill=255)
    outline = ImageChops.subtract(solid, solid.filter(ImageFilter.MinFilter(17)))

    # Use the original silk's gold variations and the wrapping's grain inside
    # the narrow foil impression. Thin highlights catch the upper-left light.
    paper = ImageOps.grayscale(art.crop(region))
    ribbon = ImageOps.grayscale(art.crop((464, 820, 571, 1103))).resize(size, Image.Resampling.LANCZOS)
    reflectance = ImageOps.autocontrast(Image.blend(ribbon, paper, .40), cutoff=2)
    foil = ImageOps.colorize(reflectance, '#ac7d42', '#f9dfa1')
    patch = art.crop(region).convert('RGB')
    shadow = ImageChops.offset(outline, 2, 3).filter(ImageFilter.GaussianBlur(1.0))
    patch.paste((75, 31, 25), mask=shadow.point(lambda p: p * .64))
    patch.paste(foil, mask=outline)
    glint = ImageChops.subtract(outline, ImageChops.offset(outline, 1, 1))
    patch.paste((255, 231, 174), mask=glint.point(lambda p: p * .82))
    patch.putalpha(art.getchannel('A').crop(region))
    art.paste(patch, region)


def bake():
    art = Image.open(MASTER).convert('RGBA')
    assert art.size == (1218, 1292)
    stamp_foil(art)
    # Clear the nearly invisible loose alpha grains in the transparent air,
    # retaining all antialiasing around the painted silhouettes.
    art.putalpha(art.getchannel('A').point(lambda alpha: 0 if alpha < 8 else alpha))
    split = 577
    base = Image.new('RGBA', art.size)
    # The floor shadow belongs to the base. Place its contact along the actual
    # bottom and right-hand footprint, underneath the original painted object.
    footprint = [(151, 1208), (897, 1226), (1052, 1077), (307, 1062)]
    for blur, strength, offset in [(20, 96, (10, 10)), (5, 142, (3, 4))]:
        mask = Image.new('L', art.size)
        ImageDraw.Draw(mask).polygon([(x + offset[0], y + offset[1]) for x, y in footprint], fill=strength)
        cast = Image.new('RGBA', art.size, (9, 12, 20))
        cast.putalpha(mask.filter(ImageFilter.GaussianBlur(blur)))
        base.alpha_composite(cast)
    base.alpha_composite(art.crop((0, split, art.width, art.height)), (0, split))

    lid = Image.new('RGBA', art.size)
    lid.alpha_composite(art.crop((0, 0, art.width, split)), (0, LID_DROP))
    for name, layer in [('base', base), ('lid', lid)]:
        registered = layer.crop(STAGE).resize(SIZE, Image.Resampling.LANCZOS)
        registered.save(ASSETS / f'victory-gift-{name}.webp', quality=94, method=6, alpha_quality=100)


if __name__ == '__main__':
    bake()
