// Mouse and keyboard input. The mouse is the game's main verb: hover a hotspot and the
// cursor changes and names it; click to walk there and use it. Clicking an inventory item
// selects it; clicking a hotspot (or another item) with one selected uses it there.
// One-shot presses (start, pause, deselect) are queued as bit flags and taken once by the
// loop, so a press between two frames is never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_DESELECT = 4;

const CONFIRM = new Set(['Space', 'Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

/** Convert a pointer event on the canvas to logical field coordinates. */
export function toField(event, canvas, view) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const px = (event.clientX - rect.left) * scaleX;
  const py = (event.clientY - rect.top) * scaleY;
  return { x: (px - view.x) / view.scale, y: (py - view.y) / view.scale };
}

export function createInput(canvas, view) {
  let actions = 0;
  const mouse = { x: -1, y: -1, inside: false };

  window.addEventListener('keydown', (event) => {
    if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('blur', () => { mouse.inside = false; });

  canvas.addEventListener('pointermove', (event) => {
    const p = toField(event, canvas, view);
    mouse.x = p.x;
    mouse.y = p.y;
    mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => { mouse.inside = false; });

  return {
    mouse,
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    /** Queue a confirm from a click (used by the main loop's click handler). */
    queueConfirm() { actions |= ACTION_CONFIRM; },
    queueDeselect() { actions |= ACTION_DESELECT; },
  };
}
