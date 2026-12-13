// Boot: canvas, fixed-step loop, phase-change sound cues, ?shot= staging.
import { W, H } from './config.js';
import { createWorld, update } from './world.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
let world = createWorld(seed);
const shot = params.get('shot');
if (shot) stageShot(world, shot);

function resize() {
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${W * scale}px`; canvas.style.height = `${H * scale}px`;
  canvas.style.left = `${(innerWidth - W * scale) / 2}px`;
  canvas.style.top = `${(innerHeight - H * scale) / 2}px`;
  canvas.style.position = 'fixed';
}
addEventListener('resize', resize); resize();

const input = attachInput(canvas, () => world, (w) => { world = w; });
let last = performance.now(), acc = 0, prevPhase = world.phase, reelTick = 0;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  if (!shot) {
    acc += dt;
    while (acc >= 1 / 60) { update(world, 1 / 60, input); acc -= 1 / 60; }
  } else {
    world.t += dt; // gentle animation behind staged screenshots
  }
  if (world.phase !== prevPhase) {
    if (!world.muted) {
      if (world.phase === 'waiting') sfx.splash();
      else if (world.phase === 'bite') sfx.bite();
      else if (world.phase === 'caught') sfx.caught(world.lastCatch?.sp.rarity ?? 0);
      else if (world.phase === 'aim' && prevPhase === 'reeling') sfx.snap();
    }
    status.textContent = world.message || world.phase;
    prevPhase = world.phase;
  }
  if (world.phase === 'reeling' && input.held && !world.muted && now - reelTick > 90) {
    sfx.reel(); reelTick = now;
  }
  render(ctx, world);
}
requestAnimationFrame(frame);
