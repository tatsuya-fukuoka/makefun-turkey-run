// Keyboard, mouse and touch input. Held controls (duck, jump held) are read as state; one-shot
// presses (jump, confirm, pause, mute, restart) are queued as flags the loop takes once, so a
// press between two frames is never lost and never counted twice. Pointer positions are mapped
// to the 960 x 540 field. Playing with a pointer: press anywhere to jump, press and hold the
// lower strip of the screen (or use the right button) to duck.

import { FIELD } from './config.js';

export const ACTION_JUMP = 1;
export const ACTION_CONFIRM = 2;
export const ACTION_PAUSE = 4;
export const ACTION_MUTE = 8;
export const ACTION_RESTART = 16;

const JUMP_KEYS = new Set(['ArrowUp', 'KeyW', 'Space']);
const DUCK_KEYS = new Set(['ArrowDown', 'KeyS']);
const CONFIRM_KEYS = new Set(['Space', 'Enter']);
const PAUSE_KEYS = new Set(['KeyP', 'Escape']);
const DUCK_ZONE_Y = FIELD.height * 0.72;

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let pointerJump = false;
  let pointerDuck = false;
  let clicks = [];

  function toField(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * FIELD.width,
      y: ((event.clientY - rect.top) / rect.height) * FIELD.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const code = event.code;
    let known = true;
    if (JUMP_KEYS.has(code) || DUCK_KEYS.has(code)) keys.add(code);
    else if (!CONFIRM_KEYS.has(code) && !PAUSE_KEYS.has(code) && code !== 'KeyM' && code !== 'KeyR' && !code.startsWith('Arrow')) known = false;
    if (!known) return;
    event.preventDefault();
    if (event.repeat) return;
    if (JUMP_KEYS.has(code)) actions |= ACTION_JUMP;
    if (CONFIRM_KEYS.has(code)) actions |= ACTION_CONFIRM;
    if (PAUSE_KEYS.has(code)) actions |= ACTION_PAUSE;
    if (code === 'KeyM') actions |= ACTION_MUTE;
    if (code === 'KeyR') actions |= ACTION_RESTART;
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    keys.clear();
    pointerJump = false;
    pointerDuck = false;
  });

  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  canvas.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    const point = toField(event);
    clicks.push(point);
    if (point.y > DUCK_ZONE_Y || event.button === 2) pointerDuck = true;
    else {
      pointerJump = true;
      actions |= ACTION_JUMP;
    }
    if (canvas.setPointerCapture) canvas.setPointerCapture(event.pointerId);
  });
  const release = () => {
    pointerJump = false;
    pointerDuck = false;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  return {
    /** What is held right now: the jump button (for a longer jump) and the duck button. */
    held() {
      return {
        jump: pointerJump || [...keys].some((code) => JUMP_KEYS.has(code)),
        duck: pointerDuck || [...keys].some((code) => DUCK_KEYS.has(code)),
      };
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Pointer presses since the last call, as {x, y} in field coordinates. */
    takeClicks() {
      const taken = clicks;
      clicks = [];
      return taken;
    },
  };
}
