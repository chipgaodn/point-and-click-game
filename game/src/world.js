// The game's rules and state, with no drawing and no browser in it: Pip's walk, the three
// rooms, the inventory, the puzzle chain, Bram's memory and the ship's clock. step() advances
// one fixed step and returns what happened as bit flags, so the caller can react without the
// world knowing about screens or sound. Clicks arrive as intents: the world walks Pip to the
// hotspot first and only then performs the action, so walking and using answer at once.
import { BRAM_LINES, FIELD, ITEMS, PIP, ROOMS, STEP, TIME_LIMIT } from './config.js';

export const EVENT_WIN = 1;
export const EVENT_LOSE = 2;
export const EVENT_DIALOGUE = 4;
export const EVENT_ITEM = 8;

export function createWorld(random) {
  const state = {
    room: 'cottage',
    pip: { x: PIP.startX, targetX: PIP.startX, facing: 1, walking: false },
    inventory: [],
    selected: null,
    flags: {
      talked: false,
      fishGiven: false,
      catMoved: false,
      oilTaken: false,
      lanternTaken: false,
      lanternLit: false,
      keyTaken: false,
      lampRoomUnlocked: false,
      lampOiled: false,
      lampLit: false,
      lensTurned: false,
    },
    timeLeft: TIME_LIMIT,
    elapsed: 0,
    dialogue: 'Rain hammers the shutters. Somewhere out at sea, the Gull is looking for a light that is not there.',
    speaker: '',
    phase: 'title',
    pending: null,
    rainDrops: [],
  };
  for (let i = 0; i < 40; i += 1) {
    state.rainDrops.push({ x: random() * FIELD.width, y: random() * FIELD.height, speed: 420 + random() * 260 });
  }

  function reset() {
    state.room = 'cottage';
    state.pip.x = PIP.startX;
    state.pip.targetX = PIP.startX;
    state.pip.facing = 1;
    state.pip.walking = false;
    state.inventory = [];
    state.selected = null;
    for (const key of Object.keys(state.flags)) state.flags[key] = false;
    state.timeLeft = TIME_LIMIT;
    state.elapsed = 0;
    state.dialogue = 'Rain hammers the shutters. Somewhere out at sea, the Gull is looking for a light that is not there.';
    state.speaker = '';
    state.phase = 'title';
    state.pending = null;
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
    state.selected = null;
  }

  function say(text, speaker) {
    state.dialogue = text;
    state.speaker = speaker || '';
  }

  /** The hotspots of the current room that are visible right now. */
  function visibleHotspots() {
    return ROOMS[state.room].hotspots.filter((h) => {
      if (h.id === 'oilcan' && state.flags.catMoved) return true;
      if (h.id === 'oilcan') return true; // the can is there, under the cat
      if (h.needs && !state.flags[h.needs]) return false;
      if (h.id === 'mantel' && hasItem('matches')) return false;
      if (h.id === 'bucket' && (hasItem('fish') || state.flags.fishGiven)) return false;
      if (h.id === 'lantern-hook' && hasItem('lantern')) return false;
      if (h.id === 'key' && hasItem('key')) return false;
      return true;
    });
  }

  function hotspotAt(x, y) {
    const list = visibleHotspots();
    for (let i = list.length - 1; i >= 0; i -= 1) {
      const h = list[i];
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  /** Ask Pip to walk to a hotspot and do something there. `item` is the selected inventory item, if any. Pip stops beside the thing, not on top of it. */
  function clickHotspot(hotspot, item) {
    state.pending = { hotspotId: hotspot.id, item: item || null };
    const centre = hotspot.x + hotspot.w / 2;
    const beside = state.pip.x < centre ? hotspot.x - 44 : hotspot.x + hotspot.w + 44;
    state.pip.targetX = Math.min(
      FIELD.width - 60,
      Math.max(60, beside),
    );
  }

  function clickFloor(x) {
    state.pending = null;
    state.selected = null;
    state.pip.targetX = Math.min(FIELD.width - 60, Math.max(60, x));
  }

  function selectItem(id) {
    state.selected = state.selected === id ? null : id;
  }

  /** Combine two inventory items (matches + lantern). Returns true when it worked. */
  function combine(a, b) {
    const pair = [a, b].sort().join('+');
    if (pair === 'lantern+matches' && !state.flags.lanternLit) {
      state.flags.lanternLit = true;
      // A box of matches, not a single match: lighting the lantern leaves matches to spare.
      state.selected = null;
      say('The storm lantern catches with a soft pop. Warm light spills across the dark steps.', 'Pip');
      return true;
    }
    say('Those two do not belong together.', 'Pip');
    return false;
  }

  function useItemOn(item, hotspot) {
    const f = state.flags;
    if (item === 'fish' && hotspot.id === 'cat') {
      if (f.fishGiven) { say('Mischief has had her fish. She is washing her paws and ignoring you.', 'Pip'); return; }
      f.fishGiven = true;
      f.catMoved = true;
      state.inventory = state.inventory.filter((id) => id !== 'fish');
      state.selected = null;
      say('Mischief snatches the fish and trots off to eat it by the fire. The oil can sits uncovered at last.', 'Pip');
      return;
    }
    if (item === 'matches' && hotspot.id === 'lantern-hook' && hasItem('lantern')) {
      combine('matches', 'lantern');
      return;
    }
    if (item === 'key' && hotspot.id === 'door-lamp') {
      f.lampRoomUnlocked = true;
      state.selected = null;
      say('The brass key turns with a heavy clunk. The lamp room door swings open.', 'Pip');
      return;
    }
    if (item === 'oilcan' && hotspot.id === 'lamp') {
      if (f.lampOiled) { say('The lamp is already full of oil.', 'Pip'); return; }
      f.lampOiled = true;
      say('Pip pours the oil in, slow and careful. The wick drinks it up.', '');
      return;
    }
    if (item === 'matches' && hotspot.id === 'lamp') {
      if (!f.lampOiled) { say('The lamp is dry. A match would only singe the wick.', 'Pip'); return; }
      if (f.lampLit) { say('The lamp is already burning bright.', 'Pip'); return; }
      f.lampLit = true;
      state.selected = null;
      say('The match flares — and the great lamp catches, gold light flooding the room.', 'Pip');
      return;
    }
    if (item === 'lantern' && hotspot.id === 'dark-steps' && !f.lanternLit) {
      say('The lantern is unlit. The steps are black as pitch — Pip needs a flame for it.', 'Pip');
      return;
    }
    say(`The ${ITEMS[item].name.toLowerCase()} is no use on that.`, 'Pip');
  }

  function doHotspot(hotspot) {
    const f = state.flags;
    const pending = state.pending;
    state.pending = null;
    if (pending && pending.item) {
      useItemOn(pending.item, hotspot);
      return;
    }
    switch (hotspot.kind) {
      case 'talk': {
        f.talked = true;
        state.talkCount = (state.talkCount || 0) + 1;
        if (f.lampLit) say(BRAM_LINES.afterLamp, 'Bram');
        else if (f.oilTaken) say(BRAM_LINES.afterOil, 'Bram');
        else if (f.fishGiven) say(BRAM_LINES.afterFish, 'Bram');
        else if (state.talkCount === 1) say(BRAM_LINES.first, 'Bram');
        else say(BRAM_LINES.default, 'Bram');
        break;
      }
      case 'look':
        say('The fire pops and sighs. Bram has kept it burning for forty years, and it has never once gone out.', '');
        break;
      case 'take-matches':
        takeItem('matches');
        say(ITEMS.matches.line, '');
        break;
      case 'take-fish':
        if (f.fishGiven) say('The bucket is empty now. Mischief saw to that.', 'Pip');
        else {
          takeItem('fish');
          say(ITEMS.fish.line, '');
        }
        break;
      case 'cat':
        if (f.catMoved) say('Mischief purrs by the fire, full and smug, and does not move for anyone.', 'Pip');
        else say('Mischief sits squarely on the oil can and stares at Pip. She wants fish. She always wants fish.', 'Pip');
        break;
      case 'take-oil':
        if (!f.catMoved) {
          say('Mischief growls softly and does not budge. The oil can is under her, and she knows it.', 'Pip');
        } else {
          takeItem('oilcan');
          f.oilTaken = true;
          say(ITEMS.oilcan.line, '');
        }
        break;
      case 'take-lantern':
        takeItem('lantern');
        f.lanternTaken = true;
        say(ITEMS.lantern.line, '');
        break;
      case 'dark':
        if (!f.lanternLit) say('The steps vanish into blackness. Pip will not climb blind — the lantern needs a flame.', 'Pip');
        else say('Lantern light climbs the spiral with Pip, step by step. Something glints on the floor above.', 'Pip');
        break;
      case 'take-key':
        takeItem('key');
        f.keyTaken = true;
        say(ITEMS.key.line, '');
        break;
      case 'lamp':
        if (!f.lampOiled) say('The great lamp stands cold and dry. It needs oil first, then a flame.', 'Pip');
        else if (!f.lampLit) say('The lamp is full of oil. One match, and the night will have a light again.', 'Pip');
        else say('The lamp burns steady and gold, throwing its beam across the black water.', 'Pip');
        break;
      case 'crank':
        if (!f.lampLit) say('The lens crank will not budge the dark lens. Light the lamp first.', 'Pip');
        else {
          f.lensTurned = true;
          say('Pip hauls the crank round — the lens turns, and the beam sweeps out to sea like a slow sunrise.', '');
        }
        break;
      case 'look-sea':
        say(`Rain and black water. Far off, a small light bobs — the Gull, ${Math.ceil(state.timeLeft / 60)} minutes from the rocks.`, 'Pip');
        break;
      case 'exit': {
        if (hotspot.id === 'door-lamp' && !f.lampRoomUnlocked) {
          say('Locked. The keyhole is brass, and the key is somewhere on these stairs.', 'Pip');
          break;
        }
        state.room = hotspot.to;
        state.pip.x = hotspot.to === 'cottage' ? FIELD.width - 140 : hotspot.to === 'lamp' ? 120 : 640;
        state.pip.targetX = state.pip.x;
        state.selected = null;
        say(
          hotspot.to === 'lamp'
            ? 'The lamp room: glass, brass, and the great dark lamp waiting.'
            : hotspot.to === 'stair'
              ? 'The spiral stair winds up into the dark, smelling of salt and old rope.'
              : 'The cottage, warm and close, the fire muttering to itself.',
          '',
        );
        break;
      }
      default:
        say('Nothing happens.', 'Pip');
    }
  }

  /**
   * One fixed step. `harmless` runs the ambience (title screen) without the clock or the
   * puzzles. Returns EVENT_* flags.
   */
  function step(dt, harmless) {
    let events = 0;
    for (const drop of state.rainDrops) {
      drop.y += drop.speed * dt;
      if (drop.y > FIELD.height) {
        drop.y = -10;
        drop.x = random() * FIELD.width;
      }
    }
    const pip = state.pip;
    if (pip.x !== pip.targetX) {
      const dir = Math.sign(pip.targetX - pip.x);
      pip.facing = dir;
      pip.walking = true;
      pip.x += dir * PIP.speed * dt;
      if ((dir > 0 && pip.x >= pip.targetX) || (dir < 0 && pip.x <= pip.targetX)) {
        pip.x = pip.targetX;
        pip.walking = false;
      }
    } else {
      pip.walking = false;
    }
    if (!harmless && state.phase === 'play') {
      state.elapsed += dt;
      state.timeLeft = Math.max(0, TIME_LIMIT - state.elapsed);
      if (state.timeLeft <= 0) {
        state.phase = 'lose';
        events |= EVENT_LOSE;
        return events;
      }
    }
    if (state.pending && !pip.walking && pip.x === pip.targetX) {
      const hotspot = ROOMS[state.room].hotspots.find((h) => h.id === state.pending.hotspotId);
      if (hotspot) {
        doHotspot(hotspot);
        events |= EVENT_DIALOGUE;
        if (state.flags.lensTurned && state.phase === 'play') {
          state.phase = 'win';
          events |= EVENT_WIN;
        }
      } else {
        state.pending = null;
      }
    }
    return events;
  }

  reset();
  return {
    state, reset, step, visibleHotspots, hotspotAt, clickHotspot, clickFloor,
    selectItem, combine, hasItem, say,
  };
}
