import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import http from 'node:http';
import {chromium} from 'playwright';

const url = new URL(process.env.TEST_URL || 'http://127.0.0.1:4181/');
const output = process.env.CAPTURE_DIR || 'review/oslo';
const winterScenery = process.env.CAPTURE_V130 === '1';
const shotName = scene => 'Oslo-v' + (winterScenery ? '130' : '129') + '-' + scene + '.png';
const standalone = url.pathname.endsWith('.html') && !url.pathname.endsWith('/index.html');
const profiles = [
  {name: 'desktop', width: 1280, height: 720, runner: 'nicolai'},
  {name: 'mobile', width: 740, height: 360, runner: 'trond'},
];
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader'],
});
await mkdir(output, {recursive: true});
const reports = [];
// Approved six-tile city painting in the v1.29 release, commit edbc3ef.
const approvedPanorama = [
  "592f1367df93607f2bfe1ee9e4f0a1c9e73f32f666e7b324d6d5be28f71099fa",
  "f315b59c2b7b62e1a3c97af4f1e20fca96547d7647810aa17ec17e9077a857f9",
  "256f5cd8d6391da7e6851bbb9e4f41e5a7140c83663c3ac8c37fb9d36a626008",
  "f316af19477b1075603e6991241bd8187f72c720fe785f160e932c601925bde2",
  "66a0a587872fb18a6a50589637a4dba737d98653008b784e4ede1b4423edd208",
  "3b797f68e41a944a5087547889cf12dcae923fd8dc6c7ccf5f9910893c944d6c"
];
const expectedTextures = {};
for (const [key, name] of Object.entries({runner: 'santa-run', flip: 'santa-flip', board: 'santa-board'})) {
  const source = await readFile(new URL('../assets/oslo-christmas/' + name + '.webp', import.meta.url));
  expectedTextures[key] = createHash('sha256').update(source).digest('hex');
}

// Feed the normal keyboard controls at physics-tick precision. No edits to the
// runner's position, course, collision shapes, shields, timer or finish flags.
function attachDriver({slideUnder = true, touchFirstArch = false} = {}) {
  const run = q;
  const step = run.step.bind(run);
  const hit = run.hit.bind(run);
  const pressed = new Set();
  const planned = new Set();
  const firstArch = run.obstacles.find(o => o.type === 'high');
  let chainJumps = 0, doubleJump = 0;
  const stats = window.osloProbe = {
    hits: [], clearances: [], jumps: 0, slides: 0, supported: false, actualJump: false,
    actualSlide: false, double: false, triple: false, actors: [], obstacles: run.obstacles.length,
  };
  function key(code, down) {
    if (pressed.has(code) === down) return;
    if (down) pressed.add(code); else pressed.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code, bubbles: true}));
  }
  const scanned = new Set(), slides = new Set();
  run.hit = function (cause) {
    const body = this.bodyBox();
    const hazard = this.obstacles.find(o => Pe(body, LR_HAZARDS.body(o, this.x)));
    stats.hits.push({cause, type: hazard?.type, sliding: this.sliding, time: this.chapterTime});
    return hit(cause);
  };
  run.step = function (dt, slide) {
    const obstacle = this.obstacles.find(o => o.active !== false && o.x + o.w >= this.x - 24);
    const ahead = obstacle ? obstacle.x - this.x : Infinity;
    const jump = obstacle?.type === 'low' && ahead <= 82 && this.grounded && !planned.has(obstacle);
    if (this.grounded && chainJumps < 3) {
      chainJumps++;
      key('Space', true);
    } else if (this.grounded && this.chapterTime >= 26 && doubleJump === 0) {
      doubleJump = 1;
      key('Space', true);
    } else if (!this.grounded && doubleJump === 1 && this.vy > -100) {
      doubleJump = 2;
      key('Space', false);
      key('Space', true);
    } else if (jump) {
      planned.add(obstacle);
      stats.jumps++;
      key('Space', true);
    } else if (this.vy >= 0) key('Space', false);
    const crouch = slideUnder && obstacle?.type === 'high' && ahead < 58;
    if (crouch && touchFirstArch && obstacle === firstArch) {
      // CDP delivers an actual held touch for this crossing.
      key('ArrowDown', false);
    } else key('ArrowDown', crouch);
    step(dt, slide);
    if (obstacle && obstacle.x < this.x && this.x < obstacle.x + obstacle.w) {
      if (obstacle.type === 'low' && !this.grounded) stats.actualJump = true;
      if (obstacle.type === 'high' && this.sliding) {
        stats.actualSlide = true;
        slides.add(obstacle);
        stats.slides = slides.size;
      }
    }
    // Draw the production prop and current sliding pose in the same world
    // coordinates on transparent surfaces. The visible runner must fit through
    // the center of every hanging decoration, including moving ones.
    if (this.sliding && obstacle?.type === 'high' && !scanned.has(obstacle)
        && this.x >= obstacle.x + obstacle.w / 2 && this.x <= obstacle.x + obstacle.w * .65) {
      scanned.add(obstacle);
      const surface = () => new OffscreenCanvas(Math.ceil(eA), Math.ceil(kA)).getContext('2d');
      const prop = surface(), runner = surface(), draw = prop.drawImage.bind(prop);
      const textures = [];
      prop.drawImage = (image, ...args) => {
        textures.push({width: image.naturalWidth || image.width, height: image.naturalHeight || image.height});
        draw(image, ...args);
      };
      LR_OSLO_PROPS.obstacle(prop, obstacle, this);
      const original = d;
      try { d = runner; MQ(this.x, this.y, 'slide', 0); } finally { d = original; }
      const start = Math.floor(obstacle.x + obstacle.w * .16), width = Math.floor(obstacle.w * .68);
      const collision = LR_HAZARDS.body(obstacle, this.x);
      const top = Math.floor(collision.y - 25), height = Math.ceil(this.y - top);
      const propPixels = prop.getImageData(start, top, width, height).data;
      const runnerPixels = runner.getImageData(start, top, width, height).data;
      let overlap = 0, riderPixels = 0, beamBottom = -1, riderTop = height;
      for (let i = 3; i < propPixels.length; i += 4) {
        const row = Math.floor((i >>> 2) / width);
        if (runnerPixels[i] >= 128) { riderPixels++; riderTop = Math.min(riderTop, row); }
        if (propPixels[i] >= 128) {
          beamBottom = Math.max(beamBottom, row);
          if (runnerPixels[i] >= 128) overlap++;
        }
      }
      const underside = Math.ceil(collision.y + collision.h) + 2;
      const openPassage = prop.getImageData(Math.floor(obstacle.x), underside, Math.ceil(obstacle.w),
        Math.floor(this.floorY - underside)).data;
      let polesOrDecorations = 0;
      for (let i = 3; i < openPassage.length; i += 4) if (openPassage[i] >= 64) polesOrDecorations++;
      stats.clearances.push({label: obstacle.label, textures, overlap, riderPixels, polesOrDecorations,
        paintedBeam: beamBottom >= 0, visualClearance: riderTop - beamBottom - 1,
        physicsClearance: this.bodyBox().y - (collision.y + collision.h)});
    }
    if (this.flipAge >= 0) stats.double = true;
    if (this.superJumpAge >= 0) stats.triple = true;
    if (this.support !== null) stats.supported = true;
    if (this.won && ni >= 0) {
      const pose = LR_FINISH.actor(this, ni);
      if (pose && !stats.actors.includes(pose.action)) stats.actors.push(pose.action);
    }
  };
}

// Sweep the production projection at ten samples per game second. Each visible
// tile must meet the next on screen throughout every landmark reveal.
function inspectPan() {
  const seen = new Set(), joins = new Set();
  let largestGap = 0, maxVerticalDrift = 0, lastY;
  for (let i = 0; i <= 600; i++) {
    const panels = LR_OSLO.layout(i * 32, eA, kA);
    if (!panels.length) throw Error('No painted backdrop at sample ' + i);
    largestGap = Math.max(largestGap, panels[0].x, eA - panels.at(-1).x - panels.at(-1).width);
    for (const [index, panel] of panels.entries()) {
      seen.add(panel.image);
      if (index) {
        const previous = panels[index - 1];
        largestGap = Math.max(largestGap, panel.x - previous.x - previous.width);
        joins.add(panel.image);
      }
      if (lastY !== undefined) maxVerticalDrift = Math.max(maxVerticalDrift, Math.abs(panel.y - lastY));
      lastY = panel.y;
    }
  }
  return {samples: 601, paintedTiles: seen.size, joins: joins.size, largestGap, maxVerticalDrift};
}

// Compare a real composited game frame with the identical frame drawn without
// just the snowfall pass. The upper half avoids the HUD and any player poses.
async function inspectSnow(page) {
  const live = await page.evaluate(async () => {
    const next = window.requestAnimationFrame;
    window.requestAnimationFrame = callback => callback === Ku ? 0 : next(callback);
    await new Promise(resolve => next(() => next(resolve)));
    const count = LR_OSLO.count, snow2d = LR_OSLO.snow2d, skylineWeather = window.LR_OSLO_SKY?.draw;
    window.qaSnowLayer = visible => {
      LR_OSLO.count = visible ? count : () => 0;
      LR_OSLO.snow2d = visible ? snow2d : () => {};
      if (skylineWeather) LR_OSLO_SKY.draw = visible ? skylineWeather : () => {};
      vu();
    };
    window.qaResume = () => {
      LR_OSLO.count = count; LR_OSLO.snow2d = snow2d;
      if (skylineWeather) LR_OSLO_SKY.draw = skylineWeather;
      window.requestAnimationFrame = next;
      au = performance.now(); next(Ku);
      delete window.qaSnowLayer; delete window.qaResume;
    };
    return {count: longRun.environment.active.snow, renderer: longRun.renderer, skylineWeather: !!skylineWeather,
      clip: {x: 0, y: Math.round(innerHeight * .19), width: innerWidth, height: Math.floor(innerHeight * .39)}};
  });
  try {
    await page.evaluate(() => qaSnowLayer(true));
    const visible = await page.screenshot({clip: live.clip});
    await page.evaluate(() => qaSnowLayer(false));
    const clear = await page.screenshot({clip: live.clip});
    const pixels = await page.evaluate(async images => {
      const bitmaps = await Promise.all(images.map(async base64 => {
        const blob = new Blob([Uint8Array.from(atob(base64), c => c.charCodeAt(0))], {type: 'image/png'});
        return createImageBitmap(blob);
      }));
      const {width, height} = bitmaps[0];
      const pixels = bitmaps.map(bitmap => {
        const ctx = new OffscreenCanvas(width, height).getContext('2d');
        ctx.drawImage(bitmap, 0, 0); bitmap.close();
        return ctx.getImageData(0, 0, width, height).data;
      });
      const quarters = [0, 0, 0, 0];
      for (let i = 0; i < pixels[0].length; i += 4) {
        const brightening = (pixels[0][i] + pixels[0][i+1] + pixels[0][i+2])
          - (pixels[1][i] + pixels[1][i+1] + pixels[1][i+2]);
        if (brightening > 60) quarters[Math.floor(((i >>> 2) % width) * 4 / width)]++;
      }
      return {quarters, litFraction: quarters.reduce((a, b) => a + b, 0) / (width * height)};
    }, [visible.toString('base64'), clear.toString('base64')]);
    assert.ok(live.count > 0 && pixels.quarters.every(n => n >= 5), 'Snow is visibly drawn across the live viewport');
    assert.ok(pixels.litFraction >= .001, JSON.stringify(pixels));
    return {renderer: live.renderer, flakes: live.count, skylineWeatherIncluded: live.skylineWeather, ...pixels};
  } finally { await page.evaluate(() => qaResume()); }
}

// Read back the final building as the shipping compositor paints it. Work in
// the original 2172×724 Bankplassen panel coordinates so measurements do not
// depend on the phone's CSS pixel size or the live camera zoom.
async function inspectDoors(reference) {
  const bankX = 3972, originX = 1200, originY = 310;
  const canvas = new OffscreenCanvas(470, 320);
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  const distance = 60 * 320, view = LR_OSLO.projection(distance, eA, kA);
  ctx.setTransform(1 / view.scale, 0, 0, 1 / view.scale,
    -view.x / view.scale - bankX - originX, -view.y / view.scale - originY);
  LR_OSLO.backdrop2d(ctx, eA, kA, distance);
  LR_OSLO.venue(ctx, eA, kA, distance);
  const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  function pixel(x, y, channel) {
    return rgba[4 * ((y - originY) * canvas.width + x - originX) + channel];
  }
  function medianStone(x, y) {
    return [0, 1, 2].map(channel => {
      const values = [];
      for (let row = y - 6; row <= y + 6; row++) {
        for (let col = x - 6; col <= x + 6; col++) values.push(pixel(col, row, channel));
      }
      return values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
    });
  }
  function strongestEdge(axis, expected, start, end) {
    let coordinate = expected, strength = -1;
    for (let pos = expected - 5; pos <= expected + 5; pos++) {
      let score = 0;
      for (let i = start; i <= end; i++) {
        for (let c = 0; c < 3; c++) {
          const delta = axis === 'x' ? pixel(pos - 1, i, c) - pixel(pos + 1, i, c)
            : pixel(i, pos - 1, c) - pixel(i, pos + 1, c);
          score += Math.abs(delta);
        }
      }
      if (score > strength) { strength = score; coordinate = pos; }
    }
    return {coordinate, meanContrast: +(strength / (3 * (end - start + 1))).toFixed(1)};
  }
  function measure(left) {
    const edges = {left: strongestEdge('x', left, 536, 597), right: strongestEdge('x', left + 74, 536, 597),
      top: strongestEdge('y', 521, left + 8, left + 65), bottom: strongestEdge('y', 615, left + 8, left + 65),
      plaqueTop: strongestEdge('y', 501, left + 8, left + 65)};
    return {edges, width: edges.right.coordinate - edges.left.coordinate,
      height: edges.bottom.coordinate - edges.top.coordinate,
      plaqueHeight: edges.top.coordinate - edges.plaqueTop.coordinate};
  }
  // Fit each independently painted door and sign from the approved reference
  // to actual composited pixels. Competing widths and heights give an image-
  // based size estimate without depending on the drawing code's declared box.
  const master = await createImageBitmap(await (await fetch(reference)).blob());
  function fit(box, x, y, width, height) {
    const template = new OffscreenCanvas(width, height).getContext('2d');
    template.drawImage(master, ...box, 0, 0, width, height);
    const referencePixels = template.getImageData(0, 0, width, height).data;
    const samples = [];
    for (let row = 1; row < height - 1; row += 2) {
      for (let col = 1; col < width - 1; col += 2) {
        const i = 4 * (row * width + col);
        samples.push([col / width, row / height, referencePixels[i], referencePixels[i+1], referencePixels[i+2]]);
      }
    }
    let best = {meanError: Infinity};
    for (let w = width - 5; w <= width + 5; w++) {
      for (let h = height - 5; h <= height + 5; h++) {
        let error = 0;
        for (const [u, v, r, g, b] of samples) {
          const px = x + Math.round(u * w), py = y + Math.round(v * h);
          error += Math.abs(r - pixel(px, py, 0)) + Math.abs(g - pixel(px, py, 1)) + Math.abs(b - pixel(px, py, 2));
        }
        const meanError = error / (samples.length * 3);
        if (meanError < best.meanError) best = {width: w, height: h, meanError};
      }
    }
    best.meanError = +best.meanError.toFixed(2);
    return best;
  }
  const match = {
    left: fit([446,648,247,310], 1338,521,74,94), right: fit([846,648,252,310], 1456,521,74,94),
    leftSign: fit([444,603,251,44], 1337,501,76,20), rightSign: fit([844,603,257,44], 1455,501,76,20)
  };
  master.close();
  return {left: measure(1338), right: measure(1456), match,
    stone: [medianStone(1396, 418), medianStone(1425, 475)]};
}

function storySave() {
  return {
    chapters: LR_CH.order.map(id => [id, LR_CH.completed(id)]),
    endless: LR_CH.endlessUnlocked(), trond: LR_RUN.unlocked(),
  };
}

async function play(profile) {
  const mobile = profile.name === 'mobile';
  const context = await browser.newContext({
    viewport: {width: profile.width, height: profile.height},
    hasTouch: mobile, isMobile: mobile,
  });
  if (mobile) {
    await context.addInitScript(() => {
      localStorage.setItem('lr.runner.trond', '1');
      localStorage.setItem('lr.chapters.done', '["opening"]');
    });
  }
  const page = await context.newPage();
  page.setDefaultTimeout(120000);
  const errors = [], requests = new Set();
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (/^https?:/.test(r.url())) requests.add(r.url()); });
  const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
  let documentServer, navigationUrl = url.href;
  try {
    let documentSha256;
    if (standalone) {
      // Host the verified bytes alone. The full release is too large for a
      // single DevTools interception message; Chromium streams it over HTTP.
      const response = await fetch(url.href);
      assert.equal(response.status, 200);
      const documentBytes = Buffer.from(await response.arrayBuffer());
      documentSha256 = createHash('sha256').update(documentBytes).digest('hex');
      if (process.env.EXPECTED_SHA256) assert.equal(documentSha256, process.env.EXPECTED_SHA256);
      documentServer = http.createServer((request, response) => {
        if (request.url !== '/game.html') { response.writeHead(404); response.end(); return; }
        response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'content-length': documentBytes.length});
        response.end(documentBytes);
      });
      await new Promise((resolve, reject) => {
        documentServer.once('error', reject);
        documentServer.listen(0, '127.0.0.1', resolve);
      });
      navigationUrl = 'http://127.0.0.1:' + documentServer.address().port + '/game.html';
    }
    await page.goto(navigationUrl, {waitUntil: 'load'});
    await page.waitForFunction(() => window.longRun?.environment.ready && !document.querySelector('#splash') && !document.querySelector('#start').disabled);
    await activate('[data-character="' + profile.runner + '"]');
    const saved = await page.evaluate(storySave);
    await activate('[data-mode="oslo"]');
    await activate('#start');
    const waitForOslo = () => page.waitForFunction(() => longRun.state === 'playing' && q?.districtId === 'oslo');
    await waitForOslo();
    assert.equal(await page.evaluate(() => q.character), 'nicolai');
    const textures = await page.evaluate(async () => {
      if (si !== LR_OSLO.images.runner || ng !== LR_OSLO.images.flip) throw Error('The live runner uses a different atlas');
      const entries = await Promise.all(['runner', 'flip', 'board'].map(async key => {
        const image = LR_OSLO.images[key], bytes = await (await fetch(image.currentSrc || image.src)).arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        return [key, Array.from(new Uint8Array(digest), v => v.toString(16).padStart(2, '0')).join('')];
      }));
      return Object.fromEntries(entries);
    });
    assert.deepEqual(textures, expectedTextures);
    if (mobile) {
      await activate('#touch-jump');
      await page.waitForFunction(() => !q.grounded);
    }
    await page.evaluate(attachDriver, {touchFirstArch: mobile});
    const panelSweep = await page.evaluate(inspectPan);
    assert.equal(panelSweep.paintedTiles, 6);
    assert.equal(panelSweep.joins, 5);
    assert.ok(panelSweep.largestGap < 0.01, 'Continuous artwork covers the viewport');
    assert.equal(panelSweep.maxVerticalDrift, 0, 'The skyline never climbs with the runner');
    let panoramaSha256, venueEvidence, entranceGeometry;
    if (winterScenery) {
      panoramaSha256 = await page.evaluate(async () => {
        const inTravelOrder = new Set();
        for (let distance = 0; distance <= 19200; distance += 160) {
          for (const tile of LR_OSLO.layout(distance, eA, kA)) inTravelOrder.add(tile.image);
        }
        return Promise.all([...inTravelOrder].map(async image => {
          const bytes = await (await fetch(image.currentSrc || image.src)).arrayBuffer();
          const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
          return Array.from(hash, v => v.toString(16).padStart(2, '0')).join('');
        }));
      });
      assert.deepEqual(panoramaSha256, approvedPanorama, 'The actual scrolling panorama matches every original v1.29 tile');
      venueEvidence = await page.evaluate(() => {
        const canvas = new OffscreenCanvas(Math.round(eA), Math.round(kA));
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        return [0, 6.5, 14, 24, 30.85, 35.2, 42, 48.99, 49, 50.5, 54, 57, 60].map(seconds => {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          LR_OSLO.venue(ctx, eA, kA, seconds * 320);
          const rgba = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let painted = 0, left = canvas.width, right = -1, top = canvas.height, bottom = -1;
          for (let a = 3; a < rgba.length; a += 4) {
            if (!rgba[a]) continue;
            const x = (a >>> 2) % canvas.width, y = Math.floor((a >>> 2) / canvas.width);
            left = Math.min(left, x); right = Math.max(right, x);
            top = Math.min(top, y); bottom = Math.max(bottom, y); painted++;
          }
          const view = LR_OSLO.projection(seconds * 320, eA, kA);
          const nativeBounds = painted ? {left: (left - view.x) / view.scale, right: (right - view.x) / view.scale,
            top: (top - view.y) / view.scale, bottom: (bottom - view.y) / view.scale} : null;
          return {seconds, painted, nativeBounds};
        });
      });
      assert.ok(venueEvidence.filter(p => p.seconds <= 49).every(p => p.painted === 0),
        'No pixels from the office treatment appear during earlier phases');
      assert.ok(venueEvidence.at(-1).painted > 200, 'Office treatment is visible at the actual final destination');
      for (const sample of venueEvidence.filter(p => p.painted)) {
        const b = sample.nativeBounds;
        // Two-pixel tolerance covers world-to-device raster quantization.
        assert.ok(b.left >= 5180 && b.right <= 5631 && b.top >= 312 && b.bottom <= 622,
          'Paint must fit the existing office elevation: ' + JSON.stringify(sample));
      }
      const reference = await readFile(new URL('../assets/oslo/masters/venue/bankplassen-2.png', import.meta.url));
      entranceGeometry = await page.evaluate(inspectDoors, 'data:image/png;base64,' + reference.toString('base64'));
      const {left, right, stone, match} = entranceGeometry;
      for (const door of [left, right]) {
        assert.ok(Object.values(door.edges).every(edge => edge.meanContrast > 8), 'Independently visible door and plaque edges');
        assert.ok(Math.abs(door.width - 74) <= 7 && Math.abs(door.height - 94) <= 7, JSON.stringify(door));
      }
      assert.ok(Math.abs(left.width - right.width) <= 5 && Math.abs(left.height - right.height) <= 5,
        'The two painted doorways have the same proportions: ' + JSON.stringify(entranceGeometry));
      assert.ok(Math.abs(left.edges.plaqueTop.coordinate - right.edges.plaqueTop.coordinate) <= 3 &&
        Math.abs(left.plaqueHeight - right.plaqueHeight) <= 4, 'The plaques share a baseline and height');
      for (const [key, fit] of Object.entries(match)) {
        const sign = key.endsWith('Sign');
        assert.ok(fit.meanError < 12 && Math.abs(fit.width - (sign ? 76 : 74)) <= 1 &&
          Math.abs(fit.height - (sign ? 20 : 94)) <= 1, 'Rendered reference art dimensions: ' + JSON.stringify(match));
      }
      assert.ok(stone.every(([r, g, b]) => r - b >= 25 && r > g && g > b && r >= 135),
        'Both sun-facing stone samples are sandy beige: ' + JSON.stringify(stone));
    }
    const samples = [];
    const checkpoint = async (seconds, name) => {
      await page.waitForFunction(t => q.dead || q.chapterTime >= t, seconds, {polling: 100});
      const state = await page.evaluate(() => {
        const stage = document.querySelector('.stage').getBoundingClientRect();
        const track = document.querySelector('.chapter-track').getBoundingClientRect();
        const fill = document.querySelector('#chapter-progress').getBoundingClientRect();
        const ticker = document.querySelector('#ticker');
        return {dead: q.dead, cause: q.cause, time: q.chapterTime, performance: longRun.performance,
          tickerHidden: !ticker.getClientRects().length, tickerText: ticker.textContent.trim(),
          centeredBy: track.left + track.width / 2 - (stage.left + stage.width / 2),
          bottomGap: stage.bottom - track.bottom, progress: fill.width / track.width, expectedProgress: q.chapterProgress};
      });
      assert.equal(state.dead, false, JSON.stringify(state));
      assert.ok(state.tickerHidden && !state.tickerText, 'The seasonal HUD has no quote strip or text');
      assert.ok(Math.abs(state.centeredBy) <= 1 && state.bottomGap >= 0 && state.bottomGap <= profile.height * .09,
        'The chapter bar is centered at the bottom of the stage');
      assert.ok(Math.abs(state.progress - state.expectedProgress) < .015 && state.progress > (samples.at(-1)?.progress ?? 0),
        'The visible progress bar advances with the Christmas chapter');
      samples.push(state);
      if (name) await page.screenshot({path: output + '/' + shotName(name)});
      console.log(profile.name, state.time.toFixed(2), 'seconds', state.performance);
    };
    await checkpoint(6.5, mobile ? null : 'opera');
    const snow = await inspectSnow(page);
    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.waitForFunction(() => longRun.environment.active.snow === 0);
    await page.emulateMedia({reducedMotion: 'no-preference'});
    await page.waitForFunction(() => longRun.environment.active.snow > 0);
    snow.reducedMotionStopsLive = true;
    console.log(profile.name, 'visible snowfall', snow);
    let touchPassage;
    if (mobile) {
      const session = await context.newCDPSession(page);
      const button = await page.locator('#touch-slide').boundingBox();
      assert.ok(button && button.height >= 40 && button.width >= 40);
      await session.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [
        {x: button.x + button.width / 2, y: button.y + button.height / 2},
      ]});
      try {
        await page.waitForFunction(() => q.dead || (q.sliding && q.obstacles.some(o => o.type === 'high' && o.x < q.x && q.x < o.x + o.w)));
        touchPassage = await page.evaluate(() => ({sliding: q.sliding, dead: q.dead, time: q.chapterTime}));
        assert.ok(touchPassage.sliding && !touchPassage.dead);
        await page.waitForFunction(() => q.dead || q.cleared >= 2);
        assert.equal(await page.evaluate(() => q.dead), false);
      } finally {
        await session.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
        await session.detach();
      }
    }
    let flyby;
    if (winterScenery && !mobile) {
      await checkpoint(30.85, 'flyby');
      flyby = await page.evaluate(() => {
        const canvas = new OffscreenCanvas(Math.round(eA), Math.round(kA));
        const ctx = canvas.getContext('2d', {willReadFrequently: true});
        function paintedAt(seconds) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          LR_OSLO_SLEIGH.draw(ctx, eA, kA, seconds, false, seconds * 320);
          const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
          let painted = 0, left = canvas.width, right = 0, top = canvas.height, bottom = 0;
          for (let i = 3; i < pixels.length; i += 4) {
            if (pixels[i] < 96) continue;
            const x = (i >>> 2) % canvas.width, y = Math.floor((i >>> 2) / canvas.width);
            left = Math.min(left, x); right = Math.max(right, x);
            top = Math.min(top, y); bottom = Math.max(bottom, y); painted++;
          }
          return {painted, left, right, top, bottom};
        }
        return {chapterTime: q.chapterTime, visible: paintedAt(q.chapterTime),
          before: paintedAt(20).painted, after: paintedAt(40).painted};
      });
      assert.equal(flyby.before, 0); assert.equal(flyby.after, 0);
      assert.ok(flyby.visible.painted > 300 && flyby.visible.right - flyby.visible.left > 70,
        'A visible sleigh and team cross the skyline at the camera checkpoint');
    }
    await checkpoint(35.2, mobile ? 'mobile' : 'city-hall');
    await checkpoint(54);
    await page.waitForFunction(depth => q.dead || (q.won && LR_FINISH.actor(q, ni)?.depth > depth),
      winterScenery ? .43 : .32, {polling: 50});
    assert.equal(await page.evaluate(() => q.dead), false);
    const arrival = await page.evaluate(() => {
      const actor = LR_FINISH.actor(q, ni), door = LR_OSLO.entry(q);
      return {action: actor.action, phase: actor.phase, depth: actor.depth, scale: actor.scale,
        frame: actor.frame, x: actor.x, y: actor.y, door, floor: q.floorY};
    });
    assert.equal(arrival.action, 'walk');
    assert.equal(arrival.phase, 'inside');
    assert.ok(arrival.frame >= 4 && arrival.frame <= 11 && arrival.scale < 1 && arrival.y < arrival.floor);
    assert.ok(Math.abs(arrival.x - arrival.door.x) < 50);
    if (!mobile) await page.screenshot({path: output + '/' + shotName('bankplassen')});
    await page.waitForFunction(() => longRun.state === 'over');
    const greeting = page.getByRole('heading', {name: 'God jul!', exact: true});
    const greetingLayout = await greeting.evaluate(heading => {
      const firstWord = document.createRange();
      firstWord.selectNodeContents(heading.firstChild);
      const secondWord = heading.querySelector('span').getBoundingClientRect();
      return {lang: heading.lang, lineOffset: secondWord.top - firstWord.getBoundingClientRect().top,
        width: heading.scrollWidth, available: heading.clientWidth};
    });
    assert.equal(greetingLayout.lang, 'nb');
    assert.ok(Math.abs(greetingLayout.lineOffset) <= 1 && greetingLayout.width <= greetingLayout.available + 1,
      'The complete Norwegian greeting fits on one line');
    const result = await page.evaluate(() => ({...osloProbe, won: q.won, cleared: q.cleared, time: q.chapterTime, text: document.querySelector('#results').innerText}));
    assert.equal(result.won, true);
    assert.deepEqual(result.hits, []);
    assert.equal(result.clearances.length, result.slides);
    for (const c of result.clearances) {
      assert.ok(c.textures.length && c.paintedBeam && c.riderPixels > 50, 'Painted overhead and sliding Santa both present');
      assert.equal(c.polesOrDecorations, 0, c.label + ' paints into the underpass');
      assert.equal(c.overlap, 0, c.label + ' blocks the Santa slide silhouette');
      assert.ok(c.visualClearance > 2 && c.physicsClearance > 0, JSON.stringify(c));
    }
    assert.ok(result.double && result.triple, 'Exercised both airborne rotation animations');
    assert.ok(result.actualJump && result.actualSlide, 'Crossed hurdles airborne and garlands sliding');
    assert.ok(result.cleared >= result.obstacles && result.obstacles > 0, 'Cleared the complete authored course');
    assert.ok(samples.every(s => s.performance.samples >= 30), 'Sampled live animation frames');
    assert.deepEqual(await page.evaluate(storySave), saved);
    await activate('#restart');
    await waitForOslo();
    // Replay the same legal jumps but omit slides. The first suspended prop
    // must stop a standing player even though its center passage looks open.
    await page.evaluate(attachDriver, {slideUnder: false});
    await page.waitForFunction(() => q.dead && longRun.state === 'over');
    const missedSlide = await page.evaluate(() => ({won: q.won, cleared: q.cleared, hits: osloProbe.hits}));
    assert.equal(missedSlide.won, false);
    assert.ok(missedSlide.cleared > 0);
    assert.equal(missedSlide.hits[0]?.type, 'high');
    assert.equal(missedSlide.hits[0].sliding, false);
    await activate('#home');
    await page.waitForFunction(() => longRun.state === 'home');
    await activate('[data-mode="chapter"]');
    assert.equal(await page.evaluate(() => longRun.character), profile.runner);
    assert.deepEqual(await page.evaluate(storySave), saved);
    assert.deepEqual(errors, []);
    if (standalone) assert.deepEqual([...requests], [navigationUrl], 'Playable HTML loads entirely from its document');
    return {profile, documentSha256, textures, result, samples, snow, touchPassage, panelSweep, panoramaSha256, venueEvidence, entranceGeometry, arrival, flyby, missedSlide, keptStorySave: true, pageErrors: errors};
  } finally {
    await context.close();
    if (documentServer) await new Promise(resolve => documentServer.close(resolve));
  }
}

try {
  for (const profile of profiles) {
    if (process.env.PROFILE && process.env.PROFILE !== profile.name) continue;
    reports.push(await play(profile));
  }
  assert.ok(reports.length, 'A requested viewport was exercised');
  await writeFile(output + '/browser-verification.json', JSON.stringify({standalone, browser: browser.version(), reports}, null, 2) + '\n');
  console.log('PASS seasonal playthrough, collision control, finish entry, retry and profile preservation', reports.map(r => r.profile.name));
} finally { await browser.close(); }
