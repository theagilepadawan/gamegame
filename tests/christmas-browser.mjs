import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import http from 'node:http';
import {chromium} from 'playwright';

const url = new URL(process.env.TEST_URL || 'http://127.0.0.1:4181/');
const output = process.env.CAPTURE_DIR || 'review/oslo';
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
    hits: [], clearances: [], quips: [], jumps: 0, slides: 0, supported: false, actualJump: false,
    actualSlide: false, double: false, triple: false, actors: [], obstacles: run.obstacles.length,
  };
  function key(code, down) {
    if (pressed.has(code) === down) return;
    if (down) pressed.add(code); else pressed.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code, bubbles: true}));
  }
  const scanned = new Set(), slides = new Set();
  const ticker = document.querySelector('#ticker-text');
  const observer = new MutationObserver(() => {
    if (q !== run || run.won || run.dead) return observer.disconnect();
    const box = ticker.getBoundingClientRect(), style = getComputedStyle(ticker);
    stats.quips.push({text: ticker.textContent, speaker: document.querySelector('#ticker > span').textContent.trim(), time: run.chapterTime, cleared: run.cleared,
      visible: box.width > 0 && box.height > 0 && box.y < innerHeight && box.bottom > 0 && style.visibility !== 'hidden',
      fontPixels: parseFloat(style.fontSize)});
  });
  observer.observe(ticker, {childList: true, subtree: true, characterData: true});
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
    const count = LR_OSLO.count, snow2d = LR_OSLO.snow2d;
    window.qaSnowLayer = visible => {
      LR_OSLO.count = visible ? count : () => 0;
      LR_OSLO.snow2d = visible ? snow2d : () => {};
      vu();
    };
    window.qaResume = () => {
      LR_OSLO.count = count; LR_OSLO.snow2d = snow2d;
      window.requestAnimationFrame = next;
      au = performance.now(); next(Ku);
      delete window.qaSnowLayer; delete window.qaResume;
    };
    return {count: longRun.environment.active.snow, renderer: longRun.renderer,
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
    return {renderer: live.renderer, flakes: live.count, ...pixels};
  } finally { await page.evaluate(() => qaResume()); }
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
    const samples = [];
    const checkpoint = async (seconds, name) => {
      await page.waitForFunction(t => q.dead || q.chapterTime >= t, seconds, {polling: 100});
      const state = await page.evaluate(() => ({
        dead: q.dead, cause: q.cause, time: q.chapterTime, performance: longRun.performance,
      }));
      assert.equal(state.dead, false, JSON.stringify(state));
      samples.push(state);
      if (name) await page.screenshot({path: output + '/Oslo-v129-' + name + '.png'});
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
    await checkpoint(35.2, mobile ? 'mobile' : 'city-hall');
    await checkpoint(54);
    await page.waitForFunction(() => q.dead || (q.won && LR_FINISH.actor(q, ni)?.depth > .32), null, {polling: 50});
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
    if (!mobile) await page.screenshot({path: output + '/Oslo-v129-bankplassen.png'});
    await page.waitForFunction(() => longRun.state === 'over');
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
    for (const [i, text] of ['We value these at cost until someone opens them.', 'Facilities said they could lower our overheads.'].entries()) {
      const quip = result.quips.find(item => item.text.includes(text));
      assert.ok(quip?.visible && quip.speaker === 'GRETE' && quip.fontPixels >= 10 && quip.cleared === i + 1, 'Readable commentary after the relevant clear: ' + text);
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
    return {profile, documentSha256, textures, result, samples, snow, touchPassage, panelSweep, arrival, missedSlide, keptStorySave: true, pageErrors: errors};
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
