import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import http from 'node:http';
import {mkdir, readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {chromium} from 'playwright';

const out = process.env.CAPTURE_DIR || 'review/oslo-title';
const filename = 'The-Long-Run-Christmas-in-Oslo.html';
const chapterTitle = '’Twas the Night Before Christmas Earnings';
const sourceUrl = process.env.TEST_URL || 'http://127.0.0.1:4181/';
const standalone = !!process.env.STANDALONE_HTML;
let server, documentSha256, entryUrl = new URL('?mode=oslo', sourceUrl).href, canonicalUrl = sourceUrl;
if (standalone) {
  // These aliases reproduce the downloaded filename and the canonical game.
  // Serve the exact same HTML bytes, with no auxiliary assets available.
  const html = await readFile(process.env.STANDALONE_HTML);
  documentSha256 = createHash('sha256').update(html).digest('hex');
  if (process.env.EXPECTED_SHA256) assert.equal(documentSha256, process.env.EXPECTED_SHA256);
  server = http.createServer((request, response) => {
    if (!['/' + filename, '/index.html'].includes(new URL(request.url, 'http://localhost').pathname)) {
      response.writeHead(404); response.end(); return;
    }
    response.writeHead(200, {'content-type': 'text/html; charset=utf-8', 'content-length': html.length});
    response.end(html);
  });
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  const origin = 'http://127.0.0.1:' + server.address().port;
  entryUrl = origin + '/' + filename;
  canonicalUrl = origin + '/index.html';
}
await mkdir(out, {recursive: true});
const reports = [];
const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required']});

function readSnow() {
  const canvas = document.querySelector('canvas.oslo-menu-snow');
  const ctx = new OffscreenCanvas(240, 120).getContext('2d');
  ctx.drawImage(canvas, 0, 0, 240, 120);
  const data = ctx.getImageData(0, 0, 240, 120).data;
  let painted = 0, hash = 2166136261;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] >= 4) painted++;
    hash = Math.imul(hash ^ data[i], 16777619);
  }
  return {painted, hash: hash >>> 0};
}

async function open(page, url, mode) {
  await page.goto(url, {waitUntil: 'load'});
  await page.waitForFunction(mode => window.longRun?.state === 'home' && !document.querySelector('#splash') &&
    document.querySelector('#stage').dataset.playMode === mode && !document.querySelector('#start').disabled,
  mode, {timeout: 30000});
  if (mode === 'oslo') await page.locator('.oslo-cover[data-ready="true"]').waitFor({state: 'visible'});
}

const recordings = {
  'oslo-title': '4ad8003c0949469d2eee759084fc6e21784576e545e90c5e22e233d11c63ff36',
  title: 'c00d02e874e1ed0d387849055399abefeb07d45a93f2711b4188d8d44948ec72',
  oslo: '2a32d5ebfeefb6a8ab56d4b89a85a5f8ea4ad921d78b7fd124d21f01135378f9',
};
async function verifyRecording(page, key, verifyBytes = false) {
  await page.waitForFunction(key => {
    const game = key === 'oslo';
    const track = game ? SA.track : SA.musicTracks[key];
    return (game ? !SA.activeMusic && track.__lrKey === key : SA.activeMusic === key) &&
      SA.musicAudible && track.currentTime > .02 && track.readyState >= 2 &&
      [SA.track, ...Object.values(SA.musicTracks)].every(audio => audio === track || audio.paused);
  }, key, {timeout: 10000});
  if (!verifyBytes) return;
  const data = await page.evaluate(async key => {
    const track = key === 'oslo' ? SA.track : SA.musicTracks[key];
    const bytes = await (await fetch(track.currentSrc)).arrayBuffer();
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    return {duration: track.duration, loop: track.loop, sha256: Array.from(digest, n => n.toString(16).padStart(2, '0')).join('')};
  }, key);
  assert.equal(data.sha256, recordings[key], 'Decoded recording selected for ' + key);
  assert.ok(data.duration > 0 && data.loop);
  return data;
}

async function checkControls(page) {
  const headline = page.getByRole('heading', {name: chapterTitle, level: 1, exact: true});
  assert.ok(await headline.isVisible());
  assert.equal((await headline.innerText()).replace(/\s+/g, ' ').trim(), chapterTitle);
  assert.equal(await page.title(), chapterTitle + ' · The Long Run');
  assert.equal(await page.locator('[data-mode="oslo"]').textContent(), 'Christmas in Oslo');
  const fits = await headline.evaluate(title => {
    const menuTop = document.querySelector('#intro .mode-switch').getBoundingClientRect().top;
    return [...title.children].every(line => {
      const {top, left, right, bottom} = line.getBoundingClientRect();
      return top >= 0 && left >= 0 && right <= innerWidth && bottom <= menuTop;
    });
  });
  assert.ok(fits, 'Every title line fits above the menu');
  const boxes = await page.evaluate(() => {
    const selectors = ['#start', '#oslo-greet', '[data-mode="chapter"]', '[data-mode="oslo"]', '#sound'];
    return Object.fromEntries(selectors.map(selector => {
      const el = document.querySelector(selector), {x, y, width, height} = el.getBoundingClientRect();
      return [selector, {x, y, width, height, inside: x >= -.5 && y >= -.5 && x + width <= innerWidth + .5 && y + height <= innerHeight + .5,
        reachable: el.contains(document.elementFromPoint(x + width / 2, y + height / 2))}];
    }));
  });
  for (const [selector, box] of Object.entries(boxes)) assert.ok(box.reachable && box.inside, selector + ' ' + JSON.stringify(box));
  for (const selector of ['#start', '#oslo-greet']) assert.ok(boxes[selector].height >= 24 && boxes[selector].width >= 24, selector + ' touch target');
  return boxes;
}

async function portraitMenu() {
  const viewport = {width: 390, height: 844};
  const context = await browser.newContext({viewport, isMobile: true, hasTouch: true, deviceScaleFactor: 1});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await open(page, entryUrl, 'oslo');
    assert.equal(await page.locator('#rotate').isVisible(), false, 'Portrait visitors can use the winter title');
    const controls = await checkControls(page);
    await page.screenshot({path: join(out, 'portrait-layout.jpg'), type: 'jpeg', quality: 90});
    await page.locator('#oslo-greet').tap();
    await page.waitForFunction(() => document.querySelector('.oslo-cover').dataset.greeting === 'active');
    await page.locator('#start').tap();
    await page.waitForFunction(() => q?.districtId === 'oslo' && longRun.state !== 'home');
    assert.equal(await page.locator('#rotate').isVisible(), true, 'Running still uses the landscape orientation prompt');
    await page.setViewportSize({width: 844, height: 390});
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#rotate')).display === 'none');
    if (await page.evaluate(() => longRun.state === 'paused')) await page.locator('#resume').tap();
    await page.waitForFunction(() => longRun.state === 'playing' && q.distance > 10);
    await page.locator('#pause').tap();
    await page.locator('#quit').tap();
    await page.locator('#home').tap();
    await page.setViewportSize(viewport);
    await page.waitForFunction(() => longRun.state === 'home' && document.querySelector('#stage').dataset.playMode === 'oslo');
    assert.equal(await page.locator('#rotate').isVisible(), false);
    await checkControls(page);
    assert.deepEqual(errors, []);
    return {viewport, controls, titleInPortrait: true, runningRotatePrompt: true, landscapePlay: true, portraitReturn: true};
  } finally { await context.close(); }
}

async function exercise(name, viewport) {
  const mobile = name === 'mobile';
  const context = await browser.newContext({viewport, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: 1, reducedMotion: 'no-preference'});
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [], assets = new Set();
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', req => {
    if (/^https?:/.test(req.url()) && req.resourceType() !== 'document') assets.add(req.url());
  });
  const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
  const greet = async (key = 'Enter') => {
    const button = page.locator('#oslo-greet');
    if (mobile) await button.tap();
    else { await button.focus(); await page.keyboard.press(key); }
  };
  const greetingCaption = 'Ho, ho, ho!';
  const waitCaption = () => page.waitForFunction(text => {
    const c = document.querySelector('#oslo-greeting-caption');
    const style = getComputedStyle(c);
    return document.querySelector('.oslo-cover').dataset.greeting === 'active' && c.textContent.includes(text)
      && c.getBoundingClientRect().width > 0 && style.visibility !== 'hidden' && Number(style.opacity) > .6;
  }, greetingCaption);
  const idle = () => page.waitForFunction(() => document.querySelector('.oslo-cover').dataset.greeting !== 'active');
  try {
    await open(page, entryUrl, 'oslo');
    const controls = await checkControls(page);
    const accessibleName = await page.locator('#oslo-greet').getAttribute('aria-label') || await page.locator('#oslo-greet').innerText();
    assert.ok(accessibleName.trim());
    assert.equal(await page.locator('[data-mode="oslo"]').getAttribute('aria-pressed'), 'true');

    let compactControls;
    if (mobile) {
      await page.setViewportSize({width: 568, height: 320});
      await page.waitForTimeout(120);
      compactControls = await checkControls(page);
      await page.setViewportSize(viewport);
      await page.waitForTimeout(120);
    }
    const snowBefore = await page.evaluate(readSnow);
    await page.waitForTimeout(250);
    const snowAfter = await page.evaluate(readSnow);
    assert.ok(snowBefore.painted > 0 && snowAfter.painted > 0 && snowBefore.hash !== snowAfter.hash, 'Snow visibly moves on the title');

    await page.evaluate(() => {
      const runner = document.querySelector('.oslo-menu-runner');
      window.titlePoses = new Set([runner.dataset.pose]);
      new MutationObserver(() => titlePoses.add(runner.dataset.pose)).observe(runner, {attributes: true, attributeFilter: ['data-pose']});
    });
    await page.evaluate(() => {
      window.automaticLaughs = 0;
      SA.clips.laugh.addEventListener('play', () => { automaticLaughs++; }, {once: true});
    });
    const frameTiming = await page.evaluate(() => new Promise(resolve => {
      const intervals = [];
      let previous;
      function sample(now) {
        if (previous !== undefined) intervals.push(now - previous);
        previous = now;
        if (intervals.length < 90) return requestAnimationFrame(sample);
        const sorted = [...intervals].sort((a, b) => a - b);
        const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
        resolve({frames: intervals.length, fps: +(1000 / mean).toFixed(1), frameP95Ms: +sorted[Math.floor(intervals.length * .95)].toFixed(1)});
      }
      requestAnimationFrame(sample);
    }));
    await page.waitForFunction(() => [...titlePoses].some(p => Number(p) >= 2), null, {timeout: 15000});
    assert.equal(await page.evaluate(() => automaticLaughs), 0, 'An automatic wave is silent');
    await page.waitForFunction(() => document.querySelector('.oslo-menu-runner').dataset.pose === '0');
    await page.evaluate(() => titlePoses.clear());
    await greet();
    await waitCaption();
    await page.waitForFunction(() => SA.activeClip === SA.clips.laugh && !SA.clips.laugh.paused && SA.clips.laugh.currentTime > .02);
    await page.waitForFunction(() => Number(document.querySelector('.oslo-menu-runner').dataset.pose) >= 3);
    await page.screenshot({path: join(out, 'Oslo-v130-title-' + name + '.jpg'), type: 'jpeg', quality: 94});
    await idle();
    const score = {winterTitle: await verifyRecording(page, 'oslo-title', true)};
    assert.equal(await page.locator('#now-playing-title').textContent(), 'Jingle Jamboree');
    const poses = await page.evaluate(() => Array.from(titlePoses).filter(Boolean));
    assert.ok(poses.length >= 4, 'The greeting traversed authored poses: ' + poses);
    await greet('Space');
    await waitCaption();
    await page.waitForFunction(() => SA.activeClip === SA.clips.laugh && SA.clips.laugh.currentTime > .02);

    // Headless Chromium keeps its tabs visible. Deliver the same visibility
    // event and state observed by the title controller on a backgrounded tab.
    await page.evaluate(() => {
      Object.defineProperty(document, 'hidden', {value: true, configurable: true});
      Object.defineProperty(document, 'visibilityState', {value: 'hidden', configurable: true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(() => !SA.activeClip && SA.clips.laugh.paused, null, {polling: 40});
    await page.waitForTimeout(150);
    const hiddenSnow = await page.evaluate(readSnow);
    await page.waitForTimeout(180);
    assert.deepEqual(await page.evaluate(readSnow), hiddenSnow, 'Snow stops when the title is hidden');
    await page.evaluate(() => {
      delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange'));
    });

    await page.emulateMedia({reducedMotion: 'reduce'});
    await page.waitForFunction(() => document.querySelector('.oslo-menu-runner').dataset.pose === '0');
    await page.waitForTimeout(200);
    const reducedSnow = await page.evaluate(readSnow);
    await greet();
    await waitCaption();
    await page.waitForTimeout(240);
    assert.equal(await page.locator('.oslo-menu-runner').getAttribute('data-pose'), '0');
    assert.ok(reducedSnow.painted > 0);
    assert.deepEqual(await page.evaluate(readSnow), reducedSnow, 'Reduced motion keeps the snow still');
    await page.emulateMedia({reducedMotion: 'no-preference'});

    await activate('#start');
    await page.waitForFunction(() => longRun.state === 'playing' && q.districtId === 'oslo' && q.distance > 30);
    assert.equal(await page.locator('#oslo-greet').isVisible(), false);
    score.winterRun = await verifyRecording(page, 'oslo', true);
    if (mobile) await activate('#touch-jump'); else await page.keyboard.press('Space');
    await page.waitForFunction(() => !q.grounded && !q.dead);
    await activate('#pause');
    await activate('#quit');
    await page.waitForFunction(() => longRun.state === 'over');
    await activate('#home');
    await page.waitForFunction(() => longRun.state === 'home');
    await verifyRecording(page, 'oslo-title');
    await activate('[data-mode="chapter"]');
    score.storyTitle = await verifyRecording(page, 'title', true);
    await activate('[data-mode="oslo"]');
    await verifyRecording(page, 'oslo-title');
    await activate('#sound');
    const muted = () => page.waitForFunction(() => !SA.enabled && !SA.musicAudible &&
      [SA.track, ...Object.values(SA.musicTracks)].every(track => track.paused));
    await muted();
    await activate('[data-mode="chapter"]');
    await muted();
    await activate('[data-mode="oslo"]');
    await muted();
    await activate('#sound');
    await verifyRecording(page, 'oslo-title');
    score.returnToHome = true; score.tabSwitching = true; score.muteSurvivesSelection = true;
    await activate('[data-mode="chapter"]');
    await verifyRecording(page, 'title');
    assert.equal(await page.locator('#oslo-greet').isVisible(), false);
    const story = await page.evaluate(() => ({mode: document.querySelector('#stage').dataset.playMode,
      order: LR_CH.order, completed: LR_CH.order.filter(id => LR_CH.completed(id)), saved: localStorage.getItem('lr.home.mode')}));
    assert.equal(story.mode, 'chapter'); assert.equal(story.saved, 'chapter');
    assert.deepEqual(story.completed, []);

    await open(page, standalone ? entryUrl : canonicalUrl, 'chapter');
    await open(page, new URL('?mode=oslo', canonicalUrl).href, 'oslo');
    assert.deepEqual(errors, []);
    if (standalone) assert.deepEqual([...assets], []);
    return {name, viewport, controls, compactControls, frameTiming, greeting: {poses, originalLaugh: true, replay: true, silentAutomaticWave: true},
      snow: {moving: true, paintedSample: snowAfter.painted, reducedMotionStatic: true, hiddenEventStopped: true},
      successfulLaunch: true, score, seasonalSoundtrack: true, jump: true, story, persistentNavigation: true, pageErrors: errors};
  } finally { await context.close(); }
}

try {
  const clean = await browser.newContext();
  try { await open(await clean.newPage(), canonicalUrl, 'chapter'); } finally { await clean.close(); }
  for (const [name, viewport] of [['desktop', {width: 1440, height: 900}], ['mobile', {width: 740, height: 360}]]) {
    if (process.env.PROFILE && process.env.PROFILE !== name) continue;
    const result = await exercise(name, viewport);
    reports.push(result);
    console.log('PASS', name, 'seasonal title, keyboard/touch greeting, replay, reduced motion, launch, Story navigation');
  }
  let portrait;
  if (!process.env.PROFILE || process.env.PROFILE === 'portrait') {
    portrait = await portraitMenu();
    console.log('PASS portrait winter menu, gameplay rotation and menu return');
  }
  assert.ok(reports.length || portrait, 'A selected title profile ran');
  await writeFile(join(out, 'Oslo-v130-title-browser.json'), JSON.stringify({standalone, documentSha256,
    chromium: browser.version(), canonicalFreshMode: 'chapter', reports, portrait}, null, 2) + '\n');
} finally {
  await browser.close();
  if (server) await new Promise(resolve => server.close(resolve));
}
