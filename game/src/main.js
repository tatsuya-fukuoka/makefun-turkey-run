// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s steps
// (several in a slow frame, none in a fast one), world events become sounds and screen-reader
// announcements, and the renderer paints what is there. The game moves between four screens:
// title, play, paused and over (escaped or caught).
//
// ?seed=N fixes the course. ?shot=start|play|end|escaped (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, GOAL_M, PX_PER_M, STEP, STAGES } from './config.js';
import { createAudio } from './audio.js';
import { createMusic } from './music.js';
import { ACTION_CONFIRM, ACTION_JUMP, ACTION_MUTE, ACTION_PAUSE, ACTION_RESTART, createInput } from './input.js';
import {
  EVENT_CAUGHT, EVENT_CORN, EVENT_ESCAPED, EVENT_FLAP, EVENT_HIT, EVENT_JUMP, EVENT_LAND, EVENT_STAGE, EVENT_WARN,
  PHASE_ESCAPED, createWorld,
} from './world.js';
import { createRenderer } from './renderer.js';
import { BUTTON_MUTE, BUTTON_RESTART, BUTTON_RESUME, BUTTON_START, BUTTON_TITLE, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, buttonAt } from './screens.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;
/** After a run ends, ignore restart presses this long so a frantic jump key does not skip the result. */
const RESTART_GUARD = 0.7;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(seed);
const renderer = createRenderer(canvas);

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world, seed);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, { best: scene.best, newBest: scene.newBest, muted: false });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  const audio = createAudio();
  const music = createMusic(audio);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let newBest = false;
  let overAge = 0;
  let accumulator = 0;
  let last = performance.now();
  let hot = null;

  world.reset();

  function announce(message) {
    status.textContent = message;
  }

  function tempoFor(stage) {
    return 126 + stage * 9;
  }

  function startRun() {
    audio.unlock();
    music.resume();
    world.reset();
    accumulator = 0;
    screen = SCREEN_PLAY;
    audio.play('start');
    music.set('play', tempoFor(0));
    announce(`Run! Reach the fence ${GOAL_M} metres away. Jump with up or space, duck with down.`);
  }

  function toTitle() {
    world.reset();
    screen = SCREEN_TITLE;
    music.set('title', 112);
    announce('Gobble Getaway. Press Space, Enter or click Start.');
  }

  function endRun() {
    const s = world.state;
    screen = SCREEN_OVER;
    overAge = 0;
    newBest = s.score > best;
    if (newBest) {
      best = s.score;
      saveBest(best);
    }
    music.set('off');
    announce(
      s.phase === PHASE_ESCAPED
        ? `You escaped! Score ${s.score}. Best ${best}.`
        : `Caught. Dinner is served. You got ${Math.floor(s.distance / PX_PER_M)} metres. Score ${s.score}. Best ${best}.`,
    );
  }

  function pause(on) {
    screen = on ? SCREEN_PAUSED : SCREEN_PLAY;
    announce(on ? 'Paused.' : 'Running.');
    music.set(on ? 'title' : 'play', tempoFor(world.state.stage));
  }

  function playEvents(events) {
    const s = world.state;
    if (events & EVENT_JUMP) audio.play('jump');
    if (events & EVENT_FLAP) audio.play('flap');
    if (events & EVENT_LAND) audio.play('land');
    if (events & EVENT_CORN) audio.play('corn', s.combo);
    if (events & EVENT_WARN) audio.play('warn');
    if (events & EVENT_HIT) {
      audio.play('hit');
      announce(`Stumble! The farmer gains. ${s.stumbles} stumbles so far.`);
    }
    if (events & EVENT_STAGE) {
      audio.play('stage');
      music.set('play', tempoFor(s.stage));
      announce(`Stage ${s.stage + 1}: ${STAGES[s.stage].name}.`);
    }
    if (events & EVENT_CAUGHT) {
      music.set('off');
      audio.play('caught');
      announce('Caught by the farmer!');
    }
    if (events & EVENT_ESCAPED) {
      music.set('off');
      audio.play('escaped');
      announce('Through the fence! You escaped!');
    }
  }

  function pressButton(id) {
    audio.unlock();
    if (id === BUTTON_MUTE) {
      audio.toggleMute();
      return;
    }
    audio.play('click');
    if (id === BUTTON_START || id === BUTTON_RESTART) startRun();
    else if (id === BUTTON_RESUME) pause(false);
    else if (id === BUTTON_TITLE) toTitle();
  }

  function handleInput() {
    for (const click of input.takeClicks()) {
      const id = buttonAt(screen, click.x, click.y);
      if (id) pressButton(id);
      else if (screen === SCREEN_PLAY) audio.unlock();
    }
    const actions = input.takeActions();
    if (actions) audio.unlock();
    if (actions & ACTION_MUTE) audio.toggleMute();
    if (screen === SCREEN_TITLE && actions & (ACTION_CONFIRM | ACTION_JUMP)) startRun();
    else if (screen === SCREEN_OVER && overAge > RESTART_GUARD && actions & (ACTION_CONFIRM | ACTION_RESTART)) startRun();
    else if (screen === SCREEN_PLAY) {
      if (actions & ACTION_PAUSE) pause(true);
      else if (actions & ACTION_RESTART) startRun();
      else if (actions & ACTION_JUMP) world.pressJump();
    } else if (screen === SCREEN_PAUSED && actions & (ACTION_PAUSE | ACTION_CONFIRM)) pause(false);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleInput();
    if (screen === SCREEN_OVER) overAge += dt;
    accumulator += dt;
    const held = input.held();
    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) {
        if (screen === SCREEN_TITLE) world.idle(STEP);
        else world.tick(STEP);
      } else if (screen === SCREEN_PLAY) {
        playEvents(world.step(STEP, held));
        if (world.state.finaleDone) endRun();
      } else accumulator = 0;
    }
    renderer.draw(world.state, screen, { best, newBest, muted: audio.muted, hot });
  }

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    hot = buttonAt(screen, ((event.clientX - rect.left) / rect.width) * 960, ((event.clientY - rect.top) / rect.height) * 540);
    canvas.style.cursor = hot ? 'pointer' : 'default';
  });
  // Leaving the tab pauses a running game rather than letting the farmer catch up unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY && world.state.phase === 0) pause(true);
  });
  // The first gesture unlocks audio; the title music starts with it.
  window.addEventListener('pointerdown', () => {
    if (audio.unlock() && screen === SCREEN_TITLE) {
      music.resume();
      music.set('title', 112);
    }
  }, { once: true });
  window.addEventListener('keydown', () => {
    if (audio.unlock() && screen === SCREEN_TITLE) {
      music.resume();
      music.set('title', 112);
    }
  }, { once: true });

  announce('Gobble Getaway. Press Space, Enter or click Start to run from the farmer.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();

