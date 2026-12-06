import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {model} from './endless-fairness.mjs';

const read = file => readFile(new URL('../scripts/' + file, import.meta.url), 'utf8');
const engine = await read('engine.js');
const world = model(engine, await read('endless.js'), await read('endless-generator.js'));
vm.runInContext(await read('oslo.js'), world);
vm.runInContext(engine.slice(engine.indexOf('var ye = 320'), engine.indexOf('var wo = class')), world);
for (const width of [850, 1280]) {
  for (const elevated of [false, true]) {
    const run = new world.yo(width, 42, {districtId: 'oslo', character: 'nicolai', procedural: true});
    assert.equal(run.districtId, 'oslo');
    const ledges = [...run.platforms], hazards = [...run.obstacles];
    const jumped = new Set(), visited = new Set(), poses = new Set(), phases = new Set();
    let openingJumps = 0, doubleJump = 0;
    for (let tick = 0; tick < 120 * 65 && !run.dead && !run.won; tick++) {
      const hazard = run.obstacles.find(o => o.x + o.w >= run.x - 24);
      const ledge = elevated && run.platforms.find(p => !jumped.has(p) && p.x > run.x && p.x - run.x < 133);
      const ahead = hazard ? hazard.x - run.x : Infinity;
      // The clear harbour opening has room for the full earned 1–2–3 chain.
      if (run.grounded && openingJumps < 3) {
        run.jump(); openingJumps++;
      } else if (run.chapterTime > 26 && run.chapterTime < 28 && doubleJump === 0 && run.grounded) {
        run.jump(); doubleJump = 1;
      } else if (doubleJump === 1 && !run.grounded && run.vy > -100) {
        run.release(); run.jump(); doubleJump = 2;
      } else if (ledge && run.grounded) {
        jumped.add(ledge); run.jump();
      } else if (run.grounded && run.support === null && hazard?.type === 'low' && ahead < 82 && !jumped.has(hazard)) {
        jumped.add(hazard); run.jump();
      } else if (run.held && (run.vy >= 0 || (!elevated && hazard?.type === 'low' && ahead < 90 && run.floorY - run.y > 106))) {
        run.release();
      }
      run.step(1 / 120, hazard?.type === 'high' && ahead < 58);
      if (run.sliding) poses.add('slide');
      if (run.jumpCount > 0) poses.add('jump');
      if (run.flipAge >= 0) poses.add('airborne double');
      if (run.superJumpAge >= 0) poses.add('earned triple');
      if (run.support !== null) visited.add(run.support);
      phases.add(run.chapterPhase.id);
    }
    const context = JSON.stringify({width, elevated, time: run.chapterTime, cause: run.cause, visited: [...visited]});
    assert.equal(run.dead, false, context);
    assert.equal(run.won, true, context);
    assert.equal(run.cleared, hazards.length, context);
    assert.ok(run.shield === 0 && run.invincible === 0, context);
    assert.ok(['slide', 'jump', 'airborne double', 'earned triple'].every(p => poses.has(p)), context);
    assert.equal(phases.size, world.LR_OSLO.district.phases.length, context);
    if (elevated) assert.deepEqual([...visited], ledges.map(p => p.id), context);
    else assert.equal(visited.size, 0, context);
    console.log('PASS', width, elevated ? 'balconies' : 'street', hazards.length, 'hazards,', visited.size, 'landings, double and earned triple jump');
  }
}
