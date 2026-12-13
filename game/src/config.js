// Senja di Dermaga — shared constants and the fish table.
export const W = 1280, H = 720;
export const WATER_Y = 452;          // surface line
export const JETTY_X = 300;          // end of the wooden jetty
export const ANGLER = { x: 238, y: 356 };
export const DAY_SECONDS = 180;      // one dusk session
export const GOAL_COINS = 900;       // "a good day" target shown in the log

// rarity: 0 common … 4 legendary. price = coins per kg.
export const SPECIES = [
  { name: 'Mudskipper',   latin: 'Periophthalmus', rarity: 0, kg: [0.1, 0.5],  price: 18,  body: '#8a7a5c', fin: '#5d5138', glow: null },
  { name: 'Silver Perch', latin: 'Bidyanus',       rarity: 0, kg: [0.3, 1.4],  price: 26,  body: '#c9d4d8', fin: '#7e97a3', glow: null },
  { name: 'River Catfish',latin: 'Clarias',        rarity: 1, kg: [0.8, 3.6],  price: 34,  body: '#5b6b7a', fin: '#39434e', glow: null },
  { name: 'Golden Carp',  latin: 'Cyprinus aurum', rarity: 1, kg: [0.6, 2.8],  price: 52,  body: '#e8b34b', fin: '#b97e22', glow: '#ffd97a' },
  { name: 'Coral Trout',  latin: 'Plectropomus',   rarity: 2, kg: [1.2, 5.0],  price: 78,  body: '#d96a4e', fin: '#8f3a26', glow: null },
  { name: 'Moonfish',     latin: 'Mola luna',      rarity: 3, kg: [2.0, 8.0],  price: 140, body: '#a8c8e8', fin: '#5f86b8', glow: '#cfe8ff' },
  { name: 'Ember Koi',    latin: 'Cyprinus ignis', rarity: 3, kg: [1.0, 4.2],  price: 190, body: '#f2762e', fin: '#a63d12', glow: '#ffb37a' },
  { name: 'Lantern Leviathan', latin: 'Leviathan lucerna', rarity: 4, kg: [6.0, 18.0], price: 320, body: '#3d5a80', fin: '#22364f', glow: '#8fe3ff' },
];
export const RARITY_NAMES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];
export const RARITY_COLORS = ['#cfd8dc', '#9be15d', '#4fc3f7', '#ce93d8', '#ffd54f'];

// Shop upgrades, bought with coins between casts (keys 1/2/3 or click).
export const UPGRADES = [
  { id: 'rod',  name: 'Bamboo Rod+',  cost: 150, desc: 'Wider green zone when reeling' },
  { id: 'bait', name: 'Glow Bait',    cost: 200, desc: 'Rarer fish bite much sooner' },
  { id: 'lamp', name: 'Jetty Lamp',   cost: 120, desc: '+45s of dusk light' },
];
