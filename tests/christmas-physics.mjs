import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {model} from './endless-fairness.mjs';

const read = file => readFile(new URL('../scripts/' + file, import.meta.url), 'utf8');
const engine = await read('engine.js');
const world = model(engine, await read('endless.js'), await read('endless-generator.js'));
vm.runInContext(await read('oslo.js'), world);
vm.runInContext(engine.slice(engine.indexOf('var ye = 320'), engine.indexOf('var wo = class')), world);
// The headless model has no renderer. In game, decoded finish artwork permits
// the win to trigger while airborne, before the cinematic completes the jump.
world.LR_FINISH = {ready: run => run.districtId === 'oslo'};
world.LR_OSLO_PROPS = {ready: () => false};

function near(actual, expected, tolerance, message) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${message}: ${actual} versus ${expected}`);
}

function verifyArrival(run, airborne) {
  const oslo = world.LR_OSLO;
  oslo.beginArrival(run);
  const gate = oslo.entry(run);
  const {landAt, turnAt, walkAt, sillAt, plantedAt, closeAt, closedAt, stepDuration} = oslo.inspectArrival(run);
  const at = age => oslo.actor(run, age);
  const start = at(0);
  near(start.y, run.y, .01, 'The arrival continues from the actual runner position');
  assert.equal(run.grounded, !airborne);
  assert.ok(landAt >= 0 && landAt < turnAt && turnAt < walkAt && walkAt < sillAt
    && sillAt < plantedAt && plantedAt < closeAt && closeAt < closedAt && closedAt <= oslo.arrivalDuration(run));
  if (airborne) {
    assert.ok(landAt > 0);
    assert.ok(['jump', 'fall'].includes(start.action));
    assert.equal(at(landAt - .001).action, 'fall', 'Santa finishes the arc before turning');
    assert.ok(at(landAt - .05).y < run.floorY);
  } else {
    assert.equal(landAt, 0);
  }
  near(at(landAt).y, run.floorY, .1, 'Landing meets the pavement');

  const poses = new Set();
  let previousY = Infinity;
  for (let time = walkAt + .001; time < plantedAt; time += 1 / 120) {
    const pose = at(time);
    poses.add(pose.frame);
    assert.equal(pose.action, 'walk');
    assert.equal(pose.phase, 'inside');
    near(pose.x, gate.x, .1, 'The rear walk stays on the doorway axis');
    assert.ok(pose.y <= previousY + .6, 'Footfalls progress into the building');
    assert.equal(pose.opacity ?? 1, 1, 'Santa remains opaque as he passes behind the threshold');
    previousY = pose.y;
  }
  assert.deepEqual([...poses].sort((a,b) => a-b), [4,5,6,7,8,9,10,11]);
  const sill = at(sillAt);
  near(sill.y, gate.y, .35, 'The actual sill lies on the walk path');
  // The real rear cels measure 127.65–128.29 world units cap to sole at scale 1.
  const cap = sill.y - 128 * sill.scale;
  assert.ok(cap >= gate.y - gate.height + 2 && cap <= gate.y - gate.height + 9,
    `Santa fits between sill and lintel with headroom, cap=${cap}`);

  // During mid-stance the shadow follows the loaded boot while the pelvis
  // advances. A centred oval translated with the actor fails this comparison.
  for (let step = 0; step < 6; step++) {
    const early = at(walkAt + (step + .35) * stepDuration);
    const late = at(walkAt + (step + .65) * stepDuration);
    near(early.shadowX, late.shadowX, .35, 'Supporting boot stays planted horizontally');
    near(early.shadowY, late.shadowY, .35, 'Supporting boot stays planted in depth');
    assert.ok(late.y < early.y, 'The body moves past the planted boot');
  }
  // The floor occupies the bottom 30% of the real vestibule. Both planted
  // soles must be on the nearest slab before the returning leaves reach him.
  for (const t of [plantedAt, closeAt, closeAt+.15]) {
    const pose=at(t);
    assert.equal(pose.phase,'settled');
    assert.equal(pose.frame,3,'Settle on the rear double-support pose');
    assert.ok(pose.otherBootX-pose.shadowX>7,'Two separately planted, visible boots');
    for (const y of [pose.shadowY,pose.otherBootY]) {
      const floorFraction=1-(gate.y-y)/gate.height;
      assert.ok(floorFraction>.88 && floorFraction<.97,'Each sole touches the nearest interior slab');
    }
    assert.ok(pose.scale/sill.scale>.92 && pose.scale<sill.scale,'Maintain human scale just inside the sill');
    assert.equal(pose.opacity,1,'The solid figure disappears behind the returning door leaves');
  }
  console.log('PASS Oslo arrival', run.width, airborne ? 'airborne' : 'grounded', 'landing, six footfalls, centred sill and door clearance');
}

for (const width of [850, 1280]) {
  for (const elevated of [false, true]) {
    const run = new world.yo(width, 42, {districtId: 'oslo', character: 'nicolai', procedural: true});
    assert.equal(run.districtId, 'oslo');
    const ledges = [...run.platforms], hazards = [...run.obstacles];
    const jumped = new Set(), visited = new Set(), poses = new Set(), phases = new Set();
    run.osloViewHeight = width === 850 ? 504 : 540;
    let openingJumps = 0, doubleJump = 0;
    for (let tick = 0; tick < 120 * 65 && !run.dead && !run.won; tick++) {
      const hazard = run.obstacles.find(o => o.x + o.w >= run.x - 24);
      const ledge = elevated && run.platforms.find(p => !jumped.has(p) && p.x > run.x && p.x - run.x < 133);
      const ahead = hazard ? hazard.x - run.x : Infinity;
      // Finish the balcony playthrough with a real late jump off the flat forecourt.
      if (elevated && run.grounded && run.chapterTime >= run.district.duration - .18) run.jump();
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
    verifyArrival(run, elevated);
    console.log('PASS', width, elevated ? 'balconies' : 'street', hazards.length, 'hazards,', visited.size, 'landings, double and earned triple jump');
  }
}
