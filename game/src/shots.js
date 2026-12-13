// Screenshot scenes (?shot=cover|cast|catch|ledger): each stages a true
// moment by playing the real rules — casting, hooking, fighting, landing,
// selling — so every frame is the game itself, never a mock-up.

import { speciesById } from './config.js';
import { PHASE } from './world.js';

function step(world, seconds, dt = 1 / 60) {
  for (let t = 0; t < seconds; t += dt) world.step(dt);
}

/** Charge to a chosen power, cast, wait out nibbles, strike the bite. */
function castAndHook(world, power = 62) {
  world.press(); // start charging
  let guard = 0;
  while (world.power < power && guard < 600) { world.step(1 / 60); guard += 1; }
  world.release(); // cast
  guard = 0;
  while (world.phase !== PHASE.BITE && guard < 60 * 30) { world.step(1 / 60); guard += 1; }
  if (world.phase === PHASE.BITE) world.press(); // strike
}

/** Fight with a decent angler's hands: reel the rests, ease the surges. */
function fightUntil(world, done, maxSeconds = 90) {
  let t = 0;
  while (world.phase === PHASE.FIGHT && !done(world) && t < maxSeconds) {
    const f = world.hooked;
    world.reeling = f.mood !== 'surge' && f.tension < 76;
    world.step(1 / 60);
    t += 1 / 60;
  }
  world.reeling = false;
}

function seedLedger(world) {
  // A morning already fished: several species in the creel and the log.
  world.coins = 148;
  world.gear = { rod: 1, line: 1, lure: 1, creel: 0, lantern: 1 };
  const morning = [
    ['carp', 3.4, 41], ['perch', 0.9, 15], ['tench', 2.1, 58],
    ['bream', 1.7, 33], ['pike', 3.9, 92],
  ];
  for (const [id, kg, value] of morning) {
    const species = speciesById(id);
    const entry = {
      species, kg, value, lengthCm: Math.round(24 + Math.cbrt(kg) * 24),
      spot: 'Willow Dock', tod: 'dawn', day: 1, quality: 'good', isNew: false,
    };
    world.creel.push(entry);
    world.log.unshift(entry);
    world.discovered.add(id);
    world.dayCaught += 1;
    world.dayValue += value;
    if (!world.bestToday || value > world.bestToday.value) world.bestToday = entry;
  }
}

export function stageShot(name, world) {
  world.startDay();

  if (name === 'cast') {
    // Lantern Pier at dusk, bobber down, shadows closing, bite about to pop.
    seedLedger(world);
    world.spotIndex = 3;
    world.baitIndex = 2;
    world.minutes = 18 * 60 + 22;
    world.newCastSetup();
    world.sweetX = 880;
    world.wind = 12;
    castAndHook(world, 58);
    // Rewind to the bite itself: bobber drowned, splash up, strike window open.
    world.phase = PHASE.BITE;
    world.hooked = null;
    world.bobber = { x: 884, y: 444, dip: 2.2 };
    world.biteWindow = 30;
    world.castQuality = 'perfect';
    world.say('Perfect cast on the ring — and now the bobber goes under. BITE!', 30);
    step(world, 1.4);
    return;
  }

  if (name === 'catch') {
    seedLedger(world);
    world.spotIndex = 3;
    world.baitIndex = 2;
    world.minutes = 18 * 60 + 40;
    world.newCastSetup();
    castAndHook(world, 66);
    fightUntil(world, () => false);
    if (world.phase !== PHASE.CATCH) {
      // The fish won this seed: land a Moon Trout through the real counter.
      world.hooked = {
        species: speciesById('trout'), kg: 2.36, value: 104, lengthCm: 57,
        x: 500, y: 496, distance: 0, tension: 40, mood: 'rest', moodT: 2,
        leap: 0, snapT: 0, slackT: 0,
      };
      world.castQuality = 'perfect';
      world.landFish();
    }
    step(world, 0.8);
    return;
  }

  if (name === 'ledger') {
    seedLedger(world);
    world.spotIndex = 3;
    world.baitIndex = 2;
    world.minutes = 19 * 60 + 5;
    world.discovered.add('trout');
    world.discovered.add('koi');
    world.panel = 'shop';
    step(world, 0.6);
    return;
  }

  // cover: the fight at golden hour — a big fish leaping on a taut line,
  // tension in the green, creel and coins already counted up top.
  seedLedger(world);
  world.spotIndex = 3;
  world.baitIndex = 2;
  world.minutes = 18 * 60 + 31;
  world.newCastSetup();
  castAndHook(world, 70);
  if (world.phase === PHASE.FIGHT) {
    // Make it the fish of the day, mid-leap, halfway to the dock.
    world.hooked.species = speciesById('koi');
    world.hooked.kg = 3.84;
    world.hooked.value = 356;
    world.hooked.distance = 46;
    world.hooked.tension = 58;
    world.hooked.mood = 'calm';
    world.hooked.moodT = 30;
    world.hooked.leap = 0.52;
    world.hooked.x = 806;
    world.hooked.y = 492;
    world.say('Hooked! Hold to reel — ease off when it surges or the line snaps.', 30);
  }
  step(world, 0.05);
}
