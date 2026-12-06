// Drawing only: the world's state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window and centred, the margin filled with the backdrop
// colour. Every room is painted in flat canvas shapes — a cottage by firelight, a dark
// spiral stair, a lamp room over a rainy sea — with the character, the hotspots and the
// inventory strip drawn from the same state the rules use.
import { FIELD, FONT, ITEMS, PALETTE, ROOMS, UI_FONT } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

const DIALOGUE = { y: 556, height: 64 };
const INVENTORY = { y: 620, height: 100 };
const SLOT = { size: 64, gap: 14 };

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export function createRenderer(canvas) {
  const context = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    const width = Math.round(window.innerWidth * ratio);
    const height = Math.round(window.innerHeight * ratio);
    canvas.width = width;
    canvas.height = height;
    view.scale = Math.min(width / FIELD.width, height / FIELD.height);
    view.x = (width - FIELD.width * view.scale) / 2;
    view.y = (height - FIELD.height * view.scale) / 2;
  }

  const fonts = new Map();
  function text(value, x, y, size, color, align, font) {
    const key = `${size}|${font || FONT}`;
    if (!fonts.has(key)) fonts.set(key, `${size}px ${font || FONT}`);
    context.font = fonts.get(key);
    context.fillStyle = color;
    context.textAlign = align || 'left';
    context.fillText(value, x, y);
  }

  function drawRain(state, alpha) {
    context.strokeStyle = `rgba(127, 168, 201, ${alpha})`;
    context.lineWidth = 1.5;
    context.beginPath();
    for (const drop of state.rainDrops) {
      context.moveTo(drop.x, drop.y);
      context.lineTo(drop.x - 6, drop.y + 14);
    }
    context.stroke();
  }

  function drawPip(pip, elapsed) {
    const bob = pip.walking ? Math.sin(elapsed * 14) * 3 : 0;
    const x = pip.x;
    const y = FIELD.floorY - bob;
    // Yellow raincoat, red scarf, dark boots: a silhouette that reads at a glance.
    context.fillStyle = '#2b2b26';
    context.fillRect(x - 13, y - 8, 11, 8);
    context.fillRect(x + 3, y - 8, 11, 8);
    context.fillStyle = '#f2c94c';
    roundRect(context, x - 17, y - 62, 34, 56, 10);
    context.fill();
    context.fillStyle = '#e5534b';
    context.fillRect(x - 17, y - 58, 34, 9);
    context.fillStyle = '#f2c94c';
    context.beginPath();
    context.arc(x, y - 72, 13, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#2b2b26';
    context.fillRect(x - 13, y - 86, 26, 4);
    context.fillRect(x - 13, y - 86, 5, 11);
    context.fillStyle = '#1c1c18';
    context.beginPath();
    context.arc(x + (pip.facing >= 0 ? 5 : -5), y - 72, 2, 0, Math.PI * 2);
    context.fill();
  }

  function drawBram() {
    const x = 195;
    const y = FIELD.floorY;
    // Old Bram by the fire: grey beard, green shawl, a chair that has held him for decades.
    context.fillStyle = '#5a3a22';
    context.fillRect(x - 34, y - 70, 68, 70);
    context.fillRect(x - 34, y - 70, 8, 40);
    context.fillStyle = '#3f6b4f';
    roundRect(context, x - 26, y - 118, 52, 58, 12);
    context.fill();
    context.fillStyle = '#e8dcc8';
    context.beginPath();
    context.arc(x, y - 128, 16, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#f4f4f4';
    context.beginPath();
    context.moveTo(x - 14, y - 120);
    context.lineTo(x + 14, y - 120);
    context.lineTo(x + 8, y - 96);
    context.lineTo(x - 8, y - 96);
    context.closePath();
    context.fill();
    context.fillStyle = '#3f6b4f';
    context.beginPath();
    context.arc(x, y - 140, 15, Math.PI, 0);
    context.fill();
  }

  function drawCat(moved) {
    const x = moved ? 420 : 965;
    const y = FIELD.floorY;
    context.fillStyle = '#23232b';
    context.beginPath();
    context.ellipse(x, y - 22, 34, 20, 0, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.arc(x + 28, y - 38, 13, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.moveTo(x + 20, y - 48);
    context.lineTo(x + 24, y - 60);
    context.lineTo(x + 30, y - 48);
    context.closePath();
    context.fill();
    context.beginPath();
    context.moveTo(x + 32, y - 48);
    context.lineTo(x + 36, y - 60);
    context.lineTo(x + 40, y - 48);
    context.closePath();
    context.fill();
    // Tail, curled up.
    context.strokeStyle = '#23232b';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(x - 32, y - 18);
    context.quadraticCurveTo(x - 52, y - 30, x - 44, y - 52);
    context.stroke();
    context.fillStyle = '#ffd97a';
    context.beginPath();
    context.arc(x + 32, y - 40, 2, 0, Math.PI * 2);
    context.fill();
  }

  function drawDoor(x, y, w, h, locked) {
    context.fillStyle = '#241a12';
    context.fillRect(x, y, w, h);
    context.fillStyle = locked ? '#4a3423' : '#5a4028';
    roundRect(context, x + 8, y + 8, w - 16, h - 8, 8);
    context.fill();
    context.fillStyle = locked ? '#f2c94c' : '#c9a86a';
    context.beginPath();
    context.arc(x + w - 28, y + h / 2, 6, 0, Math.PI * 2);
    context.fill();
    if (locked) {
      context.strokeStyle = '#f2c94c';
      context.lineWidth = 3;
      context.beginPath();
      context.arc(x + w - 28, y + h / 2 - 16, 8, 0, Math.PI * 2);
      context.stroke();
      context.beginPath();
      context.moveTo(x + w - 28, y + h / 2 - 8);
      context.lineTo(x + w - 28, y + h / 2 + 4);
      context.stroke();
    }
  }

  function drawFire() {
    const x = 365;
    const y = FIELD.floorY;
    const glow = context.createRadialGradient(x, y - 90, 10, x, y - 90, 150);
    glow.addColorStop(0, 'rgba(255, 154, 60, 0.45)');
    glow.addColorStop(1, 'rgba(255, 154, 60, 0)');
    context.fillStyle = glow;
    context.fillRect(x - 150, y - 240, 300, 240);
    context.fillStyle = '#241a12';
    context.fillRect(x - 60, y - 176, 120, 176);
    context.fillStyle = '#ff9a3c';
    context.beginPath();
    context.moveTo(x - 28, y - 60);
    context.quadraticCurveTo(x - 44, y - 110, x, y - 130);
    context.quadraticCurveTo(x + 44, y - 110, x + 28, y - 60);
    context.closePath();
    context.fill();
    context.fillStyle = '#ffd97a';
    context.beginPath();
    context.moveTo(x - 16, y - 55);
    context.quadraticCurveTo(x - 26, y - 92, x, y - 104);
    context.quadraticCurveTo(x + 26, y - 92, x + 16, y - 55);
    context.closePath();
    context.fill();
  }

  function drawCottage(state, hover) {
    context.fillStyle = PALETTE.cottageWall;
    context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
    context.fillStyle = '#5a4632';
    context.fillRect(0, 0, FIELD.width, 26);
    context.fillStyle = PALETTE.cottageFloor;
    context.fillRect(0, FIELD.floorY - 14, FIELD.width, DIALOGUE.y - FIELD.floorY + 14);
    // Window with rain and the black sea beyond.
    context.fillStyle = '#0e1a2b';
    context.fillRect(560, 110, 190, 150);
    context.fillStyle = '#6b4f2a';
    context.fillRect(552, 102, 206, 10);
    context.fillRect(552, 260, 206, 10);
    context.fillRect(648, 102, 10, 168);
    drawRain(state, 0.5);
    // Mantel with matches, bucket of fish, oil can.
    context.fillStyle = '#6b4f2a';
    context.fillRect(470, 330, 150, 14);
    if (!state.inventory.includes('matches')) {
      context.fillStyle = '#c94f3d';
      context.fillRect(520, 306, 34, 22);
      context.fillStyle = '#f2ead8';
      context.fillRect(520, 306, 34, 7);
    }
    context.fillStyle = '#7a6a55';
    context.beginPath();
    context.ellipse(760, FIELD.floorY - 30, 52, 44, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#8fa8c9';
    context.beginPath();
    context.ellipse(748, FIELD.floorY - 62, 16, 7, -0.4, 0, Math.PI * 2);
    context.fill();
    if (!state.flags.catMoved) {
      context.fillStyle = '#8a6f3f';
      context.fillRect(915, FIELD.floorY - 66, 70, 60);
      context.fillStyle = '#6b5636';
      context.fillRect(940, FIELD.floorY - 66, 12, 60);
    }
    drawFire();
    drawBram();
    drawCat(state.flags.catMoved);
    drawDoor(1120, 240, 110, 316, false);
    drawHotspotGlows(state, hover);
  }

  function drawStair(state, hover) {
    context.fillStyle = PALETTE.stairWall;
    context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
    const lit = state.flags.lanternLit;
    if (!lit) {
      context.fillStyle = 'rgba(8, 10, 16, 0.55)';
      context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
    }
    // Spiral steps climbing to the lamp room door.
    context.fillStyle = '#3a4152';
    for (let i = 0; i < 7; i += 1) {
      const y = 500 - i * 44;
      const w = 420 - i * 18;
      context.fillRect(640 - w / 2, y, w, 16);
    }
    drawDoor(60, 240, 100, 316, false);
    drawDoor(1080, 200, 130, 356, !state.flags.lampRoomUnlocked);
    context.fillStyle = PALETTE.stairFloor;
    context.fillRect(0, FIELD.floorY - 14, FIELD.width, DIALOGUE.y - FIELD.floorY + 14);
    // Lantern on its hook.
    if (!state.inventory.includes('lantern')) {
      context.strokeStyle = '#8a6f3f';
      context.lineWidth = 4;
      context.beginPath();
      context.moveTo(210, 220);
      context.lineTo(210, 260);
      context.stroke();
      context.fillStyle = lit ? '#ffd97a' : '#3a3f4a';
      roundRect(context, 192, 260, 36, 52, 6);
      context.fill();
    }
    if (lit) {
      const glow = context.createRadialGradient(640, 340, 20, 640, 340, 420);
      glow.addColorStop(0, 'rgba(255, 217, 122, 0.28)');
      glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
      // The brass key, glinting on a step.
      if (!state.inventory.includes('key')) {
        context.fillStyle = '#f2c94c';
        context.beginPath();
        context.arc(745, 512, 10, 0, Math.PI * 2);
        context.fill();
        context.fillRect(745, 508, 26, 7);
        context.fillRect(762, 508, 5, 12);
      }
    }
    drawHotspotGlows(state, hover);
  }

  function drawLamp(state, hover, elapsed) {
    context.fillStyle = PALETTE.lampWall;
    context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
    context.fillStyle = PALETTE.lampFloor;
    context.fillRect(0, FIELD.floorY - 14, FIELD.width, DIALOGUE.y - FIELD.floorY + 14);
    // Big window: rain, black sea, and the Gull's small light.
    context.fillStyle = PALETTE.sea;
    context.fillRect(100, 150, 260, 220);
    context.fillStyle = '#0e1a2b';
    context.fillRect(100, 150, 260, 130);
    context.fillStyle = '#6b4f2a';
    context.fillRect(92, 142, 276, 10);
    context.fillRect(92, 370, 276, 10);
    context.fillRect(226, 142, 10, 238);
    context.fillStyle = '#ffd97a';
    context.beginPath();
    context.arc(290, 330, 5, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#16324a';
    context.fillRect(100, 300, 260, 70);
    drawRain(state, 0.45);
    // The great lamp: brass base, glass, lens rings.
    const cx = 640;
    const lit = state.flags.lampLit;
    if (lit) {
      const sweep = Math.sin(elapsed * 0.7) * 0.5 + 0.5;
      const glow = context.createRadialGradient(cx, 330, 20, cx, 330, 460);
      glow.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
      glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
      context.fillStyle = glow;
      context.fillRect(0, 0, FIELD.width, DIALOGUE.y);
      context.fillStyle = `rgba(255, 240, 180, ${0.25 + sweep * 0.2})`;
      context.beginPath();
      context.moveTo(cx, 330);
      context.lineTo(cx + 420, 210);
      context.lineTo(cx + 420, 430);
      context.closePath();
      context.fill();
    }
    context.fillStyle = '#8a6f3f';
    context.fillRect(cx - 90, 500, 180, 56);
    context.fillRect(cx - 60, 440, 120, 60);
    context.fillStyle = lit ? '#ffe9a8' : '#3d4a58';
    context.beginPath();
    context.arc(cx, 330, 105, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = '#8a6f3f';
    context.lineWidth = 10;
    context.beginPath();
    context.arc(cx, 330, 105, 0, Math.PI * 2);
    context.stroke();
    context.lineWidth = 4;
    context.beginPath();
    context.arc(cx, 330, 72, 0, Math.PI * 2);
    context.stroke();
    context.beginPath();
    context.arc(cx, 330, 38, 0, Math.PI * 2);
    context.stroke();
    if (lit) {
      context.fillStyle = '#fff3c4';
      context.beginPath();
      context.arc(cx, 330, 26, 0, Math.PI * 2);
      context.fill();
    }
    // The lens crank.
    context.fillStyle = '#6b5636';
    context.fillRect(905, 470, 40, 86);
    context.strokeStyle = '#c9a86a';
    context.lineWidth = 8;
    context.beginPath();
    context.arc(925, 440, 34, state.flags.lensTurned ? 2.2 : 0.4, state.flags.lensTurned ? 2.2 + Math.PI * 1.2 : 0.4 + Math.PI * 1.2);
    context.stroke();
    context.fillStyle = '#c9a86a';
    context.beginPath();
    context.arc(925, 440, 10, 0, Math.PI * 2);
    context.fill();
    drawDoor(1120, 240, 110, 316, false);
    drawHotspotGlows(state, hover);
  }

  function drawHotspotGlows(state, hover) {
    if (!hover) return;
    const h = hover;
    context.strokeStyle = 'rgba(242, 201, 76, 0.9)';
    context.lineWidth = 3;
    context.setLineDash([8, 6]);
    roundRect(context, h.x, h.y, h.w, h.h, 12);
    context.stroke();
    context.setLineDash([]);
    // The label follows the cursor: the cursor says what answers back.
    const label = state.selected ? `Use ${ITEMS[state.selected].name} on ${h.label}` : h.label;
    context.font = `16px ${UI_FONT}`;
    const w = context.measureText(label).width + 24;
    const lx = Math.min(FIELD.width - w - 8, Math.max(8, (state.mouseX || 640) + 16));
    const ly = Math.min(DIALOGUE.y - 40, Math.max(52, (state.mouseY || 300) - 34));
    context.fillStyle = 'rgba(23, 26, 35, 0.94)';
    roundRect(context, lx, ly, w, 30, 8);
    context.fill();
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    context.fillText(label, lx + 12, ly + 20);
  }

  function drawHud(state) {
    context.fillStyle = 'rgba(13, 15, 22, 0.72)';
    context.fillRect(0, 0, FIELD.width, 48);
    text(ROOMS[state.room].name, 24, 31, 22, PALETTE.text, 'left', UI_FONT);
    const danger = state.timeLeft < 60;
    text(`The Gull reaches the rocks in ${formatTime(state.timeLeft)}`, FIELD.width / 2, 31, 22, danger ? PALETTE.danger : PALETTE.gold, 'center', UI_FONT);
    text(state.flags.lampLit ? 'The lamp burns!' : 'The lamp is dark', FIELD.width - 24, 31, 22, state.flags.lampLit ? PALETTE.accent : PALETTE.muted, 'right', UI_FONT);
  }

  function drawDialogue(state) {
    context.fillStyle = PALETTE.panel;
    context.fillRect(0, DIALOGUE.y, FIELD.width, DIALOGUE.height);
    context.fillStyle = PALETTE.panelEdge;
    context.fillRect(0, DIALOGUE.y, FIELD.width, 2);
    const line = state.speaker ? `${state.speaker}: ${state.dialogue}` : state.dialogue;
    context.font = `19px ${FONT}`;
    context.fillStyle = PALETTE.text;
    context.textAlign = 'left';
    wrapText(line, 28, DIALOGUE.y + 27, FIELD.width - 56, 24);
  }

  function wrapText(value, x, y, maxWidth, lineHeight) {
    const words = value.split(' ');
    let line = '';
    let cy = y;
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (context.measureText(test).width > maxWidth && line) {
        context.fillText(line, x, cy);
        line = word;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) context.fillText(line, x, cy);
  }

  function drawInventory(state) {
    context.fillStyle = PALETTE.inventory;
    context.fillRect(0, INVENTORY.y, FIELD.width, INVENTORY.height);
    context.fillStyle = PALETTE.inventoryEdge;
    context.fillRect(0, INVENTORY.y, FIELD.width, 2);
    text('POCKETS', 28, INVENTORY.y + 34, 15, PALETTE.muted, 'left', UI_FONT);
    const startX = 150;
    state.inventory.forEach((id, i) => {
      const x = startX + i * (SLOT.size + SLOT.gap);
      const y = INVENTORY.y + 8;
      const selected = state.selected === id;
      context.fillStyle = selected ? '#3a3220' : '#262b3a';
      roundRect(context, x, y, SLOT.size, SLOT.size, 10);
      context.fill();
      context.strokeStyle = selected ? PALETTE.selected : PALETTE.inventoryEdge;
      context.lineWidth = selected ? 3 : 2;
      roundRect(context, x, y, SLOT.size, SLOT.size, 10);
      context.stroke();
      drawItemIcon(id, x + SLOT.size / 2, y + SLOT.size / 2);
      text(ITEMS[id].name, x + SLOT.size / 2, y + SLOT.size + 15, 13, selected ? PALETTE.selected : PALETTE.muted, 'center', UI_FONT);
    });
    if (state.inventory.length === 0) {
      text('Empty — click things in the room to pick them up.', startX, INVENTORY.y + 48, 16, PALETTE.muted, 'left', UI_FONT);
    }
    text('Click an item, then click where to use it.', FIELD.width - 28, INVENTORY.y + 34, 14, PALETTE.muted, 'right', UI_FONT);
  }

  function drawItemIcon(id, cx, cy) {
    switch (id) {
      case 'matches':
        context.fillStyle = '#c94f3d';
        context.fillRect(cx - 16, cy - 8, 32, 15);
        context.fillStyle = '#f2ead8';
        context.fillRect(cx - 16, cy - 8, 32, 5);
        break;
      case 'fish':
        context.fillStyle = '#8fa8c9';
        context.beginPath();
        context.ellipse(cx, cy, 18, 8, 0, 0, Math.PI * 2);
        context.fill();
        context.beginPath();
        context.moveTo(cx + 16, cy);
        context.lineTo(cx + 26, cy - 8);
        context.lineTo(cx + 26, cy + 8);
        context.closePath();
        context.fill();
        break;
      case 'oilcan':
        context.fillStyle = '#8a6f3f';
        context.fillRect(cx - 14, cy - 12, 28, 26);
        context.fillRect(cx + 8, cy - 20, 12, 10);
        break;
      case 'lantern':
        context.fillStyle = state.flags.lanternLit ? '#ffd97a' : '#9aa3b2';
        roundRect(context, cx - 12, cy - 16, 24, 32, 5);
        context.fill();
        break;
      case 'key':
        context.fillStyle = '#f2c94c';
        context.beginPath();
        context.arc(cx - 6, cy, 9, 0, Math.PI * 2);
        context.fill();
        context.fillRect(cx + 2, cy - 3, 18, 6);
        context.fillRect(cx + 14, cy - 3, 4, 10);
        break;
      default:
        break;
    }
  }

  function drawPanel(title, lines, prompt) {
    const width = 640;
    const height = 190 + lines.length * 32;
    const x = (FIELD.width - width) / 2;
    const y = (FIELD.height - height) / 2;
    context.fillStyle = 'rgba(13, 15, 22, 0.62)';
    context.fillRect(0, 0, FIELD.width, FIELD.height);
    context.fillStyle = PALETTE.panel;
    roundRect(context, x, y, width, height, 16);
    context.fill();
    context.strokeStyle = PALETTE.panelEdge;
    context.lineWidth = 2;
    roundRect(context, x, y, width, height, 16);
    context.stroke();
    text(title, FIELD.width / 2, y + 72, 44, PALETTE.text, 'center');
    lines.forEach((line, i) => {
      text(line, FIELD.width / 2, y + 122 + i * 32, 20, PALETTE.muted, 'center');
    });
    text(prompt, FIELD.width / 2, y + height - 36, 20, PALETTE.gold, 'center');
  }

  /** Paint one frame: the room, then the HUD, the dialogue and the inventory strip. */
  function draw(state, screen, best, ui) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.fillStyle = PALETTE.backdrop;
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
    const hover = ui ? ui.hover : null;
    if (state.room === 'cottage') drawCottage(state, hover);
    else if (state.room === 'stair') drawStair(state, hover);
    else drawLamp(state, hover, state.elapsed);
    if (screen !== SCREEN_TITLE) drawPip(state.pip, state.elapsed);
    drawHud(state);
    drawDialogue(state);
    drawInventory(state);
    if (screen === SCREEN_TITLE) {
      drawPanel('The Last Lighthouse', [
        'The lamp is dead. The Gull is out in the storm.',
        'Click things to walk to them and use them.',
        'Light the lamp before the ship reaches the rocks.',
        best > 0 ? `Fastest rescue so far: ${formatTime(best)} to spare.` : '',
      ].filter(Boolean), 'Click or press Space to begin');
    } else if (screen === SCREEN_PAUSED) {
      drawPanel('Paused', ['The storm waits. The Gull does not, quite.', ''], 'Press P to carry on');
    } else if (screen === SCREEN_WIN) {
      drawPanel('The light is lit!', [
        'The beam sweeps out to sea, and the Gull turns for home.',
        `Pip brought her in with ${formatTime(state.timeLeft)} to spare.`,
        'Bram is already pretending he never doubted you.',
      ], 'Click or press Space to play again');
    } else if (screen === SCREEN_LOSE) {
      drawPanel('Too late', [
        'The Gull struck the rocks in the dark.',
        'Bram puts a hand on your shoulder. "Again, Pip. Faster this time."',
      ], 'Click or press Space to try again');
    }
  }

  resize();
  window.addEventListener('resize', resize);
  return { draw, view };
}
