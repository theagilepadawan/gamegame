// Pack the illustrated Oslo costume. Requires Node 20+ and ImageMagick 7.
// From the checkout: node tools/build-santa.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const costume = path.join(assets, 'oslo-christmas');
const magick = (args, input) => execFileSync('magick', args, { input, maxBuffer: 64 * 1024 * 1024 });
const scratch = mkdtempSync(path.join(os.tmpdir(), 'oslo-santa-atlas-'));

// Original registration, measured at alpha >= 32. Each entry is the left,
// top, right and bottom occupied pixel of the approved gameplay cell.
const registration = {
  run: [
    [96, 102, 415, 456],
    [166, 102, 345, 455],
    [79, 129, 431, 455],
    [105, 103, 407, 455],
    [121, 102, 390, 456],
    [92, 123, 419, 456],
    [177, 54, 335, 455],
    [173, 54, 338, 455],
    [118, 151, 394, 456],
    [94, 203, 417, 456],
    [129, 269, 493, 456],
    [141, 289, 474, 456],
  ],
  flip: [
    [124, 94, 388, 419],
    [137, 117, 375, 396],
    [92, 153, 420, 358],
    [115, 132, 397, 380],
    [154, 90, 358, 422],
    [124, 143, 389, 370],
    [89, 140, 423, 372],
    [125, 60, 386, 452],
  ],
  board: [
    [121, 47, 281, 356],
    [113, 48, 238, 355],
    [124, 48, 245, 355],
    [111, 48, 255, 355],
    [115, 44, 254, 348],
    [117, 44, 244, 346],
    [120, 44, 245, 344],
    [124, 44, 242, 346],
    [123, 45, 241, 344],
    [125, 45, 241, 343],
    [122, 45, 238, 342],
    [124, 45, 236, 333],
  ],
};

function getBounds(pixels, width, height, box, minAlpha) {
  let left = width,
    top = height,
    right = -1,
    bottom = -1;
  const [x0, y0, x1, y1] = box;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      if (pixels[4 * (y * width + x) + 3] < minAlpha) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  assert(right > left && bottom > top, 'Transparent pose');
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}

function readMaster(name) {
  const filename = path.join(costume, 'masters', name + '.png');
  const [width, height] = magick(['identify', '-format', '%w %h', filename])
    .toString()
    .split(' ')
    .map(Number);
  const pixels = magick([filename, '-alpha', 'on', '-depth', '8', 'rgba:-']);
  assert.equal(pixels.length, width * height * 4);
  // Preserve the antialiased outline and fur fibres adjacent to the painted
  // character. Remove disconnected, faint matte haze from the transparent PNG.
  const solid = Buffer.alloc(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = y * width + x;
      if (pixels[4 * index + 3] < 202) continue;
      for (let dy = -2; dy <= 2; dy++) {
        const row = y + dy;
        if (row < 0 || row >= height) continue;
        solid.fill(1, row * width + Math.max(0, x - 2), row * width + Math.min(width, x + 3));
      }
    }
  }
  for (let i = 0; i < solid.length; i++) if (!solid[i]) pixels[4 * i + 3] = 0;
  return { pixels, width, height };
}

function cutout(master, quadrant) {
  const { pixels, width, height } = master;
  const x = Math.floor(((quadrant % 2) * width) / 2),
    y = Math.floor((Math.floor(quadrant / 2) * height) / 2);
  const box = [
    x,
    y,
    Math.floor((((quadrant % 2) + 1) * width) / 2),
    Math.floor(((Math.floor(quadrant / 2) + 1) * height) / 2),
  ];
  const bounds = getBounds(pixels, width, height, box, 18);
  const cut = Buffer.alloc(bounds.width * bounds.height * 4);
  for (let row = 0; row < bounds.height; row++) {
    const offset = 4 * ((bounds.top + row) * width + bounds.left);
    pixels.copy(cut, 4 * row * bounds.width, offset, offset + 4 * bounds.width);
  }
  return { pixels: cut, width: bounds.width, height: bounds.height };
}

function bake(kind) {
  const cell = kind === 'board' ? 362 : 512;
  const layout = registration[kind];
  const frames = [];
  const extra = kind === 'run' ? readMaster('run-transitions') : null;
  const key = kind === 'run' ? readMaster('run-0') : null;
  // Near contact, weight acceptance, toe-off, opposite contact, opposite
  // weight acceptance, next reach. Keep opposing arm/leg swing continuous.
  const cycle = [
    [key, 0, 374],
    [extra, 2, 363],
    [key, 1, 359],
    [key, 3, 373],
    [extra, 0, 360],
    [extra, 3, 365],
  ];
  for (let sheet = 0; sheet < layout.length / 4; sheet++) {
    const master = readMaster(kind + '-' + sheet);
    for (let quadrant = 0; quadrant < 4; quadrant++) {
      const frame = sheet * 4 + quadrant;
      const gait = kind === 'run' && frame < 6 ? cycle[frame] : null;
      const cut = gait ? cutout(gait[0], gait[1]) : cutout(master, quadrant);
      const [left, top, right, foot] = layout[frame];
      const w = right - left + 1,
        h = foot - top + 1;
      // Boot / palm contacts keep the physics anchor. Give the cap room
      // above the approved crown. Tumbling poses pivot around the original
      // bounding-box centre; the cap travels on the same orbit as the head.
      let scale = (gait ? gait[2] : h + (kind === 'board' ? 9 : 19)) / cut.height;
      if (kind === 'flip') scale = Math.min((h + 24) / cut.height, (w + 32) / cut.width);
      const maxWidth = Math.min(cell - 4, 2 * Math.min((left + right) / 2, cell - (left + right) / 2) - 4);
      scale = Math.min(scale, maxWidth / cut.width);
      const outWidth = Math.round(cut.width * scale),
        outHeight = Math.round(cut.height * scale);
      const x = Math.round((left + right + 1 - outWidth) / 2);
      const y = kind === 'flip' ? Math.round((top + foot + 1 - outHeight) / 2) : foot + 1 - outHeight;
      assert(x >= 0 && y >= 0 && x + outWidth <= cell && y + outHeight <= cell, 'Pose clips atlas cell');
      const image = path.join(scratch, kind + '-' + frame + '.png');
      const reflect = kind === 'board' && sheet === 2;
      magick(
        [
          '-size',
          cut.width + 'x' + cut.height,
          '-depth',
          '8',
          'rgba:-',
          ...(reflect ? ['-flop'] : []),
          '-filter',
          'Lanczos',
          '-resize',
          outWidth + 'x' + outHeight + '!',
          '-background',
          'none',
          '-gravity',
          'NorthWest',
          '-extent',
          cell + 'x' + cell + '-' + x + '-' + y,
          '+repage',
          image,
        ],
        cut.pixels,
      );
      frames.push(image);
    }
  }
  const output = path.join(costume, 'santa-' + kind + '.webp');
  magick([
    'montage',
    ...frames,
    '-tile',
    '4x' + layout.length / 4,
    '-geometry',
    cell + 'x' + cell + '+0+0',
    '-background',
    'none',
    '-define',
    'webp:lossless=true',
    '-quality',
    '100',
    output,
  ]);
  // Decode and check the delivered atlas as the game will read it.
  const width = 4 * cell,
    height = (cell * layout.length) / 4;
  const decoded = magick([output, '-depth', '8', 'rgba:-']);
  assert.equal(decoded.length, width * height * 4);
  const evidence = [];
  for (const [i, pose] of layout.entries()) {
    const x = (i % 4) * cell,
      y = Math.floor(i / 4) * cell;
    const bounds = getBounds(decoded, width, height, [x, y, x + cell, y + cell], 32);
    assert(
      bounds.left > x &&
        bounds.top > y &&
        bounds.left + bounds.width < x + cell &&
        bounds.top + bounds.height < y + cell,
      'Atlas edge touched',
    );
    if (kind !== 'flip')
      assert(
        Math.abs(bounds.top + bounds.height - y - 1 - pose[3]) <= 2,
        'Lost grounded or palm registration',
      );
    evidence.push([bounds.left - x, bounds.top - y, bounds.width, bounds.height]);
  }
  console.log(kind, evidence.length + ' registered painted poses', JSON.stringify(evidence));
}
try {
  for (const kind of ['run', 'flip', 'board']) bake(kind);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
