// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps (several in a slow frame, none in a fast one), and the renderer paints what is there.
// The game moves between five screens: title, play, paused, win and lose.
//
// ?seed=N fixes the rain. ?shot=start|play|end (with &seed=N) stages that scene instead of
// running the loop, paints it twice and sets window.__shotReady for a screenshot.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_LOSE, EVENT_WIN } from './world.js';
import { ACTION_CONFIRM, ACTION_DESELECT, ACTION_PAUSE, createInput, toField } from './input.js';
import { createRenderer, SCREEN_LOSE, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

/** The longest frame the loop catches up on; a longer stall (a hidden tab) is dropped, not replayed. */
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const view = renderer.view;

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
    // Storage can be off (private windows): the best time then lasts this visit only.
  }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, scene.screen, scene.best, { hover: null });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

/** Where the inventory strip's slots sit, in logical coordinates (must match render.js). */
const INVENTORY = { y: 620, x0: 150, slot: 64, gap: 14 };

function inventorySlotAt(x, y) {
  if (y < INVENTORY.y + 8 || y > INVENTORY.y + 8 + INVENTORY.slot) return -1;
  const index = Math.floor((x - INVENTORY.x0) / (INVENTORY.slot + INVENTORY.gap));
  if (index < 0 || index >= world.state.inventory.length) return -1;
  const slotX = INVENTORY.x0 + index * (INVENTORY.slot + INVENTORY.gap);
  if (x < slotX || x > slotX + INVENTORY.slot) return -1;
  return index;
}

function runGame() {
  const input = createInput(canvas, view);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();
  const ui = { hover: null };

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    world.reset();
    world.state.phase = 'play';
    accumulator = 0;
    screen = SCREEN_PLAY;
    announce('Playing. The Gull has five minutes. Light the lamp.');
  }

  function endGame(won) {
    screen = won ? SCREEN_WIN : SCREEN_LOSE;
    if (won && world.state.timeLeft > best) {
      best = world.state.timeLeft;
      saveBest(best);
    }
    announce(won
      ? `The light is lit. The Gull is safe, with ${world.state.timeLeft} seconds to spare.`
      : 'Too late. The Gull struck the rocks in the dark.');
  }

  function handleClick(event) {
    if (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_LOSE) {
      startGame();
      return;
    }
    if (screen !== SCREEN_PLAY) return;
    const p = toField(event, canvas, view);
    const slot = inventorySlotAt(p.x, p.y);
    if (slot >= 0) {
      const id = world.state.inventory[slot];
      if (world.state.selected && world.state.selected !== id) {
        world.combine(world.state.selected, id);
      } else {
        world.selectItem(id);
      }
      return;
    }
    const hotspot = world.hotspotAt(p.x, p.y);
    if (hotspot) {
      world.clickHotspot(hotspot, world.state.selected);
    } else if (p.y < 556) {
      world.clickFloor(p.x);
    } else {
      world.state.selected = null;
    }
  }

  function handleActions() {
    const actions = input.takeActions();
    if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_WIN || screen === SCREEN_LOSE)) startGame();
    else if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    } else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) {
      screen = SCREEN_PLAY;
      announce('Playing.');
    }
    if (actions & ACTION_DESELECT) world.state.selected = null;
  }

  function updateHover() {
    const mouse = input.mouse;
    if (!mouse.inside || screen !== SCREEN_PLAY) {
      ui.hover = null;
      world.state.mouseX = -1;
      world.state.mouseY = -1;
      canvas.style.cursor = 'default';
      return;
    }
    world.state.mouseX = mouse.x;
    world.state.mouseY = mouse.y;
    const slot = inventorySlotAt(mouse.x, mouse.y);
    if (slot >= 0) {
      ui.hover = null;
      canvas.style.cursor = 'pointer';
      return;
    }
    const hotspot = world.hotspotAt(mouse.x, mouse.y);
    ui.hover = hotspot;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  }

  function step() {
    if (screen === SCREEN_TITLE) {
      world.step(STEP, true);
      return;
    }
    const events = world.step(STEP, false);
    if (events & EVENT_WIN) endGame(true);
    else if (events & EVENT_LOSE) endGame(false);
  }

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    handleActions();
    updateHover();
    if (screen === SCREEN_TITLE || screen === SCREEN_PLAY) {
      while (accumulator >= STEP && (screen === SCREEN_TITLE || screen === SCREEN_PLAY)) {
        step();
        accumulator -= STEP;
      }
    } else {
      accumulator = 0;
    }
    renderer.draw(world.state, screen, best, ui);
  }

  canvas.addEventListener('pointerdown', handleClick);
  window.addEventListener('keydown', (event) => {
    if (event.code === 'Escape' && screen === SCREEN_PLAY) input.queueDeselect();
  });

  // Leaving the tab pauses a running game rather than letting the ship sail unseen.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) {
      screen = SCREEN_PAUSED;
      announce('Paused.');
    }
  });

  announce('The Last Lighthouse. Press Space or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
