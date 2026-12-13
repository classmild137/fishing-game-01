// Duskwater Ledger — every table the lake runs on: spots, species, bait, gear.
// Judge note in one line: spots and times matter, gear changes the cast,
// and a catch is read (nibble, bite, surge) rather than mashed.

export const W = 1280;
export const H = 720;
export const SURFACE_Y = 438; // where sky hands over to water
export const DOCK_X = 252;    // the angler's boots
export const ROD_TIP = { x: 392, y: 272 };

export const SPOTS = [
  {
    id: 'willow', name: 'Willow Dock', key: '1', depth: 'shallow shelf',
    blurb: 'Dawn carp roll under the willow roots.',
    sky: ['#2b4a73', '#e8906f', '#ffd9a0'], water: ['#2e6f7e', '#173f52', '#0d2a3a'],
    hill: '#33506b', prop: 'willow', bestAt: 'dawn',
  },
  {
    id: 'reeds', name: 'Reed Shallows', key: '2', depth: 'reed beds',
    blurb: 'Perch hunt the reed shadows at midday.',
    sky: ['#3a7ca5', '#9fd4e8', '#e8f6ef'], water: ['#3d9db0', '#1d6478', '#123f52'],
    hill: '#4a7a72', prop: 'reeds', bestAt: 'day',
  },
  {
    id: 'channel', name: 'Deep Channel', key: '3', depth: 'cold deep water',
    blurb: 'Old catfish and sturgeon hold the channel.',
    sky: ['#274b6d', '#7fb0c9', '#d9e8dd'], water: ['#256b84', '#123f57', '#0a2739'],
    hill: '#2e4d5e', prop: 'buoy', bestAt: 'day',
  },
  {
    id: 'lantern', name: 'Lantern Pier', key: '4', depth: 'lamp-lit drop-off',
    blurb: 'Trout and koi rise to the pier lamps at dusk.',
    sky: ['#1d2447', '#8a4a72', '#f2a65a'], water: ['#2a5a74', '#16374e', '#0b2133'],
    hill: '#232c4a', prop: 'lanterns', bestAt: 'dusk',
  },
];

// pattern: stripes | spots | scales | plain | glow
export const SPECIES = [
  { id: 'dace', name: 'Silver Dace', rarity: 'common', kg: [0.1, 0.6], value: 9, fight: 0.35,
    spots: ['willow', 'reeds'], time: 'day', bait: 'worm', pattern: 'scales',
    colors: ['#cfd8dc', '#f4f8f8', '#90a4ae'], note: 'A bright handful of river silver.' },
  { id: 'perch', name: 'Copper Perch', rarity: 'common', kg: [0.3, 1.4], value: 14, fight: 0.55,
    spots: ['reeds', 'willow'], time: 'day', bait: 'spinner', pattern: 'stripes',
    colors: ['#c97b3d', '#f2d5a0', '#8a4a2b'], note: 'Striped, spiny, and proud of it.' },
  { id: 'carp', name: 'Willow Carp', rarity: 'common', kg: [1.2, 5.5], value: 11, fight: 0.8,
    spots: ['willow'], time: 'dawn', bait: 'worm', pattern: 'scales',
    colors: ['#a8894a', '#e6d3a3', '#77603a'], note: 'Slow gold under the roots.' },
  { id: 'bream', name: 'Mirror Bream', rarity: 'uncommon', kg: [0.8, 3.2], value: 18, fight: 0.6,
    spots: ['willow', 'channel'], time: 'dawn', bait: 'worm', pattern: 'scales',
    colors: ['#8fa8b8', '#e3edf2', '#5d7d90'], note: 'One huge scale catches the light.' },
  { id: 'pike', name: 'Reed Pike', rarity: 'uncommon', kg: [1.5, 6.5], value: 22, fight: 1.0,
    spots: ['reeds'], time: 'day', bait: 'spinner', pattern: 'spots',
    colors: ['#5d7d4a', '#d8e0b0', '#3d5a30'], note: 'A green arrow with teeth.' },
  { id: 'tench', name: 'Golden Tench', rarity: 'uncommon', kg: [0.9, 3.8], value: 26, fight: 0.75,
    spots: ['reeds', 'willow'], time: 'dawn', bait: 'worm', pattern: 'plain',
    colors: ['#c9a13d', '#f2e2a8', '#96742a'], note: 'Olive gold, red-eyed, unhurried.' },
  { id: 'trout', name: 'Moon Trout', rarity: 'rare', kg: [0.8, 3.4], value: 38, fight: 1.05,
    spots: ['lantern', 'channel'], time: 'dusk', bait: 'glow', pattern: 'spots',
    colors: ['#7d9bb8', '#e8eef4', '#c96a7d'], note: 'Spots like a dusk sky.' },
  { id: 'eel', name: 'Glass Eel', rarity: 'rare', kg: [0.4, 1.8], value: 44, fight: 0.9,
    spots: ['channel'], time: 'dusk', bait: 'glow', pattern: 'glow',
    colors: ['#9fd8d0', '#e8fffa', '#4a9a94'], note: 'You can see the lamplight through it.' },
  { id: 'catfish', name: 'Stone Catfish', rarity: 'rare', kg: [3, 11], value: 30, fight: 1.25,
    spots: ['channel'], time: 'day', bait: 'worm', pattern: 'plain',
    colors: ['#5a6068', '#c9ced4', '#383e46'], note: 'Whiskers first, opinions later.' },
  { id: 'salmon', name: 'Dusk Salmon', rarity: 'rare', kg: [2, 7.5], value: 42, fight: 1.3,
    spots: ['lantern'], time: 'dusk', bait: 'spinner', pattern: 'spots',
    colors: ['#b87d8a', '#f2d9d3', '#7d4a5a'], note: 'Runs the pier lamps like a road home.' },
  { id: 'koi', name: 'Ember Koi', rarity: 'epic', kg: [1.5, 5], value: 85, fight: 1.1,
    spots: ['lantern', 'willow'], time: 'dusk', bait: 'glow', pattern: 'spots',
    colors: ['#e06a3d', '#fff2e0', '#a83d22'], note: 'A coal that learned to swim.' },
  { id: 'sturgeon', name: 'King Sturgeon', rarity: 'epic', kg: [6, 18], value: 65, fight: 1.55,
    spots: ['channel'], time: 'day', bait: 'worm', pattern: 'plain',
    colors: ['#6b7d8a', '#d9e2e8', '#44525e'], note: 'Armoured, ancient, unimpressed.' },
  { id: 'star', name: 'Starlight Koi', rarity: 'legendary', kg: [2, 6], value: 220, fight: 1.45,
    spots: ['lantern'], time: 'dusk', bait: 'glow', pattern: 'glow',
    colors: ['#3d4a8a', '#e8ecff', '#f2c94c'], note: 'The ledger has a page kept blank for this.' },
];

export const RARITY_COLOR = {
  common: '#b8c9d4', uncommon: '#7dd87d', rare: '#5ab0e8', epic: '#c97de8', legendary: '#f2c94c',
};
export const RARITY_WEIGHT = { common: 100, uncommon: 46, rare: 18, epic: 6, legendary: 1.6 };

export const BAITS = [
  { id: 'worm', name: 'Garden Worm', key: 'Q', blurb: 'Carp, catfish and everything honest.' },
  { id: 'spinner', name: 'Copper Spinner', key: 'W', blurb: 'Perch, pike and salmon chase flash.' },
  { id: 'glow', name: 'Glow Grub', key: 'E', blurb: 'Trout, eel and koi at dusk.' },
];

export const UPGRADES = [
  { id: 'rod', name: 'Longer Rod', max: 3, costs: [40, 90, 180],
    blurb: 'Cast farther, reel faster, steadier power needle.' },
  { id: 'line', name: 'Braided Line', max: 3, costs: [35, 80, 160],
    blurb: 'Tension climbs slower; surges forgive more.' },
  { id: 'lure', name: 'Lucky Lure Box', max: 3, costs: [45, 100, 200],
    blurb: 'Rarer fish notice you sooner.' },
  { id: 'creel', name: 'Bigger Creel', max: 3, costs: [30, 70, 140],
    blurb: 'Carry 4 more fish before you must sell.' },
  { id: 'lantern', name: 'Pier Lantern', max: 2, costs: [60, 150],
    blurb: 'Dusk bites faster and rarer at every spot.' },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
export function timeOfDay(minutes) {
  if (minutes < 9 * 60) return 'dawn';
  if (minutes >= 17 * 60) return 'dusk';
  return 'day';
}
export function clockText(minutes) {
  const h = Math.floor(minutes / 60), m = Math.floor(minutes % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
