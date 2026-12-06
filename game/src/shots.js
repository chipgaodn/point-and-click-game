// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules forward
// from a fresh world through a fixed script of clicks — the same clicks a player makes —
// so the frame is what a real game looks like and the same seed always gives the same frame.
// The start shot shows the cottage with two objects already in the pockets, the play shot
// shows the lamp room with the lamp oiled, and the end shot shows the rescue.
import { STEP } from './config.js';
import { SCREEN_PLAY, SCREEN_WIN } from './render.js';

/** Click a hotspot by id (with an inventory item, when given) and step until Pip arrives and acts. */
function click(world, id, item) {
  const state = world.state;
  const hotspot = state.room === 'cottage' || state.room === 'stair' || state.room === 'lamp'
    ? world.visibleHotspots().find((h) => h.id === id)
    : null;
  if (!hotspot) return false;
  world.clickHotspot(hotspot, item || null);
  for (let i = 0; i < 60 * 30; i += 1) {
    world.step(STEP, false);
    if (!state.pending && !state.pip.walking) return true;
  }
  return false;
}

/** The whole puzzle chain, as far as `upto` asks: 'start' stops after matches and fish. */
function playChain(world, upto) {
  click(world, 'mantel');
  click(world, 'bucket');
  if (upto === 'start') {
    click(world, 'bram');
    return;
  }
  click(world, 'cat', 'fish');
  click(world, 'oilcan');
  click(world, 'lantern-hook');
  world.selectItem('matches');
  world.combine('matches', 'lantern');
  click(world, 'door-stair');
  if (upto === 'play') {
    // In the stairwell with the lantern lit: take the key, unlock the lamp room, go in, pour the oil.
    click(world, 'key');
    click(world, 'door-lamp', 'key');
    click(world, 'door-lamp');
    click(world, 'lamp', 'oilcan');
    return;
  }
  click(world, 'key');
  click(world, 'door-lamp', 'key');
  click(world, 'door-lamp');
  click(world, 'lamp', 'oilcan');
  click(world, 'lamp', 'matches');
  click(world, 'crank');
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and return the
 * screen to draw over it and the best time to show.
 */
export function stageShot(name, world) {
  world.reset();
  world.state.phase = 'play';
  if (name === 'play') {
    playChain(world, 'play');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    playChain(world, 'end');
    return { screen: SCREEN_WIN, best: 132 };
  }
  playChain(world, 'start');
  return { screen: SCREEN_PLAY, best: 0 };
}
