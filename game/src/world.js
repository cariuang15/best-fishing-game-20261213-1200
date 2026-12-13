// Pure simulation for Senja di Dermaga: cast, wait, bite, reel, log, shop.
// No DOM here — render.js draws state, input.js feeds actions.
import { SPECIES, UPGRADES, DAY_SECONDS, WATER_Y } from './config.js';
import { makeRng, clamp, lerp } from './random.js';

export function createWorld(seed = 20261213) {
  const rng = makeRng(seed);
  const w = {
    rng, seed, t: 0,
    phase: 'title',            // title | aim | flying | waiting | bite | reeling | caught | log
    paused: false, muted: false,
    dayLeft: DAY_SECONDS, dayOver: false,
    coins: 0, catches: [], totalKg: 0, best: null,
    owned: { rod: false, bait: false, lamp: false },
    power: 0, powerDir: 1, charging: false,
    bobber: { x: 0, y: 0, vx: 0, vy: 0, splash: 0 },
    waitT: 0, biteWindow: 0, fish: null, fishShadow: null,
    tension: 0.5, reelProgress: 0, struggle: 0,
    lastCatch: null, message: '', messageT: 0,
    ripples: [], particles: [], ambientFish: [],
    castCount: 0, escaped: 0,
  };
  for (let i = 0; i < 9; i++) w.ambientFish.push(spawnAmbient(rng));
  return w;
}

function spawnAmbient(rng) {
  return {
    x: 380 + rng() * 840, y: WATER_Y + 46 + rng() * 190,
    dir: rng() < 0.5 ? -1 : 1, speed: 14 + rng() * 30,
    size: 14 + rng() * 30, hue: rng(), phase: rng() * 6.28,
  };
}

function pickSpecies(w, depth) {
  // Deeper casts (power) and glow bait shift weight toward rarer fish.
  const weights = SPECIES.map((s) => {
    let wt = [34, 30, 16, 11, 6, 2.4, 1.6, 0.5][SPECIES.indexOf(s)];
    wt *= 1 + depth * s.rarity * 0.55;
    if (w.owned.bait) wt *= 1 + s.rarity * 0.8;
    return wt;
  });
  let sum = weights.reduce((a, b) => a + b, 0), roll = w.rng() * sum;
  for (let i = 0; i < SPECIES.length; i++) { roll -= weights[i]; if (roll <= 0) return SPECIES[i]; }
  return SPECIES[0];
}

function rollFish(w, depth) {
  const sp = pickSpecies(w, depth);
  const kg = lerp(sp.kg[0], sp.kg[1], Math.pow(w.rng(), 1.6));
  return { sp, kg: Math.round(kg * 10) / 10, value: Math.max(2, Math.round(kg * sp.price)) };
}

export function startDay(w) {
  w.phase = 'aim'; w.dayLeft = DAY_SECONDS + (w.owned.lamp ? 45 : 0);
  w.dayOver = false; say(w, 'Hold SPACE or mouse to charge your cast — release to throw!');
}
function say(w, text) { w.message = text; w.messageT = 4.5; }

export function press(w) {
  if (w.paused) return;
  if (w.phase === 'title') { startDay(w); return; }
  if (w.phase === 'log') return;
  if (w.phase === 'aim') { w.charging = true; w.power = 0; w.powerDir = 1; }
  else if (w.phase === 'bite') hookFish(w);
  else if (w.phase === 'caught') { w.phase = w.dayOver ? 'log' : 'aim'; }
}
export function release(w) {
  if (w.phase === 'aim' && w.charging) { w.charging = false; castLine(w); }
}

function castLine(w) {
  const p = w.power;
  w.castCount++;
  w.phase = 'flying';
  w.bobber = { x: 292, y: 300, vx: 260 + p * 620, vy: -(240 + p * 190), splash: 0 };
  w.depth = p;
}
function splash(w) {
  w.phase = 'waiting';
  w.bobber.y = WATER_Y + 4; w.bobber.splash = 1;
  for (let i = 0; i < 22; i++) w.particles.push({
    x: w.bobber.x, y: WATER_Y, vx: (w.rng() - 0.5) * 130, vy: -40 - w.rng() * 110, life: 0.7, kind: 'drop',
  });
  w.ripples.push({ x: w.bobber.x, r: 6, a: 0.8 });
  const base = w.owned.bait ? 1.6 : 2.6;
  w.waitT = base + w.rng() * 3.4 - w.depth * 0.8;
  w.fishShadow = { x: w.bobber.x + (w.rng() < 0.5 ? -260 : 260), y: WATER_Y + 60 + w.rng() * 60 };
  say(w, w.depth > 0.75 ? 'Deep water… something big lives out there.' : 'The bobber settles. Watch it closely…');
}
function hookFish(w) {
  w.fish = rollFish(w, w.depth);
  w.phase = 'reeling'; w.tension = 0.5; w.reelProgress = 0.12;
  w.struggle = 0.6 + w.fish.sp.rarity * 0.35 + w.fish.kg * 0.05;
  say(w, `Hooked! Keep the needle in the green — hold to reel, release to ease.`);
}
function landFish(w) {
  const f = w.fish;
  w.catches.push(f); w.coins += f.value; w.totalKg += f.kg;
  if (!w.best || f.value > w.best.value) w.best = f;
  w.lastCatch = f; w.phase = 'caught'; w.fish = null;
  for (let i = 0; i < 30; i++) w.particles.push({
    x: 330, y: WATER_Y - 30, vx: (w.rng() - 0.5) * 220, vy: -60 - w.rng() * 170, life: 0.9, kind: 'spark',
  });
  say(w, `${f.sp.name} — ${f.kg.toFixed(1)} kg, sold for ${f.value} coins!`);
}
function loseFish(w, why) {
  w.escaped++; w.fish = null; w.phase = w.dayOver ? 'log' : 'aim';
  say(w, why);
}

export function buyUpgrade(w, i) {
  const up = UPGRADES[i];
  if (!up || w.owned[up.id] || w.coins < up.cost || w.phase === 'title') return false;
  w.coins -= up.cost; w.owned[up.id] = true;
  if (up.id === 'lamp' && !w.dayOver) w.dayLeft += 45;
  say(w, `${up.name} bought — ${up.desc}.`);
  return true;
}

export function update(w, dt, input) {
  if (w.paused) return;
  w.t += dt;
  if (w.messageT > 0) w.messageT -= dt;
  for (const f of w.ambientFish) {
    f.x += f.dir * f.speed * dt; f.phase += dt * 3;
    if (f.x > 1300) { f.dir = -1; } if (f.x < 330) { f.dir = 1; }
  }
  w.ripples = w.ripples.filter((r) => (r.r += dt * 46, r.a -= dt * 0.55, r.a > 0));
  w.particles = w.particles.filter((p) => {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 420 * dt; p.life -= dt; return p.life > 0;
  });
  if (w.phase === 'title' || w.phase === 'log') return;

  if (!w.dayOver) {
    w.dayLeft -= dt;
    if (w.dayLeft <= 0) {
      w.dayLeft = 0; w.dayOver = true;
      if (w.phase === 'aim' || w.phase === 'waiting' || w.phase === 'bite') {
        w.phase = 'log'; say(w, 'Night falls over the jetty.');
      } else say(w, 'Last fish of the day — land it!');
    }
  }

  if (w.phase === 'aim' && w.charging) {
    w.power += w.powerDir * dt * 0.85;
    if (w.power >= 1) { w.power = 1; w.powerDir = -1; }
    if (w.power <= 0) { w.power = 0; w.powerDir = 1; }
  } else if (w.phase === 'flying') {
    const b = w.bobber;
    b.x += b.vx * dt; b.y += b.vy * dt; b.vy += 640 * dt;
    if (b.y >= WATER_Y + 4 && b.vy > 0) splash(w);
  } else if (w.phase === 'waiting') {
    w.waitT -= dt;
    if (w.fishShadow) {
      const s = w.fishShadow;
      s.x += clamp(w.bobber.x - s.x, -1, 1) * 95 * dt;
      s.y += Math.sin(w.t * 2.2) * 12 * dt;
    }
    if (w.rng() < dt * 0.7) w.ripples.push({ x: w.bobber.x + (w.rng() - 0.5) * 30, r: 4, a: 0.5 });
    if (w.waitT <= 0) {
      w.phase = 'bite'; w.biteWindow = 0.95;
      w.ripples.push({ x: w.bobber.x, r: 10, a: 1 });
      say(w, 'BITE! Press SPACE / click NOW!');
    }
  } else if (w.phase === 'bite') {
    w.biteWindow -= dt;
    if (w.biteWindow <= 0) loseFish(w, 'Too slow — the fish slipped the hook…');
  } else if (w.phase === 'reeling') {
    const greenHalf = w.owned.rod ? 0.17 : 0.12;
    // Fish surges pull tension up; holding reels in but raises tension too.
    const surge = Math.sin(w.t * 2.6) * 0.5 + Math.sin(w.t * 5.1) * 0.3;
    w.tension += (surge * 0.16 * w.struggle + (input.held ? 0.34 : -0.42)) * dt;
    w.tension = clamp(w.tension, 0, 1.05);
    const inGreen = Math.abs(w.tension - 0.5) <= greenHalf;
    if (input.held) w.reelProgress += dt * (inGreen ? 0.34 : 0.13) / (0.7 + w.struggle * 0.35);
    else w.reelProgress -= dt * 0.05;
    w.bobber.x = lerp(w.bobber.x, 360, dt * w.reelProgress * 0.9);
    if (w.rng() < dt * 6) w.ripples.push({ x: w.bobber.x, r: 5, a: 0.7 });
    if (w.tension >= 1) loseFish(w, 'SNAP! The line broke under the strain…');
    else if (w.tension <= 0.02 && w.reelProgress < 0.3) loseFish(w, 'Slack line — the fish shook free…');
    else if (w.reelProgress >= 1) landFish(w);
    else if (w.reelProgress <= 0) loseFish(w, 'It ran back to deep water…');
  }
}

export function daySummary(w) {
  const bySpecies = {};
  for (const c of w.catches) {
    bySpecies[c.sp.name] = bySpecies[c.sp.name] || { n: 0, kg: 0, coins: 0, sp: c.sp };
    bySpecies[c.sp.name].n++; bySpecies[c.sp.name].kg += c.kg; bySpecies[c.sp.name].coins += c.value;
  }
  return { rows: Object.values(bySpecies).sort((a, b) => b.coins - a.coins),
           count: w.catches.length, kg: w.totalKg, coins: w.coins, best: w.best };
}
