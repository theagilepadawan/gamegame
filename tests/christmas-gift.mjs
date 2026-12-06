import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import {chromium} from 'playwright';

const captureDir = process.env.CAPTURE_DIR || 'review/oslo-gift';
const htmlFile = process.env.STANDALONE_HTML;
const documentBytes = htmlFile ? await readFile(htmlFile) : null;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const gift = '#oslo-gift';
const button = '#oslo-open-gift';
const message = '#oslo-gift-code';
const expectedDigest = '1a91e68c4a4eb2377b02480f5b2650217d0fe2b8fe6544f7656c4d1e99237add';
let server, documentSha256;
let url = new URL('?mode=oslo', process.env.TEST_URL || 'http://127.0.0.1:4181/').href;
if (documentBytes) {
  documentSha256 = sha256(documentBytes);
  if (process.env.EXPECTED_SHA256) assert.equal(documentSha256, process.env.EXPECTED_SHA256);
  const entry = '/The-Long-Run-Christmas-in-Oslo.html';
  server = http.createServer((request, response) => {
    if (request.url !== entry) { response.writeHead(404); response.end(); return; }
    response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'content-length': documentBytes.length});
    response.end(documentBytes);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  url = 'http://127.0.0.1:' + server.address().port + entry;
}

await mkdir(captureDir, {recursive: true});
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--disable-dev-shm-usage', '--disable-gpu', '--disable-webgl', '--mute-audio']});

// Run the normal 120 Hz collision simulation between trusted Playwright input
// events. The game handles every jump, slide, collision, finish and menu.
function advance({label, offset, past, end, gameTime}) {
  const obstacle = label && q.obstacles.find(item => item.label === label);
  if (label && !obstacle) throw Error('Missing obstacle ' + label);
  const draw = vu, nextFrame = window.requestAnimationFrame;
  window.requestAnimationFrame = () => 0;
  vu = () => {};
  try {
    for (let frame = 0; frame < 10000; frame++) {
      if (longRun.state === 'over') break;
      if (!end && (q.dead || q.won)) break;
      if (gameTime !== undefined && q.chapterTime >= gameTime - 1e-6) break;
      if (obstacle && (past ? obstacle.x + obstacle.w < q.x - 16 : obstacle.x - q.x <= offset)) break;
      Ku(au + 1000 / 120);
    }
  } finally {
    vu = draw;
    window.requestAnimationFrame = nextFrame;
    au = performance.now();
  }
  if (longRun.state !== 'over') Vu();
  vu(true);
  return {state: longRun.state, time: q.chapterTime, dead: q.dead, cause: q.cause, won: q.won, cleared: q.cleared};
}

async function winDelivery(page, touch) {
  const {state, controls} = await page.evaluate(() => ({state: longRun.state,
    controls: q.obstacles.map(({label, type}) => ({label, type}))}));
  assert.equal(state, 'playing'); assert.equal(controls.length, 11);
  const cdp = touch ? await page.context().newCDPSession(page) : null;
  try {
    for (const {label, type} of controls) {
      const low = type === 'low';
      const before = await page.evaluate(advance, {label, offset: low ? 82 : 58});
      assert.ok(!before.dead, JSON.stringify(before));
      const key = low ? 'Space' : 'ArrowDown';
      if (touch) {
        const target = await page.locator(low ? '#touch-jump' : '#touch-slide').boundingBox();
        assert.ok(target && target.height >= 40 && target.width >= 40);
        await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [
          {x: target.x + target.width / 2, y: target.y + target.height / 2}]});
      } else await page.keyboard.down(key);
      const after = await page.evaluate(advance, {label, past: true});
      if (touch) await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []});
      else await page.keyboard.up(key);
      assert.ok(!after.dead, JSON.stringify(after));
    }
  } finally { if (cdp) await cdp.detach(); }
  const result = await page.evaluate(advance, {end: true});
  assert.ok(result.won && result.state === 'over' && result.cleared === controls.length, JSON.stringify(result));
  return {controls: touch ? 'touch' : 'keyboard', jumps: controls.filter(c => c.type === 'low').length,
    slides: controls.filter(c => c.type === 'high').length, cleared: result.cleared};
}

async function layout(page, opened) {
  const selectors = ['#result-heading', '#home', '#restart', opened ? message : button];
  const result = await page.evaluate(selectors => {
    const boxes = Object.fromEntries(selectors.map(sel => {
      const el = document.querySelector(sel), r = el.getBoundingClientRect();
      return [sel, {x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height,
        hit: el.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)), hitId: document.elementFromPoint(r.x + r.width/2,r.y+r.height/2)?.id}];
    }));
    return {width: innerWidth, height: innerHeight, boxes, heading: document.querySelector('#result-heading').innerText};
  }, selectors);
  assert.equal(result.heading, 'God jul!');
  for (const [sel, box] of Object.entries(result.boxes)) {
    assert.ok(box.width > 0 && box.height > 0 && box.x >= -1 && box.y >= -1 && box.right <= result.width + 1 && box.bottom <= result.height + 1, sel + ' ' + JSON.stringify(box));
    if ([button, '#home', '#restart'].includes(sel)) assert.ok(box.hit, 'Unobscured control ' + sel + ' ' + JSON.stringify(box));
  }
  const entries = Object.entries(result.boxes);
  for (let i = 0; i < entries.length; i++) for (let j = i + 1; j < entries.length; j++) {
    const [left, a] = entries[i], [right, b] = entries[j];
    assert.ok(Math.min(a.right, b.right) <= Math.max(a.x, b.x) + 1 || Math.min(a.bottom, b.bottom) <= Math.max(a.y, b.y) + 1, left + ' overlaps ' + right);
  }
  return result;
}

async function state(page) {
  return page.evaluate(() => {
    const box = document.getElementById('oslo-gift'), open = document.getElementById('oslo-open-gift'),
      code = document.getElementById('oslo-gift-code');
    return {hidden: box.hidden, opened: box.dataset.opened === 'true', expanded: open.getAttribute('aria-expanded'),
      codeLength: code.textContent.length, focus: document.activeElement.id,
      liveRegion: code.getAttribute('aria-live'), wordSelectable: getComputedStyle(code).userSelect};
  });
}

async function hiddenGift(page) {
  const s = await state(page);
  assert.ok(s.hidden && !s.opened && s.codeLength === 0 && s.expanded === 'false', 'Gift state resets outside an Oslo win');
}

async function readyResult(page, primary) {
  // The result presentation briefly holds input during its reveal.
  await page.waitForFunction(id => {
    const el = document.getElementById(id), r = el.getBoundingClientRect();
    return !document.querySelector('#results').inert && r.height > 0 &&
      el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
  }, primary, {timeout: 15000});
}

async function checkArt(page) {
  return page.evaluate(async () => {
    await document.fonts.ready;
    return Promise.all(['.oslo-gift-base', '.oslo-gift-lid'].map(async selector => {
      const css = getComputedStyle(document.querySelector(selector));
      const url = css.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/)?.[1];
      if (!url) throw Error('Missing package art on ' + selector);
      const im = new Image(); im.src = url; await im.decode();
      const bytes = await (await fetch(im.currentSrc)).arrayBuffer();
      const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
      return {layer: selector, width: im.naturalWidth, height: im.naturalHeight,
        sha256: Array.from(digest, n => n.toString(16).padStart(2, '0')).join('')};
    }));
  });
}

async function profile(name, width, height, touch) {
  const reduced = touch;
  const context = await browser.newContext({viewport: {width, height}, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: reduced ? 'reduce' : 'no-preference'});
  const page = await context.newPage(), requests = new Set(), errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => { if (/^https?:/.test(req.url())) requests.add(req.url()); });
  try {
    await page.goto(url, {waitUntil: 'load'});
    await page.waitForFunction(() => window.longRun?.state === 'home' && document.querySelector('#stage').dataset.playMode === 'oslo' && !document.querySelector('#splash') && !document.querySelector('#start').disabled);
    const activate = sel => touch ? page.locator(sel).tap() : page.locator(sel).click();
    const play = async sel => {
      await activate(sel);
      await page.waitForFunction(() => longRun.state === 'playing' && q.districtId === 'oslo' && LR_OSLO.ready());
      await hiddenGift(page);
    };
    const earn = async trigger => {
      await play(trigger);
      const r = await winDelivery(page, touch);
      await readyResult(page, 'oslo-open-gift');
      const s = await state(page);
      assert.ok(!s.hidden && !s.opened && s.expanded === 'false' && s.codeLength === 0);
      assert.equal(s.focus, 'oslo-open-gift', 'Initial result action is the present');
      assert.equal(s.liveRegion, 'polite');
      return r;
    };
    await hiddenGift(page);
    const route = await earn('#start'), art = await checkArt(page);
    const closedCopy = await page.locator('body').innerText();
    const closed = await layout(page, false);
    const motion = await page.locator('.oslo-gift-lid').evaluate(el => ({
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      duration: getComputedStyle(el).transitionDuration, original: getComputedStyle(el).transform}));
    assert.equal(motion.reduced, reduced);
    // Capture after the transient Now Playing card has finished its dwell.
    await page.waitForFunction(() => document.getElementById('now-playing')?.hidden !== false, null, {timeout: 9000});
    await page.mouse.move(width - 2, height - 2);
    await page.screenshot({path: path.join(captureDir, name + '-closed.jpg'), type: 'jpeg', quality: 96});
    let compactClosed, compactOpened;
    if (touch) {
      await page.setViewportSize({width: 568, height: 320});
      compactClosed = await layout(page, false);
    }
    const modes = touch ? ['touch'] : ['Enter', 'Space', 'pointer'];
    let opened, revealedUtf8Bytes, codePoints, embeddedContent;
    for (const [index, mode] of modes.entries()) {
      if (index) await earn('#restart');
      if (mode === 'pointer') {
        // A genuine click on the heading clears the keyboard outline on this
        // separate replay. The keyboard runs above verify default focus.
        await page.locator('#result-heading').click();
        await page.mouse.move(width - 2, height - 2);
        await page.waitForFunction(() => document.getElementById('now-playing')?.hidden !== false, null, {timeout: 9000});
        await page.screenshot({path: path.join(captureDir, name + '-closed.jpg'), type: 'jpeg', quality: 96});
      }
      if (mode === 'touch' || mode === 'pointer') await activate(button);
      else await page.keyboard.press(mode);
      await page.waitForFunction(sel => document.querySelector(sel)?.textContent.length > 0, message);
      const value = await page.locator(message).textContent();
      const utf8 = Buffer.from(value, 'utf8');
      assert.equal(sha256(utf8), expectedDigest, 'Exact revealed UTF-8 content');
      if (index === 0 && documentBytes) {
        assert.ok(!documentBytes.includes(utf8), 'The playable must omit the plain reward text');
        assert.ok(documentBytes.includes(utf8.toString('base64')), 'The playable must contain the Base64 representation');
        embeddedContent = {plainTextAbsent: true, base64Present: true};
      }
      assert.ok(!closedCopy.includes(value), 'The unopened result does not disclose the surprise');
      revealedUtf8Bytes = Buffer.byteLength(value); codePoints = [...value].length;
      const s = await state(page);
      assert.ok(s.opened && !s.hidden && s.expanded === 'true');
      assert.match(s.wordSelectable, /all|text/);
      const actual = await page.locator('.oslo-gift-lid').evaluate(async el => {
        const animations = el.getAnimations(); await Promise.all(animations.map(a => a.finished));
        return {count: animations.length, transform: getComputedStyle(el).transform};
      });
      if (reduced) assert.equal(actual.count, 0, 'Reduced motion reveals the result without animation');
      else assert.notEqual(actual.transform, motion.original, 'Opening moves the painted lid');
      if (!index) {
        if (touch) { compactOpened = await layout(page, true); await page.setViewportSize({width, height}); }
        opened = await layout(page, true);
        await page.screenshot({path: path.join(captureDir, name + '-opened.jpg'), type: 'jpeg', quality: 94});
      }
      await page.locator(button).focus();
      await page.keyboard.press('Space');
      assert.equal(await page.locator(message).textContent(), value, 'Repeated activation is idempotent');
      await page.keyboard.press('Tab');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'oslo-gift-code');
      assert.equal(sha256(Buffer.from(await page.evaluate(() => getSelection().toString()), 'utf8')), expectedDigest, 'Keyboard focus selects the code for copying');
    }
    // Decline a freshly earned gift, then lose an ordinary replay by standing
    // at the first trolley. Neither route should preserve the last reveal.
    await earn('#restart');
    await activate('#home');
    await page.waitForFunction(() => longRun.state === 'home'); await hiddenGift(page);
    await play('#start');
    const failure = await page.evaluate(advance, {end:true});
    assert.ok(failure.dead && !failure.won && failure.state === 'over');
    await readyResult(page, 'restart'); await hiddenGift(page);
    const failControls = await page.locator('#restart').isVisible() && await page.locator('#home').isVisible();
    assert.ok(failControls);
    assert.deepEqual(errors, []);
    if (htmlFile) assert.deepEqual([...requests], [url], 'All art and code come from the playable alone');
    return {profile: {name,width,height,touch,reduced}, route, art, closed, opened, compactClosed, compactOpened,
      activations: modes, codeDigest: expectedDigest, revealedUtf8Bytes, codePoints, exactCharacters: true, embeddedContent,
      hiddenUntilActivation: true, copySelection: true, replayResets: true, declineToMenu: true,
      failureHasNoGift: true, reducedMotionVerified: reduced, pageErrors: errors};
  } finally { await context.close(); }
}

async function newYorkControl() {
  const context = await browser.newContext({viewport: {width: 1440, height: 810}, reducedMotion: 'reduce'});
  await context.addInitScript(() => localStorage.setItem('lr.chapters.done', '["opening"]'));
  try {
    const page = await context.newPage();
    await page.goto(url);
    await page.waitForFunction(() => window.longRun?.state === 'home' && !document.querySelector('#splash') && !document.querySelector('#start').disabled);
    await page.locator('[data-mode="chapter"]').click();
    await page.locator('#chapter-next').click();
    await page.waitForFunction(() => at === 'midtown');
    await page.locator('#start').click();
    await page.waitForFunction(() => longRun.state === 'playing' && q.districtId === 'midtown');
    await hiddenGift(page);
    // A profile that has finished Opening Bell can play Midtown from the map.
    // Normal jump/slide inputs complete its route and unlock Central Park.
    const presses = [[2.9, 3.7, 'Space'], [11.6, 12.7, 'ArrowDown'], [17.9, 18.7, 'Space'],
      [21.9, 23, 'ArrowDown'], [25.4, 26.2, 'Space'], [28, 29.1, 'ArrowDown'],
      [32, 32.8, 'Space'], [34.9, 36, 'ArrowDown'], [36.3, 37.1, 'Space']];
    for (const [begin, release, key] of presses) {
      await page.evaluate(advance, {gameTime: begin}); await page.keyboard.down(key);
      const r = await page.evaluate(advance, {gameTime: release}); await page.keyboard.up(key);
      assert.ok(!r.dead, 'Midtown control hit an obstacle');
    }
    const r = await page.evaluate(advance, {end: true});
    await readyResult(page, 'next-chapter'); await hiddenGift(page);
    assert.ok(r.won && r.state === 'over' && r.cleared === 14);
    assert.ok(await page.evaluate(() => LR_CH.completed('midtown') && document.activeElement.id === 'next-chapter'));
    return {district: 'midtown', won: true, cleared: r.cleared, keyboardInputs: presses.length,
      giftHidden: true, codeEmpty: true, nextChapterFocused: true, progressAwarded: true};
  } finally { await context.close(); }
}

try {
  const reports = [];
  for (const [name, width, height, touch] of [['desktop',1440,810,false],['phone',740,360,true]]) {
    if (process.env.PROFILE && process.env.PROFILE !== name) continue;
    reports.push(await profile(name, width, height, touch));
    console.log('PASS', name, 'earned gift, activation, exact content, retry and compact result layout');
  }
  const newYork = await newYorkControl();
  console.log('PASS New York route and result');
  await writeFile(path.join(captureDir,'Oslo-v131-gift-browser.json'), JSON.stringify({standalone: !!htmlFile,
    documentPath: htmlFile || null, documentSha256, chromium: browser.version(), reports, newYork}, null, 2) + '\n');
} finally { await browser.close(); if (server) await new Promise(resolve => server.close(resolve)); }
