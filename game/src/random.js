// Seeded randomness: ?seed= makes a lake repeatable, screenshots included.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Rng {
  constructor(seed = 7) { this.next = mulberry32(seed); }
  range(lo, hi) { return lo + this.next() * (hi - lo); }
  int(lo, hi) { return Math.floor(this.range(lo, hi + 1)); }
  pick(list) { return list[Math.floor(this.next() * list.length)]; }
  chance(p) { return this.next() < p; }
  /** Weighted pick: items paired with weights by the caller. */
  weighted(pairs) {
    const total = pairs.reduce((s, p) => s + p[1], 0);
    let roll = this.next() * total;
    for (const [item, weight] of pairs) { roll -= weight; if (roll <= 0) return item; }
    return pairs[pairs.length - 1][0];
  }
  /** Fish weights skew small, with a long tail of monsters. */
  skewed(lo, hi) {
    const t = Math.pow(this.next(), 1.7);
    return lo + (hi - lo) * t;
  }
}
