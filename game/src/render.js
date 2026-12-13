// Canvas rendering: a painted dusk jetty, all art drawn in code.
import { W, H, WATER_Y, ANGLER, SPECIES, RARITY_NAMES, RARITY_COLORS, UPGRADES, GOAL_COINS } from './config.js';
import { clamp, lerp } from './random.js';
import { daySummary } from './world.js';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function panel(c, x, y, w, h, alpha = 0.72) {
  c.fillStyle = `rgba(24,16,48,${alpha})`; rr(c, x, y, w, h, 14); c.fill();
  c.strokeStyle = 'rgba(255,205,130,0.45)'; c.lineWidth = 1.5; c.stroke();
}
function text(c, s, x, y, size, color = '#fff', align = 'left', weight = 600) {
  c.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = 'rgba(10,6,24,0.55)'; c.fillText(s, x + 1.5, y + 1.5);
  c.fillStyle = color; c.fillText(s, x, y);
}

export function drawFish(c, x, y, size, sp, flip = 1, wiggle = 0, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(flip, 1); c.globalAlpha = alpha;
  const tail = Math.sin(wiggle) * size * 0.16;
  if (sp && sp.glow) { c.shadowColor = sp.glow; c.shadowBlur = 22; }
  c.fillStyle = sp ? sp.fin : '#456';
  c.beginPath(); // tail
  c.moveTo(-size * 0.72, 0); c.lineTo(-size * 1.18, -size * 0.42 + tail);
  c.lineTo(-size * 1.05, 0); c.lineTo(-size * 1.18, size * 0.42 + tail); c.closePath(); c.fill();
  c.beginPath(); // dorsal fin
  c.moveTo(-size * 0.25, -size * 0.34); c.quadraticCurveTo(size * 0.05, -size * 0.72, size * 0.38, -size * 0.3);
  c.closePath(); c.fill();
  const g = c.createLinearGradient(0, -size * 0.45, 0, size * 0.45);
  g.addColorStop(0, sp ? sp.body : '#678'); g.addColorStop(1, sp ? sp.fin : '#345');
  c.fillStyle = g;
  c.beginPath(); // body
  c.moveTo(-size * 0.78, 0);
  c.quadraticCurveTo(-size * 0.2, -size * 0.52, size * 0.45, -size * 0.34);
  c.quadraticCurveTo(size * 0.95, -size * 0.12, size * 0.95, 0);
  c.quadraticCurveTo(size * 0.95, size * 0.12, size * 0.45, size * 0.34);
  c.quadraticCurveTo(-size * 0.2, size * 0.52, -size * 0.78, 0);
  c.fill();
  c.shadowBlur = 0;
  c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = Math.max(1, size * 0.03);
  for (let i = 0; i < 3; i++) { // gill + scale arcs
    c.beginPath();
    c.arc(size * (0.42 - i * 0.3), 0, size * 0.3, -1.1, 1.1); c.stroke();
  }
  c.fillStyle = '#10131c';
  c.beginPath(); c.arc(size * 0.62, -size * 0.1, Math.max(2, size * 0.07), 0, 6.29); c.fill();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(size * 0.65, -size * 0.13, Math.max(1, size * 0.025), 0, 6.29); c.fill();
  c.restore();
}

function drawScene(c, w) {
  const dusk = w.phase === 'title' ? 0.25 : clamp(1 - w.dayLeft / 225, 0, 1);
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, dusk > 0.7 ? '#241243' : '#3a2a6e');
  sky.addColorStop(0.45, '#8a4a7d'); sky.addColorStop(0.78, '#e2703a'); sky.addColorStop(1, '#ffb35c');
  c.fillStyle = sky; c.fillRect(0, 0, W, WATER_Y);
  // stars fade in as dusk deepens
  c.fillStyle = `rgba(255,255,255,${0.25 + dusk * 0.6})`;
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 240;
    c.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
  }
  // sun low over the water
  const sunY = lerp(318, WATER_Y - 6, dusk);
  const sg = c.createRadialGradient(880, sunY, 8, 880, sunY, 190);
  sg.addColorStop(0, 'rgba(255,236,170,0.95)'); sg.addColorStop(0.25, 'rgba(255,170,80,0.55)');
  sg.addColorStop(1, 'rgba(255,140,60,0)');
  c.fillStyle = sg; c.fillRect(640, sunY - 200, 480, 400);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(880, sunY, 44, 0, 6.29); c.fill();
  // far hills + pagoda silhouette
  c.fillStyle = 'rgba(52,34,84,0.85)';
  c.beginPath(); c.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 80) c.lineTo(x, WATER_Y - 46 - Math.abs(Math.sin(x * 0.006)) * 92);
  c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  c.fillStyle = 'rgba(30,20,56,0.95)';
  const px = 1120, py = WATER_Y - 128;
  for (let i = 0; i < 3; i++) {
    const ww = 92 - i * 22, yy = py + i * 34;
    c.beginPath(); c.moveTo(px - ww / 2 - 14, yy); c.quadraticCurveTo(px, yy - 20, px + ww / 2 + 14, yy);
    c.lineTo(px + ww / 2, yy + 10); c.lineTo(px - ww / 2, yy + 10); c.closePath(); c.fill();
    c.fillRect(px - ww / 3, yy + 10, (ww * 2) / 3, 26);
  }
  c.fillRect(px - 3, py - 44, 6, 30);
  // birds
  c.strokeStyle = 'rgba(30,20,50,0.8)'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((w.t * 26 + i * 230) % 1400) - 60, by = 92 + i * 26 + Math.sin(w.t + i) * 6;
    const flap = Math.sin(w.t * 7 + i * 2) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx, by - 5, bx + 1, by);
    c.quadraticCurveTo(bx + 3, by - 5, bx + 15, by + flap); c.stroke();
  }
  // water
  const wat = c.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, '#7a4a72'); wat.addColorStop(0.18, '#43306e');
  wat.addColorStop(0.6, '#241d4e'); wat.addColorStop(1, '#141033');
  c.fillStyle = wat; c.fillRect(0, WATER_Y, W, H - WATER_Y);
  // sun glitter path
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 5.6;
    const spread = 26 + i * 3.4;
    const x = 880 + Math.sin(w.t * 1.7 + i * 2.3) * spread * 0.55;
    c.fillStyle = `rgba(255,${180 - i * 2},90,${0.5 - i * 0.009})`;
    c.fillRect(x - spread / 2, y, spread * (0.5 + ((i * 37) % 10) / 14), 2.4);
  }
  // wave strokes
  c.strokeStyle = 'rgba(190,200,255,0.16)'; c.lineWidth = 1.6;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 16 + i * 10;
    const off = Math.sin(w.t * 0.9 + i * 1.7) * 22;
    c.beginPath();
    for (let x = -20; x < W + 20; x += 46) {
      const yy = y + Math.sin(x * 0.02 + w.t * 1.6 + i) * 2.2;
      x === -20 ? c.moveTo(x + off, yy) : c.lineTo(x + off, yy);
    }
    c.stroke();
  }
  // ambient fish under the surface
  for (const f of w.ambientFish) {
    const sp = SPECIES[Math.floor(f.hue * SPECIES.length) % SPECIES.length];
    drawFish(c, f.x, f.y, f.size, sp, f.dir, f.phase, 0.34);
  }
  if (w.fishShadow && (w.phase === 'waiting' || w.phase === 'bite')) {
    drawFish(c, w.fishShadow.x, w.fishShadow.y, 44, SPECIES[5], w.fishShadow.x < w.bobber.x ? 1 : -1, w.t * 6, 0.5);
  }
  for (const r of w.ripples) {
    c.strokeStyle = `rgba(220,235,255,${Math.max(0, r.a)})`; c.lineWidth = 2;
    c.beginPath(); c.ellipse(r.x, WATER_Y + 6, r.r, r.r * 0.28, 0, 0, 6.29); c.stroke();
  }
  drawJetty(c, w);
}

function drawJetty(c, w) {
  // posts + planks
  c.fillStyle = '#3a2618';
  for (const x of [36, 128, 220, 292]) c.fillRect(x, WATER_Y - 6, 15, 150);
  const deckY = WATER_Y - 42;
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#6b4630' : '#7a5236';
    c.fillRect(0, deckY + i * 7, 322 - i * 4, 6.4);
  }
  c.fillStyle = 'rgba(255,180,100,0.25)'; c.fillRect(0, deckY, 322, 3);
  // bucket + lantern
  c.fillStyle = '#546e7a'; c.beginPath();
  c.moveTo(120, deckY - 26); c.lineTo(152, deckY - 26); c.lineTo(147, deckY); c.lineTo(125, deckY); c.closePath(); c.fill();
  drawFish(c, 138, deckY - 30, 15, SPECIES[3], 1, w.t * 4, 1);
  const lg = c.createRadialGradient(52, deckY - 58, 4, 52, deckY - 58, 86);
  lg.addColorStop(0, 'rgba(255,214,130,0.85)'); lg.addColorStop(1, 'rgba(255,180,80,0)');
  c.fillStyle = lg; c.fillRect(-40, deckY - 150, 190, 190);
  c.fillStyle = '#2c1c10'; c.fillRect(49, deckY - 46, 6, 46);
  c.fillStyle = '#ffca7a'; rr(c, 40, deckY - 74, 24, 30, 6); c.fill();
  c.strokeStyle = '#2c1c10'; c.lineWidth = 2.4; rr(c, 40, deckY - 74, 24, 30, 6); c.stroke();
  // angler silhouette with conical hat
  const ax = ANGLER.x, ay = deckY;
  c.strokeStyle = '#1d1430'; c.lineCap = 'round';
  c.lineWidth = 13;
  c.beginPath(); c.moveTo(ax, ay - 62); c.lineTo(ax - 12, ay - 4); c.stroke();   // legs
  c.beginPath(); c.moveTo(ax, ay - 62); c.lineTo(ax + 17, ay - 2); c.stroke();
  c.lineWidth = 17;
  c.beginPath(); c.moveTo(ax, ay - 118); c.lineTo(ax + 3, ay - 60); c.stroke();  // torso
  c.lineWidth = 10;
  const handX = ax + 44, handY = ay - 96 + (w.charging ? Math.sin(w.t * 30) * 2 : 0);
  c.beginPath(); c.moveTo(ax + 2, ay - 108); c.lineTo(handX, handY); c.stroke(); // arm
  c.fillStyle = '#1d1430';
  c.beginPath(); c.arc(ax + 2, ay - 132, 14, 0, 6.29); c.fill();                 // head
  c.fillStyle = '#c9a45c';
  c.beginPath(); c.moveTo(ax - 30, ay - 138); c.lineTo(ax + 2, ay - 162); c.lineTo(ax + 36, ay - 138);
  c.quadraticCurveTo(ax + 2, ay - 128, ax - 30, ay - 138); c.fill();            // hat
  // rod: bends with charging / tension
  const bend = w.charging ? w.power * 34 : w.phase === 'reeling' ? w.tension * 46 : 8;
  const tipX = handX + 118, tipY = handY - 96 + bend;
  c.strokeStyle = '#241636'; c.lineWidth = 4.5;
  c.beginPath(); c.moveTo(handX - 22, handY + 16);
  c.quadraticCurveTo(handX + 62, handY - 66, tipX, tipY); c.stroke();
  w._rodTip = { x: tipX, y: tipY };
  // line + bobber
  const inWater = ['waiting', 'bite', 'reeling'].includes(w.phase);
  const bx = w.phase === 'flying' || inWater ? w.bobber.x : tipX + 6;
  const by = w.phase === 'flying' ? w.bobber.y
    : inWater ? WATER_Y + 6 + Math.sin(w.t * 3) * 3 + (w.phase === 'bite' ? 9 : 0)
    : tipY + 66 + Math.sin(w.t * 2) * 5;
  c.strokeStyle = 'rgba(240,240,255,0.75)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(tipX, tipY);
  const sag = inWater ? 26 : 8;
  c.quadraticCurveTo((tipX + bx) / 2, Math.max(tipY, by) + sag, bx, by); c.stroke();
  c.fillStyle = '#e53935'; c.beginPath(); c.arc(bx, by, 7, Math.PI, 0); c.fill();
  c.fillStyle = '#fff'; c.beginPath(); c.arc(bx, by, 7, 0, Math.PI); c.fill();
  if (w.phase === 'bite') {
    text(c, '!', bx, by - 44 - Math.abs(Math.sin(w.t * 9)) * 10, 54, '#ffd54f', 'center', 800);
  }
  if (w.phase === 'reeling' && w.fish) {
    const fx = clamp(w.bobber.x, 360, 1150);
    drawFish(c, fx, WATER_Y + 42 + Math.sin(w.t * 7) * 9, 34 + w.fish.kg * 4, w.fish.sp,
      Math.sin(w.t * 2.6) > 0 ? -1 : 1, w.t * 11, 0.95);
  }
  for (const p of w.particles) {
    c.fillStyle = p.kind === 'spark' ? 'rgba(255,213,79,0.9)' : 'rgba(200,230,255,0.85)';
    c.beginPath(); c.arc(p.x, p.y, p.kind === 'spark' ? 3 : 2.4, 0, 6.29); c.fill();
  }
}

function drawHud(c, w) {
  panel(c, 18, 16, 392, 64);
  const mm = Math.floor(Math.max(0, w.dayLeft) / 60), ss = Math.floor(Math.max(0, w.dayLeft) % 60);
  text(c, `🌇 ${mm}:${String(ss).padStart(2, '0')}`, 36, 48, 30, w.dayLeft < 30 ? '#ff8a65' : '#ffe0b2');
  text(c, `🐟 ${w.catches.length} caught`, 168, 48, 24, '#e1f5fe');
  text(c, `🪙 ${w.coins}`, 306, 48, 26, '#ffd54f');
  // goal bar
  panel(c, 18, 90, 392, 30, 0.5);
  c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, 30, 100, 268, 10, 5); c.fill();
  c.fillStyle = '#ffb74d'; rr(c, 30, 100, 268 * clamp(w.coins / GOAL_COINS, 0, 1), 10, 5); c.fill();
  text(c, `goal ${GOAL_COINS}`, 398, 105, 16, '#ffe0b2', 'right');
  // shop strip
  panel(c, 836, 16, 426, 104, 0.62);
  text(c, 'JETTY SHOP — keys 1 · 2 · 3', 1049, 38, 17, '#ffcc80', 'center', 700);
  UPGRADES.forEach((up, i) => {
    const x = 850 + i * 140;
    const owned = w.owned[up.id];
    c.fillStyle = owned ? 'rgba(102,187,106,0.35)' : w.coins >= up.cost ? 'rgba(255,183,77,0.28)' : 'rgba(255,255,255,0.08)';
    rr(c, x, 52, 132, 56, 10); c.fill();
    text(c, `${i + 1} ${up.name}`, x + 66, 70, 16, owned ? '#a5d6a7' : '#fff', 'center', 700);
    text(c, owned ? 'OWNED ✓' : `🪙 ${up.cost}`, x + 66, 94, 16, owned ? '#a5d6a7' : '#ffd54f', 'center');
  });
  if (w.messageT > 0 && w.message) {
    panel(c, 290, 636, 700, 52, 0.66);
    text(c, w.message, 640, 662, 23, '#fff8e1', 'center');
  }
  if (w.phase === 'aim') {
    panel(c, 470, 560, 340, 62, 0.66);
    text(c, w.charging ? 'RELEASE TO CAST!' : 'HOLD SPACE / MOUSE', 640, 580, 20, '#ffe0b2', 'center', 700);
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, 496, 598, 288, 14, 7); c.fill();
    const pg = c.createLinearGradient(496, 0, 784, 0);
    pg.addColorStop(0, '#66bb6a'); pg.addColorStop(0.65, '#ffee58'); pg.addColorStop(1, '#ef5350');
    c.fillStyle = pg; rr(c, 496, 598, 288 * w.power, 14, 7); c.fill();
    text(c, w.power > 0.75 ? 'DEEP' : w.power > 0.4 ? 'MID' : 'SHALLOW', 640, 605, 13, '#241636', 'center', 800);
  }
  if (w.phase === 'reeling' && w.fish) {
    panel(c, 390, 540, 500, 92, 0.74);
    text(c, `${w.fish.sp.name} is fighting!`, 640, 562, 22, RARITY_COLORS[w.fish.sp.rarity], 'center', 700);
    const gx = 430, gw = 420, greenHalf = (w.owned.rod ? 0.17 : 0.12) * gw;
    c.fillStyle = 'rgba(239,83,80,0.55)'; rr(c, gx, 584, gw, 18, 9); c.fill();
    c.fillStyle = 'rgba(102,187,106,0.9)'; rr(c, gx + gw / 2 - greenHalf, 584, greenHalf * 2, 18, 9); c.fill();
    const nx = gx + clamp(w.tension, 0, 1) * gw;
    c.fillStyle = '#fff'; rr(c, nx - 4, 578, 8, 30, 4); c.fill();
    text(c, 'slack', gx + 4, 618, 14, '#b0bec5'); text(c, 'SNAP!', gx + gw - 4, 618, 14, '#ef9a9a', 'right');
    c.fillStyle = 'rgba(255,255,255,0.16)'; rr(c, gx, 626, gw, 8, 4); c.fill();
    c.fillStyle = '#4fc3f7'; rr(c, gx, 626, gw * clamp(w.reelProgress, 0, 1), 8, 4); c.fill();
  }
  if (w.paused) {
    c.fillStyle = 'rgba(10,6,24,0.55)'; c.fillRect(0, 0, W, H);
    text(c, 'PAUSED — press P to resume', 640, 360, 40, '#ffe0b2', 'center', 700);
  }
}

function drawCaught(c, w) {
  const f = w.lastCatch; if (!f) return;
  panel(c, 390, 150, 500, 330, 0.88);
  text(c, '🎣 CAUGHT!', 640, 196, 40, '#ffd54f', 'center', 800);
  drawFish(c, 640, 292, 74 + f.kg * 3, f.sp, 1, w.t * 6, 1);
  text(c, f.sp.name, 640, 382, 36, RARITY_COLORS[f.sp.rarity], 'center', 800);
  text(c, `${f.sp.latin} · ${RARITY_NAMES[f.sp.rarity]}`, 640, 414, 19, '#b0bec5', 'center');
  text(c, `${f.kg.toFixed(1)} kg  →  sold for 🪙 ${f.value}`, 640, 446, 25, '#ffe0b2', 'center', 700);
  text(c, w.dayOver ? 'press SPACE for the day log' : 'press SPACE to cast again', 640, 500, 19, '#e1f5fe', 'center');
}

function drawLog(c, w) {
  c.fillStyle = 'rgba(10,6,24,0.45)'; c.fillRect(0, 0, W, H);
  panel(c, 300, 66, 680, 588, 0.92);
  const s = daySummary(w);
  text(c, '📖 Catch Log — What the Day Was Worth', 640, 112, 31, '#ffd54f', 'center', 800);
  text(c, `${s.count} fish · ${s.kg.toFixed(1)} kg total · ${w.castCount} casts · ${w.escaped} escaped`,
    640, 150, 20, '#e1f5fe', 'center');
  let y = 196;
  if (!s.rows.length) text(c, 'The bucket stayed empty… the fish win today.', 640, y + 30, 23, '#b0bec5', 'center');
  for (const r of s.rows.slice(0, 8)) {
    drawFish(c, 392, y, 24, r.sp, 1, 0, 1);
    text(c, `${r.sp.name} ×${r.n}`, 436, y, 22, RARITY_COLORS[r.sp.rarity]);
    text(c, `${r.kg.toFixed(1)} kg`, 760, y, 21, '#cfd8dc', 'right');
    text(c, `🪙 ${r.coins}`, 916, y, 22, '#ffd54f', 'right', 700);
    y += 46;
  }
  c.strokeStyle = 'rgba(255,205,130,0.5)'; c.beginPath(); c.moveTo(360, 584); c.lineTo(920, 584); c.stroke();
  text(c, s.best ? `Best catch: ${s.best.sp.name} (${s.best.kg.toFixed(1)} kg, 🪙 ${s.best.value})` : '',
    640, 606, 20, '#ffe0b2', 'center');
  const verdict = w.coins >= GOAL_COINS ? '🏆 A legendary day at the jetty!'
    : w.coins >= 450 ? '🌟 A fine day\'s fishing.' : w.coins > 0 ? '🌙 A quiet dusk — try deeper casts.' : '';
  text(c, `Coins in pocket: 🪙 ${w.coins}   ${verdict}`, 640, 636, 23, '#fff', 'center', 700);
  text(c, 'press R to fish another dusk', 640, 700, 17, '#90a4ae', 'center');
}

function drawTitle(c, w) {
  panel(c, 300, 92, 680, 360, 0.78);
  text(c, 'SENJA DI DERMAGA', 640, 168, 58, '#ffd54f', 'center', 800);
  text(c, '— Dusk at the Jetty —', 640, 216, 28, '#ffcc80', 'center');
  text(c, 'One dusk. One rod. Eight fish worth chasing,', 640, 272, 23, '#f5f5f5', 'center');
  text(c, 'from mudskippers to the Lantern Leviathan.', 640, 304, 23, '#f5f5f5', 'center');
  text(c, '🎣 HOLD to charge your cast · release to throw deep', 640, 352, 21, '#e1f5fe', 'center');
  text(c, '⚡ Press the instant the bobber dives', 640, 384, 21, '#e1f5fe', 'center');
  text(c, '🪙 Sell every catch, buy gear, fill the log', 640, 416, 21, '#e1f5fe', 'center');
  const pulse = 0.75 + Math.sin(w.t * 4) * 0.25;
  c.globalAlpha = pulse;
  text(c, '▶  PRESS SPACE OR CLICK TO FISH', 640, 500, 30, '#a5d6a7', 'center', 800);
  c.globalAlpha = 1;
}

export function render(c, w) {
  drawScene(c, w);
  if (w.phase === 'title') drawTitle(c, w);
  else {
    drawHud(c, w);
    if (w.phase === 'caught') drawCaught(c, w);
    if (w.phase === 'log') drawLog(c, w);
  }
}
