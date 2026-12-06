"""Build the Oslo sky-crossing cel sheet from two transparent paintings. Requires Pillow."""
from pathlib import Path
from math import cos, pi, sin
from PIL import Image

ROOT = Path(__file__).resolve().parents[1] / "assets" / "oslo"
CELL_W, CELL_H = 256, 184
PAD_X, PAD_Y = 12, 14
BODY_W, BODY_H = 232, 155
POSES = 12


def original(name):
    image = Image.open(ROOT / 'masters' / 'sleigh' / f'{name}.png').convert('RGBA')
    return image.crop(image.getchannel('A').point(lambda a: 255 if a > 16 else 0).getbbox())


def smooth(value):
    t = max(0, min(1, value))
    return t * t * (3 - 2*t)


def pose(deer, phase):
    """Swing each leg from its own hip/shoulder. Spine, eye and harness stay registered."""
    def lookup(x, y):
        px, py = (x-PAD_X)/BODY_W, (y-PAD_Y)/BODY_H
        if py < .56:
            return x, y
        # The four separate hooves in the painting bracket these three gaps.
        far_hind = smooth((px-.15)/.08)
        front = smooth((px-.40)/.13)
        far_front = smooth((px-.73)/.08)
        pivot_x = .25 + front*.44
        pivot_y = .58 + far_hind*(1-front)*.045
        cycle = sin(phase) * ((1-front)*(1-2*far_hind) + front*(1-2*far_front))
        angle = .26 * cycle * smooth((py-pivot_y)/.18)
        dx = x - (PAD_X+pivot_x*BODY_W)
        dy = y - (PAD_Y+pivot_y*BODY_H)
        return (x + dx*(cos(angle)-1) - dy*sin(angle),
                y + dx*sin(angle) + dy*(cos(angle)-1))

    mesh = []
    for y in range(0,CELL_H,8):
        for x in range(0,CELL_W,8):
            right, bottom = min(x+8,CELL_W), min(y+8,CELL_H)
            corners = [lookup(x,y),lookup(x,bottom),lookup(right,bottom),lookup(right,y)]
            mesh.append(((x,y,right,bottom),sum(corners, ())))
    return deer.transform(deer.size, Image.Transform.MESH, mesh, Image.Resampling.BICUBIC)


def bake():
    sheet = Image.new('RGBA', (CELL_W*6, CELL_H*4 + 272))
    deer = Image.new('RGBA', (CELL_W,CELL_H))
    deer.paste(original('reindeer').resize((BODY_W,BODY_H),Image.Resampling.LANCZOS), (PAD_X,PAD_Y))
    for idx in range(POSES):
        cel = pose(deer.convert('RGBa'), 2*pi*idx/POSES).convert('RGBA')
        x, y = idx%6*CELL_W, idx//6*CELL_H
        sheet.paste(cel,(x,y))
        # The far animal occupies the cooler side of the pair; keep it opaque
        # where the painted fur is opaque so traces never show through it.
        rgb = Image.blend(cel.convert('RGB'),Image.new('RGB',cel.size,'#536581'),.29)
        rgb.putalpha(cel.getchannel('A'))
        sheet.paste(rgb,(x,y+2*CELL_H))
    sleigh = original('sleigh').resize((512,261),Image.Resampling.LANCZOS)
    sheet.paste(sleigh,(2,4*CELL_H+3))
    sheet.save(ROOT/'sleigh-flight.webp',quality=93,method=6,alpha_quality=100)


if __name__ == '__main__':
    bake()
