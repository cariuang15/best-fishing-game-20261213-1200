// ?shot=title|cast|reel|log stages a screenshot scene (real game state, seeded).
import { startDay } from './world.js';
import { SPECIES } from './config.js';

export function stageShot(w, name) {
  if (name === 'title') { w.phase = 'title'; w.t = 12; return; }
  startDay(w);
  w.coins = 385; w.owned.bait = true;
  w.catches = [
    { sp: SPECIES[3], kg: 1.8, value: 94 }, { sp: SPECIES[1], kg: 1.1, value: 29 },
    { sp: SPECIES[4], kg: 3.4, value: 265 }, { sp: SPECIES[2], kg: 2.2, value: 75 },
  ];
  w.totalKg = 8.5; w.best = w.catches[2]; w.castCount = 6; w.dayLeft = 96; w.t = 40;
  w.messageT = 0;
  if (name === 'cast') {
    w.phase = 'waiting'; w.depth = 0.88;
    w.bobber = { x: 936, y: 456, vx: 0, vy: 0, splash: 1 };
    w.fishShadow = { x: 820, y: 528 };
    w.ripples.push({ x: 936, r: 26, a: 0.9 }, { x: 936, r: 52, a: 0.55 });
    w.message = 'Deep water… something big lives out there.'; w.messageT = 9;
  } else if (name === 'reel') {
    w.phase = 'reeling'; w.depth = 0.9;
    w.fish = { sp: SPECIES[7], kg: 11.4, value: 3648 };
    w.tension = 0.58; w.reelProgress = 0.62; w.struggle = 1.9;
    w.bobber = { x: 760, y: 456, vx: 0, vy: 0, splash: 0 };
    w.message = 'Hooked! Keep the needle in the green — hold to reel, release to ease.'; w.messageT = 9;
  } else if (name === 'log') {
    w.catches.push({ sp: SPECIES[5], kg: 4.6, value: 644 }, { sp: SPECIES[6], kg: 2.4, value: 456 },
      { sp: SPECIES[1], kg: 0.9, value: 23 }, { sp: SPECIES[0], kg: 0.3, value: 5 });
    w.totalKg = 16.3; w.coins = 912; w.best = { sp: SPECIES[5], kg: 4.6, value: 644 };
    w.castCount = 11; w.escaped = 2; w.dayLeft = 0; w.dayOver = true; w.phase = 'log';
  }
}
