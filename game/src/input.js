// Keyboard + mouse: hold/release to cast and reel, 1/2/3 shop, P pause, M mute, R restart.
import { press, release, buyUpgrade, createWorld } from './world.js';
import { ensureAudio, sfx } from './audio.js';

export function attachInput(canvas, getWorld, setWorld) {
  const input = { held: false };
  let prevPhase = '';
  const down = () => {
    ensureAudio();
    if (input.held) return;
    input.held = true;
    const w = getWorld();
    prevPhase = w.phase;
    press(w);
    if (prevPhase === 'aim') { /* charging starts */ }
    if (w.phase === 'reeling' && prevPhase === 'bite') sfx.bite();
  };
  const up = () => {
    if (!input.held) return;
    input.held = false;
    const w = getWorld();
    const before = w.phase;
    release(w);
    if (before === 'aim' && w.phase === 'flying') sfx.cast();
  };
  canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); down(); });
  window.addEventListener('pointerup', up);
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    const w = getWorld();
    if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); down(); }
    else if (e.key === '1' || e.key === '2' || e.key === '3') {
      ensureAudio();
      if (buyUpgrade(w, Number(e.key) - 1)) sfx.buy(); else sfx.denied();
    }
    else if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') w.paused = !w.paused;
    else if (e.key === 'm' || e.key === 'M') w.muted = !w.muted;
    else if (e.key === 'r' || e.key === 'R') setWorld(createWorld(w.seed));
    else if (e.key === 'l' || e.key === 'L') { if (w.phase !== 'title') w.phase = 'log'; }
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' || e.code === 'Enter') up();
  });
  return input;
}
