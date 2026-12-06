import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, writeFile} from 'node:fs/promises';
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

// Feed the normal keyboard controls at physics-tick precision. No edits to the
// runner's position, course, collision shapes, shields, timer or finish flags.
function attachDriver() {
  const run = q;
  const step = run.step.bind(run);
  const hit = run.hit.bind(run);
  const pressed = new Set();
  const planned = new Set();
  let chainJumps = 0, doubleJump = 0;
  const stats = window.osloProbe = {
    hits: [], jumps: 0, slides: 0, supported: false, actualJump: false,
    actualSlide: false, double: false, triple: false, actors: [], obstacles: run.obstacles.length,
  };
  function key(code, down) {
    if (pressed.has(code) === down) return;
    if (down) pressed.add(code); else pressed.delete(code);
    window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code, bubbles: true}));
  }
  run.hit = function (cause) {
    stats.hits.push({cause, time: this.chapterTime});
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
    const crouch = obstacle?.type === 'high' && ahead < 58;
    if (crouch && !pressed.has('ArrowDown')) stats.slides++;
    key('ArrowDown', crouch);
    step(dt, slide);
    if (obstacle && obstacle.x < this.x && this.x < obstacle.x + obstacle.w) {
      if (obstacle.type === 'low' && !this.grounded) stats.actualJump = true;
      if (obstacle.type === 'high' && this.sliding) stats.actualSlide = true;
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
  try {
    let documentSha256;
    if (standalone) {
      // The compiled HTML exceeds Chromium's DevTools response-body cache.
      // Serve the exact downloaded bytes to this one navigation. Every runtime
      // request still goes through Chromium and is recorded below.
      const response = await fetch(url.href);
      assert.equal(response.status, 200);
      const documentBytes = Buffer.from(await response.arrayBuffer());
      documentSha256 = createHash('sha256').update(documentBytes).digest('hex');
      if (process.env.EXPECTED_SHA256) assert.equal(documentSha256, process.env.EXPECTED_SHA256);
      await page.route(url.href, route => route.fulfill({
        status: 200, contentType: 'text/html; charset=utf-8', body: documentBytes,
      }), {times: 1});
    }
    await page.goto(url.href, {waitUntil: 'load'});
    await page.waitForFunction(() => window.longRun?.environment.ready && !document.querySelector('#splash') && !document.querySelector('#start').disabled);
    await activate('[data-character="' + profile.runner + '"]');
    const saved = await page.evaluate(storySave);
    await activate('[data-mode="oslo"]');
    await activate('#start');
    const waitForOslo = () => page.waitForFunction(() => longRun.state === 'playing' && q?.districtId === 'oslo');
    await waitForOslo();
    assert.equal(await page.evaluate(() => q.character), 'nicolai');
    if (mobile) {
      await activate('#touch-jump');
      await page.waitForFunction(() => !q.grounded);
    }
    await page.evaluate(attachDriver);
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
      if (name) await page.screenshot({path: output + '/Oslo-v128-' + name + '.png'});
      console.log(profile.name, state.time.toFixed(2), 'seconds', state.performance);
    };
    await checkpoint(6.5, mobile ? null : 'opera');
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
    if (!mobile) await page.screenshot({path: output + '/Oslo-v128-bankplassen.png'});
    await page.waitForFunction(() => longRun.state === 'over');
    const result = await page.evaluate(() => ({...osloProbe, won: q.won, cleared: q.cleared, time: q.chapterTime, text: document.querySelector('#results').innerText}));
    assert.equal(result.won, true);
    assert.deepEqual(result.hits, []);
    assert.ok(result.double && result.triple, 'Exercised both airborne rotation animations');
    assert.ok(result.actualJump && result.actualSlide, 'Crossed hurdles airborne and garlands sliding');
    assert.ok(result.cleared >= result.obstacles && result.obstacles > 0, 'Cleared the complete authored course');
    assert.ok(samples.every(s => s.performance.samples >= 30), 'Sampled live animation frames');
    assert.deepEqual(await page.evaluate(storySave), saved);
    await activate('#restart');
    await waitForOslo();
    // Negative control. Standing still must lose to the first actual hazard.
    await page.waitForFunction(() => q.dead && longRun.state === 'over');
    assert.equal(await page.evaluate(() => q.won), false);
    await activate('#home');
    await page.waitForFunction(() => longRun.state === 'home');
    await activate('[data-mode="chapter"]');
    assert.equal(await page.evaluate(() => longRun.character), profile.runner);
    assert.deepEqual(await page.evaluate(storySave), saved);
    assert.deepEqual(errors, []);
    if (standalone) assert.deepEqual([...requests], [url.href], 'Playable HTML loads entirely from its document');
    return {profile, documentSha256, result, samples, panelSweep, arrival, idleRetryLost: true, keptStorySave: true, pageErrors: errors};
  } finally { await context.close(); }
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
