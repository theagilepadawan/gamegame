// Bake the Oslo wardrobe onto the approved registered poses. All coordinates are
// in a 200-unit cell regardless of native atlas resolution. ImageMagick 7 reads
// and writes lossless pixels. Run with: node tools/build-santa.mjs
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const assets = fileURLToPath(new URL('../assets/', import.meta.url));
const wardrobe = path.join(assets, 'oslo-christmas');
const magick = (args, input) => execFileSync('magick', args, { input, maxBuffer: 96 * 1024 * 1024 });
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));
const soften = (x) => clamp(x, 0, 1);
const mix = (a, b, t) => a + (b - a) * t;

// Crown centre, angle and skull width. The hat fits the crown in every pose.
// Placket from collar to coat hem, then the two hand centres. Cuffs sit inside
// the original sleeves, leaving the underlying arm/leg occlusion intact.
// prettier-ignore
const run = [
  [[127,45,8,23],[124,66,109,109],[[64,102],[152,90]]],
  [[123,45,10,22],[120,66,111,105],[[122,98]]],
  [[115,55,12,23],[111,78,106,118],[[49,116],[141,95]]],
  [[131,45,9,22],[129,67,117,108],[[123,100]]],
  [[134,45,9,22],[132,66,118,108],[[79,105],[147,88]]],
  [[126,54,10,23],[124,77,112,115],[[67,109],[148,92]]],
  [[102,26,0,22],[104,50,107,106],[[101,84],[114,85]]],
  [[101,25,0,22],[101,48,104,106],[[100,85],[119,95]]],
  [[124,64,10,22],[120,86,111,114],[[52,99],[148,95]]],
  [[110,85,14,22],[104,106,98,134],[[43,127],[153,125]]],
  [[85,110,-3,23],[88,133,97,165],[[62,173],[154,126]]],
  [[89,118,-2,23],[91,140,101,172],[[67,174],[145,129]]],
];
// prettier-ignore
const spin = [
  [[106,41,0,26],[109,76,100,117],[[95,92],[134,101]]],
  [[133,52,28,25],[120,81,96,119],[[103,109],[117,117]]],
  [[153,84,76,24],[126,98,81,96],[[84,76],[81,106]]],
  [[146,136,117,25],[117,118,86,92],[[67,101],[76,116]]],
  [[103,160,182,25],[103,133,102,92],[[78,100],[120,100]]],
  [[54,130,250,25],[80,113,112,89],[[134,114],[128,124]]],
  [[54,63,-36,25],[66,89,88,124],[[84,116],[141,60]]],
  [[99,28,2,25],[100,60,93,97],[[88,80],[140,71]]],
];
// prettier-ignore
const boardingHeads = [[128,31,1,22],[109,30,0,21],[105,30,1,19],[101,30,0,19],
  [101,28,-2,18],[101,28,0,18],[102,28,1,18],[101,28,0,18],
  [102,29,0,18],[101,28,-1,18],[102,28,1,18],[102,28,0,18]];
// prettier-ignore
const board = [
  [[128,55,125,120],[[93,123],[149,112]]],
  [[108,54,108,122],[[124,120]]],
  [[104,53,100,122],[[130,122]]],
  [[100,53,100,122],[[69,119],[135,121]]],
  [[100,47,101,113],[[70,113],[135,113]]],
  [[100,47,100,113],[[72,113]]],
  [[102,47,101,113],[[73,113]]],
  [[102,47,102,113],[[75,112]]],
  [[102,48,102,113],[[75,112]]],
  [[101,48,101,113],[[76,112]]],
  [[102,48,101,112],[[74,111]]],
  [[102,48,101,112],[[76,111]]],
].map(([seam,hands],i) => [boardingHeads[i],seam,hands]);

// Maps diffuse luminance back into a dyed material while retaining folds,
// directional lighting, cloth weave and existing antialiased cutout pixels.
const velvet = [
  [26, 11, 22],
  [109, 21, 42],
  [184, 39, 50],
  [241, 92, 79],
];
const bootHide = [
  [21, 17, 24],
  [47, 32, 37],
  [79, 49, 48],
  [123, 79, 66],
];
const trousers = [
  [20, 15, 24],
  [55, 39, 51],
  [92, 63, 71],
  [132, 97, 95],
];
const gloves = [
  [25, 18, 23],
  [62, 39, 45],
  [99, 64, 61],
  [145, 105, 90],
];
const cream = [
  [91, 66, 63],
  [170, 146, 119],
  [229, 212, 181],
  [255, 245, 218],
];
const leather = [
  [23, 16, 21],
  [36, 25, 32],
  [53, 39, 42],
  [81, 62, 55],
];
const brass = [
  [85, 49, 32],
  [159, 104, 55],
  [218, 171, 92],
  [255, 222, 147],
];
function dye(rgb, stops, v, coverage = 1) {
  const t = clamp(v, 0, 0.9999) * 3,
    i = Math.floor(t);
  for (let c = 0; c < 3; c++) rgb[c] = mix(rgb[c], mix(stops[i][c], stops[i + 1][c], t - i), coverage);
}
function load(file, width, height) {
  return magick([file, '-resize', width + 'x' + height + '!', '-alpha', 'on', '-depth', '8', 'RGBA:-']);
}
// Boot tops follow each shin through the stride. In the folded jump the boot
// rotates with the ankle. Distances below use the axis of each leather shaft.
// prettier-ignore
const runBoots=[
  [[56,143,45,150],[132,150,139,167]],[[82,139,74,138],[98,151,86,169]],
  [[55,144,44,153],[137,154,145,166]],[[64,145,49,157],[133,149,138,169]],
  [[83,143,82,154],[70,148,54,163]],[[60,141,44,144],[137,154,144,168]],
  [[83,153,82,171],[109,152,112,171]],[[83,152,79,170],[110,152,113,170]],
  [[79,150,66,156],[93,135,102,152]],[[92,152,91,165],[105,153,100,166]],
  [[149,156,171,166],[107,162,126,167]],[[153,157,173,167],[111,168,131,171]]
];
// prettier-ignore
const flipBoots=[
  [[102,125,111,144],[124,119,134,137]],[[90,121,83,135],[105,120,104,136]],
  [[70,78,54,80],[71,94,53,92]],[[78,82,64,68],[92,73,74,61]],
  [[92,83,91,61],[106,83,108,62]],[[109,88,122,71],[116,96,136,79]],
  [[118,107,143,105],[119,88,143,93]],[[103,128,93,151],[123,130,112,149]]
];
// prettier-ignore
const boardBoots=[
  [[89,164,78,181],[130,166,130,184]],[[79,163,73,183],[115,163,115,183]],
  [[84,158,83,180],[111,163,109,184]],[[89,161,86,183],[108,162,109,184]],
  [[90,158,91,181],[108,160,106,181]],[[89,159,92,180],[107,156,106,175]],
  [[91,161,93,181],[111,154,107,172]],[[91,162,94,181],[108,154,104,173]],
  [[91,160,96,183],[106,154,105,172]],[[91,153,95,169],[105,161,104,183]],
  [[91,152,94,166],[106,162,106,182]],[[91,155,94,171],[107,162,106,184]]
];
function bootMaterial(rgb, axes, x, y, lum) {
  for (const [cx, cy, ax, ay] of axes) {
    const len = Math.hypot(ax - cx, ay - cy),
      ux = (ax - cx) / len,
      uy = (ay - cy) / len;
    const h = (x - cx) * ux + (y - cy) * uy,
      r = (x - cx) * uy - (y - cy) * ux;
    const edge = h + 0.017 * r * r;
    if (edge >= 0 && edge < len + 13 && Math.abs(r) < 9.8) {
      let shine = 0.1 + lum * 1.2 + 0.2 * Math.exp(-Math.pow((r + 2) / 2.3, 2));
      if (edge < 1.65) shine += 0.18;
      if (edge > 1.65 && edge < 2.7) shine -= 0.17;
      dye(rgb, bootHide, shine, soften(edge * 1.2));
      return;
    }
  }
}
// Filtering premultiplied colour prevents a dark fringe at the fur silhouette.
const capW = 256,
  capH = 128;
const cap = load(path.join(wardrobe, 'costume/santa-cap.png'), capW, capH);
function overCap(out, i, u, v) {
  if (u < 0 || v < 0 || u >= capW - 1 || v >= capH - 1) return;
  const x = Math.floor(u),
    y = Math.floor(v),
    fx = u - x,
    fy = v - y;
  const weights = [(1 - fx) * (1 - fy), fx * (1 - fy), (1 - fx) * fy, fx * fy];
  const coords = [y * capW + x, y * capW + x + 1, (y + 1) * capW + x, (y + 1) * capW + x + 1];
  const color = [0, 0, 0];
  let alpha = 0;
  for (let k = 0; k < 4; k++) {
    const j = 4 * coords[k],
      a = (weights[k] * cap[j + 3]) / 255;
    alpha += a;
    for (let c = 0; c < 3; c++) color[c] += cap[j + c] * a;
  }
  if (!alpha) return;
  const back = (out[i + 3] / 255) * (1 - alpha),
    combined = alpha + back;
  for (let c = 0; c < 3; c++) out[i + c] = Math.round((color[c] + out[i + c] * back) / combined);
  out[i + 3] = Math.round(combined * 255);
}
function verifyRegistration(file, original, cell, poses, name) {
  const width = 4 * cell;
  const height = (cell * poses.length) / 4;
  const output = load(file, width, height);
  let checked = 0;
  for (const [frame, [[hx, hy, degrees, skull]]] of poses.entries()) {
    const angle = (degrees * Math.PI) / 180;
    const originX = (frame % 4) * cell;
    const originY = Math.floor(frame / 4) * cell;
    let patch = 0;
    for (let y = 0; y < cell; y++) {
      for (let x = 0; x < cell; x++) {
        const i = 4 * ((originY + y) * width + originX + x);
        // The cap adds silhouette. No approved outline pixel can disappear.
        assert(output[i + 3] >= original[i + 3], 'lost silhouette in ' + name + ' frame ' + frame);
        if (name !== 'flip' && y >= cell * 0.75) {
          assert.equal(output[i + 3], original[i + 3], 'shifted foot in ' + name + ' frame ' + frame);
        }
        const rx = ((x + 0.5) * 200) / cell - hx;
        const ry = ((y + 0.5) * 200) / cell - hy;
        const px = (rx * Math.cos(angle) + ry * Math.sin(angle)) / skull;
        const py = (-rx * Math.sin(angle) + ry * Math.cos(angle)) / skull;
        if (original[i + 3] >= 250 && px >= -0.13 && px <= 0.32 && py >= 0.3 && py <= 0.58) {
          assert(
            output.readUInt32LE(i) === original.readUInt32LE(i),
            'changed face/hair in ' + name + ' frame ' + frame,
          );
          patch++;
        }
      }
    }
    assert(patch > 75, 'empty face/hair verification patch');
    checked += patch;
  }
  return checked;
}

function bake(name, input, cell, poses) {
  const w = cell * 4,
    h = (cell * poses.length) / 4;
  const out = load(path.join(assets, input), w, h);
  const original = Buffer.from(out);
  for (const [frame, [[hx, hy, deg, skull], [nx, ny, bx, by], hands]] of poses.entries()) {
    const originX = (frame % 4) * cell,
      originY = Math.floor(frame / 4) * cell;
    const angle = (deg * Math.PI) / 180,
      co = Math.cos(angle),
      si = Math.sin(angle);
    const length = Math.hypot(bx - nx, by - ny),
      dx = (bx - nx) / length,
      dy = (by - ny) / length;
    const hatW = skull * 1.45,
      lean = name === 'run' && frame < 6 ? Math.sin((frame * Math.PI) / 3) * 0.047 : 0;
    const rear = name === 'board' && frame >= 1;
    const boots = (name === 'run' ? runBoots : name === 'flip' ? flipBoots : boardBoots)[frame];
    for (let yy = 0; yy < cell; yy++)
      for (let xx = 0; xx < cell; xx++) {
        const x = ((xx + 0.5) * 200) / cell,
          y = ((yy + 0.5) * 200) / cell;
        const i = 4 * ((originY + yy) * w + originX + xx);
        const a = original[i + 3];
        const rx = x - hx,
          ry = y - hy,
          headX = rx * co + ry * si,
          headY = -rx * si + ry * co;
        const face =
          Math.pow(headX / (skull * 0.68), 2) + Math.pow((headY - skull * 0.43) / (skull * 0.76), 2) < 1;
        if (a) {
          const r = original[i],
            g = original[i + 1],
            b = original[i + 2],
            rgb = [r, g, b];
          const lum = (r * 0.25 + g * 0.52 + b * 0.23) / 255;
          const across = (x - nx) * dy - (y - ny) * dx,
            down = (x - nx) * dx + (y - ny) * dy;
          const hand = hands.reduce((best, [cx, cy]) => Math.min(best, Math.hypot(x - cx, y - cy)), 100);
          const blue = b > r * 0.98 && b > g * 0.95;
          const wool = blue && !(name !== 'flip' && down > length + 14 && hand > 13);
          const collar = blue && headY > skull * 0.72;
          if (wool && (!face || collar)) {
            // Align the shirt panel with the jacket in the front-facing poses.
            const light = lum > 0.46 ? 0.3 + lum * 0.45 : 0.14 + lum * 1.54;
            dye(rgb, velvet, light);
            const fur =
              0.55 + lum * 0.48 + 0.065 * Math.sin(xx * 1.76 + yy * 0.72) * Math.sin(yy * 1.12 - xx * 0.26);
            if (!rear && Math.abs(across) < 3.1 && down > 0 && down < length + 1) {
              dye(rgb, cream, fur, soften((3.1 - Math.abs(across)) / 0.7));
            }
            const cuff = soften((hand - 5.1) / 1.2) * soften((10.3 - hand) / 1.5);
            if (cuff > 0) dye(rgb, cream, fur, cuff);
            const halfWaist = rear ? 23 : 27;
            if (Math.abs(across + (rear ? 0 : 5.3)) < halfWaist) {
              const beltPos = length * 0.73 + 0.005 * across * across;
              const belt = soften((3.0 - Math.abs(down - beltPos)) / 0.65);
              if (belt > 0) {
                const edgeLight = Math.exp(-Math.pow((down - beltPos + 2.3) / 0.65, 2));
                const seamFade = soften((halfWaist - Math.abs(across + (rear ? 0 : 5.3))) / 2);
                dye(rgb, leather, 0.16 + lum * 0.84 + 0.22 * edgeLight, belt * seamFade);
                const edge = Math.max(Math.abs(across) / 4.1, Math.abs(down - beltPos) / 3.2);
                if (!rear && edge < 1.1 && edge > 0.52)
                  dye(rgb, brass, 0.62 + (0.17 * (beltPos - down)) / 3, belt);
              }
              // Follow the actual blue coat boundary in each pose. This keeps
              // the fur attached to its tails as they shift over the trousers.
              if (down > length * 0.84 && down < length + 13 && hand > 11) {
                const ahead = (3.3 * cell) / 200;
                const sy = originY + clamp(Math.round(yy + dy * ahead), 0, cell - 1);
                const sx = originX + clamp(Math.round(xx + dx * ahead), 0, cell - 1);
                const j = 4 * (sy * w + sx);
                const nextCloth =
                  original[j + 3] > 64 &&
                  original[j + 2] > original[j] * 0.98 &&
                  original[j + 2] > original[j + 1] * 0.95;
                if (!nextCloth) dye(rgb, cream, fur);
              }
            }
          } else if (!face && (blue || (r > g * 0.98 && r > b * 1.03))) {
            if (hand < 11) dye(rgb, gloves, 0.12 + lum * 0.83);
            else {
              dye(rgb, trousers, Math.min(0.9, lum * 1.12));
              bootMaterial(rgb, boots, x, y, lum);
            }
          }
          for (let c = 0; c < 3; c++) out[i + c] = Math.round(rgb[c]);
        }
        const u = (headX / hatW + 0.64) * capW;
        const v = (headY / ((hatW * capH) / capW) + 0.77 + Math.max(0, 0.5 - u / capW) * lean) * capH;
        overCap(out, i, u, v);
      }
  }
  const file = path.join(wardrobe, 'santa-' + name + '.webp');
  magick(
    ['-size', w + 'x' + h, '-depth', '8', 'RGBA:-', '-define', 'webp:lossless=true', '-quality', '100', file],
    out,
  );
  const checked = verifyRegistration(file, original, cell, poses, name);
  console.log(
    path.basename(file),
    w + '×' + h,
    poses.length + ' registered poses,',
    checked + ' matching face/hair samples',
  );
}
bake('run', 'original-27.webp', 512, run);
bake('flip', 'original-28.webp', 512, spin);
bake('board', 'boarding-v121/nicolai-board.webp', 362, board);
