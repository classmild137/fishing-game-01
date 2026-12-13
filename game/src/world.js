// The lake's rules: cast, wait, read the bite, fight the tension, count the
// catch, sell it, upgrade, and close the day in the ledger. Rendering lives
// in render.js; this file only decides what is true.

import { BAITS, RARITY_WEIGHT, ROD_TIP, SPECIES, SPOTS, SURFACE_Y, UPGRADES, timeOfDay } from './config.js';
import { Rng } from './random.js';

export const PHASE = {
  TITLE: 'title', AIM: 'aim', FLY: 'fly', WAIT: 'wait', BITE: 'bite',
  FIGHT: 'fight', CATCH: 'catch', DAYEND: 'dayend',
};

const DAY_START = 6 * 60;
const DAY_END = 20 * 60;

export class World {
  constructor(seed = 7) {
    this.rng = new Rng(seed);
    this.seed = seed;
    this.phase = PHASE.TITLE;
    this.panel = null; // 'shop' | 'log' | null
    this.day = 1;
    this.minutes = DAY_START + 25;
    this.coins = 25;
    this.spotIndex = 0;
    this.baitIndex = 0;
    this.gear = { rod: 0, line: 0, lure: 0, creel: 0, lantern: 0 };
    this.creel = [];        // fish kept today, unsold
    this.log = [];          // every catch this run, newest first
    this.discovered = new Set();
    this.dayCaught = 0;
    this.dayValue = 0;
    this.bestToday = null;
    this.message = '';
    this.messageT = 0;
    this.t = 0;
    this.newCastSetup();
    this.shadows = [];
    for (let i = 0; i < 7; i += 1) this.shadows.push(this.makeShadow());
  }

  get spot() { return SPOTS[this.spotIndex]; }
  get bait() { return BAITS[this.baitIndex]; }
  get tod() { return timeOfDay(this.minutes); }
  get creelCap() { return 6 + this.gear.creel * 4; }
  get creelValue() { return this.creel.reduce((s, f) => s + f.value, 0); }
  get castRange() { return 620 + this.gear.rod * 90; }

  say(text, seconds = 3.2) { this.message = text; this.messageT = seconds; }

  makeShadow() {
    return {
      x: this.rng.range(480, 1220), y: this.rng.range(SURFACE_Y + 46, 668),
      vx: this.rng.range(-16, 16) || 9, size: this.rng.range(26, 64),
      species: this.rng.pick(SPECIES), phase: this.rng.range(0, 6.28),
    };
  }

  /** A fresh cast: rising fish mark the sweet ring; wind pushes the landing. */
  newCastSetup() {
    this.sweetX = this.rng.range(620, 1120);
    this.wind = Math.round(this.rng.range(-38, 38));
    this.power = 0;
    this.powerDir = 1;
    this.charging = false;
    this.bobber = null;
    this.accuracy = null;
    this.hooked = null;
  }

  startDay() {
    this.phase = PHASE.AIM;
    this.panel = null;
    this.newCastSetup();
    this.say(`${this.spot.name}, ${this.tod}. Hold SPACE to charge, release to cast at the rising ring.`, 5);
  }

  setSpot(index) {
    if (this.phase !== PHASE.AIM || index === this.spotIndex) return;
    this.spotIndex = index;
    this.minutes += 20;
    this.newCastSetup();
    this.say(`${this.spot.name} — ${this.spot.blurb}`, 4);
    this.checkDayEnd();
  }

  setBait(index) {
    if (this.phase !== PHASE.AIM) return;
    this.baitIndex = index;
    this.say(`Bait: ${this.bait.name}. ${this.bait.blurb}`, 3);
  }

  // ---- input verbs (input.js maps keys/mouse onto these) ----
  press() {
    if (this.panel) return;
    if (this.phase === PHASE.TITLE) { this.startDay(); return; }
    if (this.phase === PHASE.AIM && !this.charging) {
      if (this.creel.length >= this.creelCap) {
        this.say('Creel is full — press B to sell at the shop before casting again.', 4);
        return;
      }
      this.charging = true; this.power = 0; this.powerDir = 1;
    } else if (this.phase === PHASE.WAIT) {
      this.scare('Too soon — that was only a nibble. The shadows scatter.');
    } else if (this.phase === PHASE.BITE) {
      this.hookFish();
    } else if (this.phase === PHASE.FIGHT) {
      this.reeling = true;
    } else if (this.phase === PHASE.CATCH) {
      this.afterCatch();
    } else if (this.phase === PHASE.DAYEND) {
      this.nextDay();
    }
  }

  release() {
    if (this.phase === PHASE.AIM && this.charging) this.cast();
    if (this.phase === PHASE.FIGHT) this.reeling = false;
  }

  cast() {
    this.charging = false;
    const landing = ROD_TIP.x + 90 + (this.power / 100) * this.castRange + this.wind;
    this.accuracy = Math.abs(landing - this.sweetX);
    this.phase = PHASE.FLY;
    this.fly = {
      t: 0, dur: 0.85, fromX: ROD_TIP.x, fromY: ROD_TIP.y,
      toX: Math.max(500, Math.min(1230, landing)), toY: SURFACE_Y + 6,
    };
    this.minutes += 9;
  }

  landBobber() {
    this.phase = PHASE.WAIT;
    this.bobber = { x: this.fly.toX, y: SURFACE_Y + 6, dip: 0 };
    const quality = this.accuracy < 26 ? 'perfect' : this.accuracy < 80 ? 'good' : 'plain';
    this.castQuality = quality;
    const spotBonus = this.spot.bestAt === this.tod ? 0.72 : 1;
    const lureBonus = 1 - this.gear.lure * 0.12 - (this.tod === 'dusk' ? this.gear.lantern * 0.14 : 0);
    const base = quality === 'perfect' ? 2.2 : quality === 'good' ? 3.6 : 5.4;
    this.biteIn = base * spotBonus * lureBonus * this.rng.range(0.75, 1.3);
    this.nibbles = this.rng.int(1, 3);
    this.nibbleIn = this.biteIn * this.rng.range(0.3, 0.55);
    this.say(
      quality === 'perfect' ? 'Perfect cast — right on the rising ring. Watch the bobber…'
        : quality === 'good' ? 'Good cast, close to the ring. Wait for the real bite…'
          : 'Cast away from the ring. Something may still wander over…', 3.6);
  }

  scare(text) {
    this.phase = PHASE.AIM;
    this.minutes += 6;
    this.say(text, 3.6);
    this.newCastSetup();
    this.checkDayEnd();
  }

  /** Species roll: spot, time of day, bait, cast quality and lure all count. */
  rollSpecies() {
    const pairs = SPECIES.map((s) => {
      let w = RARITY_WEIGHT[s.rarity];
      if (s.spots.includes(this.spot.id)) w *= 4.2; else w *= 0.12;
      if (s.time === this.tod) w *= 2.6;
      if (s.bait === this.bait.id) w *= 2.4;
      if (this.castQuality === 'perfect' && (s.rarity === 'rare' || s.rarity === 'epic' || s.rarity === 'legendary')) w *= 2.1;
      if (s.rarity !== 'common') w *= 1 + this.gear.lure * 0.45 + (this.tod === 'dusk' ? this.gear.lantern * 0.5 : 0);
      // Far casts reach deep water: heavy channel fish like distance.
      const far = this.bobber && this.bobber.x > 980;
      if (far && s.kg[1] > 5) w *= 1.8;
      return [s, w];
    });
    return this.rng.weighted(pairs);
  }

  hookFish() {
    const species = this.rollSpecies();
    const kg = this.rng.skewed(species.kg[0], species.kg[1]);
    const value = Math.max(2, Math.round(kg * species.value * this.rng.range(0.9, 1.25)));
    this.hooked = {
      species, kg, value,
      lengthCm: Math.round(18 + Math.cbrt(kg) * 26 + this.rng.range(-3, 3)),
      x: this.bobber.x, y: SURFACE_Y + 70, vx: 0,
      distance: 42 + (this.bobber.x - 500) / 9, // far casts fight longer
      tension: 34, mood: 'calm', moodT: this.rng.range(1.2, 2.2),
      leap: 0, snapT: 0, slackT: 0,
    };
    this.phase = PHASE.FIGHT;
    this.reeling = false;
    this.say('Hooked! Hold to reel — ease off when it surges or the line snaps.', 4);
  }

  landFish() {
    const f = this.hooked;
    const entry = {
      species: f.species, kg: f.kg, value: f.value, lengthCm: f.lengthCm,
      spot: this.spot.name, tod: this.tod, day: this.day, quality: this.castQuality,
      isNew: !this.discovered.has(f.species.id),
    };
    this.discovered.add(f.species.id);
    this.creel.push(entry);
    this.log.unshift(entry);
    this.dayCaught += 1;
    this.dayValue += f.value;
    if (!this.bestToday || f.value > this.bestToday.value) this.bestToday = entry;
    this.lastCatch = entry;
    this.phase = PHASE.CATCH;
    this.minutes += 14;
    this.say('', 0);
  }

  afterCatch() {
    this.hooked = null;
    if (this.checkDayEnd()) return;
    this.phase = PHASE.AIM;
    this.newCastSetup();
  }

  loseFish(reason) {
    this.hooked = null;
    this.phase = PHASE.AIM;
    this.minutes += 8;
    this.say(reason, 4);
    this.newCastSetup();
    this.checkDayEnd();
  }

  checkDayEnd() {
    if (this.minutes >= DAY_END && this.phase !== PHASE.FIGHT) {
      this.phase = PHASE.DAYEND;
      this.panel = null;
      return true;
    }
    return false;
  }

  nextDay() {
    this.day += 1;
    this.minutes = DAY_START + 25;
    this.dayCaught = 0;
    this.dayValue = 0;
    this.bestToday = null;
    this.startDay();
  }

  // ---- shop & ledger ----
  togglePanel(name) {
    if (this.phase === PHASE.TITLE || this.phase === PHASE.FIGHT) return;
    this.panel = this.panel === name ? null : name;
  }

  sellCreel() {
    if (!this.creel.length) { this.say('Creel is empty — nothing to sell yet.', 3); return; }
    const total = this.creelValue;
    this.coins += total;
    this.say(`Sold ${this.creel.length} fish for ${total} coins. The ledger smiles.`, 4);
    this.creel = [];
  }

  buy(upgradeId) {
    const up = UPGRADES.find((u) => u.id === upgradeId);
    const level = this.gear[upgradeId];
    if (level >= up.max) { this.say(`${up.name} is already the best on the lake.`, 3); return; }
    const cost = up.costs[level];
    if (this.coins < cost) { this.say(`${up.name} costs ${cost} coins — sell fish first (S).`, 3.4); return; }
    this.coins -= cost;
    this.gear[upgradeId] += 1;
    this.say(`${up.name} upgraded to level ${this.gear[upgradeId]}. ${up.blurb}`, 4);
  }

  // ---- simulation ----
  step(dt) {
    this.t += dt;
    if (this.messageT > 0) this.messageT -= dt;
    for (const s of this.shadows) {
      // Shadows drift toward a waiting bobber, otherwise patrol.
      const target = (this.phase === PHASE.WAIT || this.phase === PHASE.BITE) && this.bobber
        ? this.bobber.x : null;
      if (target !== null && Math.abs(s.x - target) > 60) s.vx += Math.sign(target - s.x) * dt * 26;
      s.vx = Math.max(-42, Math.min(42, s.vx));
      s.x += s.vx * dt;
      if (s.x < 470) { s.x = 470; s.vx = Math.abs(s.vx); }
      if (s.x > 1240) { s.x = 1240; s.vx = -Math.abs(s.vx); }
    }
    if (this.panel) return;

    if (this.phase === PHASE.AIM && this.charging) {
      const speed = 88 - this.gear.rod * 9; // better rod, steadier needle
      this.power += this.powerDir * speed * dt;
      if (this.power >= 100) { this.power = 100; this.powerDir = -1; }
      if (this.power <= 0) { this.power = 0; this.powerDir = 1; }
    }
    if (this.phase === PHASE.FLY) {
      this.fly.t += dt / this.fly.dur;
      if (this.fly.t >= 1) this.landBobber();
    }
    if (this.phase === PHASE.WAIT) {
      this.bobber.dip = Math.max(0, this.bobber.dip - dt * 3);
      this.nibbleIn -= dt;
      if (this.nibbleIn <= 0 && this.nibbles > 0) {
        this.nibbles -= 1;
        this.bobber.dip = 1; // a nibble: bobber twitches, do not strike
        this.nibbleIn = this.rng.range(0.7, 1.5);
        this.say('Nibble… wait for the bobber to go under.', 1.6);
      }
      this.biteIn -= dt;
      if (this.biteIn <= 0) {
        this.phase = PHASE.BITE;
        this.biteWindow = 0.95;
        this.bobber.dip = 2.2;
        this.say('BITE! Strike now — SPACE or click!', 1.2);
      }
    }
    if (this.phase === PHASE.BITE) {
      this.biteWindow -= dt;
      if (this.biteWindow <= 0) this.scare('Too late — it felt the hook and left. Cast again.');
    }
    if (this.phase === PHASE.FIGHT) this.stepFight(dt);
  }

  stepFight(dt) {
    const f = this.hooked;
    f.moodT -= dt;
    if (f.moodT <= 0) {
      // Mood cycle is telegraphed: calm -> (lean) surge -> rest -> calm.
      if (f.mood === 'calm') { f.mood = this.rng.chance(0.72) ? 'surge' : 'rest'; }
      else if (f.mood === 'surge') f.mood = 'rest';
      else f.mood = 'calm';
      f.moodT = f.mood === 'surge' ? this.rng.range(0.9, 1.7) * f.species.fight
        : this.rng.range(1.1, 2.3);
      if (f.mood === 'surge') this.say('It surges — ease off the reel!', 1.4);
      if (f.mood === 'rest') this.say('It rests — reel now!', 1.4);
    }
    const strength = f.species.fight * (0.75 + f.kg / 14);
    const lineHelp = 1 - this.gear.line * 0.16;
    if (this.reeling) {
      const gain = (15 + this.gear.rod * 3.2) * (f.mood === 'rest' ? 1.5 : f.mood === 'surge' ? 0.42 : 1);
      f.distance -= gain * dt;
      f.tension += (f.mood === 'surge' ? 46 : f.mood === 'rest' ? 13 : 26) * strength * lineHelp * dt;
    } else {
      f.tension -= 34 * dt;
      if (f.mood === 'surge') f.distance += 11 * strength * dt;
      else f.distance += 1.6 * dt;
    }
    f.tension = Math.max(0, Math.min(108, f.tension));
    // Fish position follows distance: near the dock when nearly landed.
    const nearX = 430, farX = Math.max(760, this.bobber ? this.bobber.x : 900);
    f.x = nearX + Math.max(0, Math.min(1, f.distance / 95)) * (farX - nearX);
    f.y = SURFACE_Y + 58 + Math.sin(this.t * 2.4) * 16;
    f.leap = f.mood === 'surge' && this.rng.chance(dt * 0.55) ? 1 : Math.max(0, f.leap - dt * 1.6);

    if (f.tension >= 100) { f.snapT += dt; } else f.snapT = Math.max(0, f.snapT - dt * 2);
    if (f.tension < 7 && f.mood === 'surge') { f.slackT += dt; } else f.slackT = Math.max(0, f.slackT - dt * 2);
    if (f.snapT > 0.38) return this.loseFish('Snap! The line parted under full tension. Ease off during surges.');
    if (f.slackT > 1.5) return this.loseFish('Slack line — it shook the hook free. Keep gentle tension on.');
    if (f.distance > 118) return this.loseFish('It ran for the deep channel and never looked back.');
    if (f.distance <= 0) this.landFish();
  }
}
