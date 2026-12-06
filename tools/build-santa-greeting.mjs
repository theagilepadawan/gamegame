// Pack the dedicated seasonal title greeting from its native RGBA paintings.
// Requires Node 20+ and ImageMagick 7. Gameplay atlases are independent.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const wardrobe = fileURLToPath(new URL('../assets/oslo-christmas/', import.meta.url));
const cell = 512;
const anchorX = 256;
const soleY = 475;
const figureHeight = 450;
const paint = (args, input) => execFileSync('magick', args, { input, maxBuffer: 48 * 1024 * 1024 });

function registerPose(cut, masterCell) {
  let left = masterCell,
    top = masterCell,
    right = 0,
    bottom = 0;
  for (let y = 0; y < masterCell; y++) {
    for (let x = 0; x < masterCell; x++) {
      const i = 4 * (y * masterCell + x);
      // Softly remove very faint transparent matte from the generated PNG.
      cut[i + 3] = Math.round((Math.max(0, cut[i + 3] - 28) * 255) / 227);
      if (cut[i + 3] < 16) continue;
      left = Math.min(left, x);
      right = Math.max(right, x);
      top = Math.min(top, y);
      bottom = Math.max(bottom, y);
    }
  }
  assert(bottom - top > 0.8 * masterCell, 'Missing full-body title pose');

  // Align the boot span independently of the moving arm and outstretched hand.
  let firstBoot = masterCell,
    lastBoot = 0;
  for (let y = bottom - 16; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      if (cut[4 * (y * masterCell + x) + 3] < 128) continue;
      firstBoot = Math.min(firstBoot, x);
      lastBoot = Math.max(lastBoot, x);
    }
  }
  assert(lastBoot > firstBoot);
  const bootCentre = (firstBoot + lastBoot + 1) / 2;
  const height = bottom - top + 1;
  const width = right - left + 1;
  const scale = figureHeight / height;
  const targetWidth = Math.round(width * scale);
  const targetX = Math.round(anchorX - (bootCentre - left) * scale);
  const targetY = soleY + 1 - figureHeight;
  assert(targetX > 0 && targetX + targetWidth < cell);
  return paint(
    [
      '-size',
      masterCell + 'x' + masterCell,
      '-depth',
      '8',
      'rgba:-',
      '-crop',
      width + 'x' + height + '+' + left + '+' + top,
      '+repage',
      '-filter',
      'Lanczos',
      '-resize',
      targetWidth + 'x' + figureHeight + '!',
      '-background',
      'none',
      '-gravity',
      'NorthWest',
      '-extent',
      cell + 'x' + cell + '-' + targetX + '-' + targetY,
      '+repage',
      '-depth',
      '8',
      'rgba:-',
    ],
    cut,
  );
}

function readPoses(filename) {
  const source = path.join(wardrobe, 'masters/title', filename);
  const [width, height] = paint(['identify', '-format', '%w %h', source]).toString().split(' ').map(Number);
  assert(width === height && width % 2 === 0, 'Source must have a 2 × 2 pose grid');
  const masterCell = width / 2;
  const pixels = paint([source, '-alpha', 'on', '-depth', '8', 'rgba:-']);
  return [0, 1, 2, 3].map((index) => {
    const sourceX = (index % 2) * masterCell;
    const sourceY = Math.floor(index / 2) * masterCell;
    const cut = Buffer.alloc(4 * masterCell * masterCell);
    for (let y = 0; y < masterCell; y++) {
      const start = 4 * ((sourceY + y) * width + sourceX);
      pixels.copy(cut, 4 * y * masterCell, start, start + 4 * masterCell);
    }
    return registerPose(cut, masterCell);
  });
}

const poses = [...readPoses('welcome.png'), ...readPoses('salute.png')];
const lowerBody = poses[0];
const atlasWidth = cell * 4;
const atlasHeight = cell * 2;
const atlas = Buffer.alloc(4 * atlasWidth * atlasHeight);
for (const [frame, pose] of poses.entries()) {
  // The performer stays planted. Lock both boots and trouser folds to the
  // first painting and feather the transition across the upper trousers.
  for (let y = 312; y < 326; y++) {
    const weight = (y - 312) / 14;
    for (let x = 0; x < cell; x++) {
      const i = 4 * (y * cell + x);
      const moving = (1 - weight) * pose[i + 3],
        fixed = weight * lowerBody[i + 3];
      if (moving + fixed === 0) continue;
      for (let c = 0; c < 3; c++) {
        pose[i + c] = Math.round((moving * pose[i + c] + fixed * lowerBody[i + c]) / (moving + fixed));
      }
      pose[i + 3] = Math.round(moving + fixed);
    }
  }
  lowerBody.copy(pose, 326 * cell * 4, 326 * cell * 4);
  for (let y = 0; y < cell; y++) {
    const dest = 4 * (((frame >> 2) * cell + y) * atlasWidth + (frame % 4) * cell);
    pose.copy(atlas, dest, y * cell * 4, (y + 1) * cell * 4);
  }
}

const output = path.join(wardrobe, 'santa-greeting.webp');
paint(
  [
    '-size',
    atlasWidth + 'x' + atlasHeight,
    '-depth',
    '8',
    'rgba:-',
    '-define',
    'webp:lossless=true',
    '-quality',
    '100',
    output,
  ],
  atlas,
);
const decoded = paint([output, '-depth', '8', 'rgba:-']);
assert.equal(decoded.length, atlas.length);
for (let frame = 0; frame < poses.length; frame++) {
  let bottom = 0,
    changed = 0;
  for (let y = 0; y < cell; y++) {
    for (let x = 0; x < cell; x++) {
      const i = 4 * (((frame >> 2) * cell + y) * atlasWidth + (frame % 4) * cell + x);
      const j = 4 * (y * cell + x);
      const a = decoded[i + 3];
      if (a > 32) bottom = y;
      if (y >= 326 && a > 0) assert.equal(decoded.readUInt32LE(i), lowerBody.readUInt32LE(j));
      if (frame && y < 312 && x > 245 && Math.abs(a - poses[frame - 1][j + 3]) > 128) changed++;
    }
  }
  assert.equal(bottom, soleY, 'Boot contact must remain planted');
  if (frame) assert(changed > 20, 'Greeting pose repeated');
}
console.log('santa-greeting.webp: eight distinct 512 × 512 title poses; planted RGBA pixels verified.');
