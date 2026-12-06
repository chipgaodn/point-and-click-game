// Every tuning number, colour and room layout in one place. The playfield is a fixed
// 1280x720 logical area; the renderer scales it to the window, so no rule below depends
// on the screen size. The scene occupies the top of the field; the dialogue bar and the
// inventory strip sit at the bottom, as a point and click game should.
export const FIELD = { width: 1280, height: 720, floorY: 556, groundY: 556 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds on the clock before the Gull reaches the rocks. */
export const TIME_LIMIT = 300;

export const PIP = {
  width: 34,
  height: 86,
  speed: 300,
  startX: 640,
};

export const PALETTE = {
  backdrop: '#0d0f16',
  cottageWall: '#4a3a2c',
  cottageFloor: '#3a2c1e',
  stairWall: '#2e3440',
  stairFloor: '#232833',
  lampWall: '#1c2733',
  lampFloor: '#2a2118',
  fire: '#ff9a3c',
  fireGlow: '#ffb347',
  lampGlow: '#ffd97a',
  rain: '#7fa8c9',
  sea: '#16324a',
  sky: '#0e1a2b',
  panel: '#171a23',
  panelEdge: '#3a4152',
  text: '#f2ead8',
  muted: '#b8ab90',
  gold: '#f2c94c',
  accent: '#7fd4c1',
  danger: '#e5534b',
  inventory: '#1e2230',
  inventoryEdge: '#39415a',
  selected: '#f2c94c',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** Where the best (fastest win) time is kept between visits (this browser only). */
export const BEST_KEY = 'last-lighthouse.best-seconds-left';

/**
 * The three rooms. Each hotspot is a rectangle in logical coordinates with a label the
 * cursor shows, and a kind that tells the world what it can do. Hotspots marked
 * `needs` only appear (or only answer) once a flag is set.
 */
export const ROOMS = {
  cottage: {
    name: "Keeper's Cottage",
    exits: { right: 'stair' },
    hotspots: [
      { id: 'bram', x: 120, y: 300, w: 150, h: 256, label: 'Talk to Bram', kind: 'talk' },
      { id: 'fire', x: 300, y: 380, w: 130, h: 176, label: 'Warm fire', kind: 'look' },
      { id: 'mantel', x: 470, y: 250, w: 150, h: 90, label: 'Take the matches', kind: 'take-matches' },
      { id: 'bucket', x: 700, y: 430, w: 120, h: 126, label: 'Take a fish', kind: 'take-fish' },
      { id: 'cat', x: 900, y: 430, w: 130, h: 126, label: 'Mischief the cat', kind: 'cat' },
      { id: 'oilcan', x: 900, y: 470, w: 130, h: 86, label: 'Take the oil can', kind: 'take-oil' },
      { id: 'door-stair', x: 1120, y: 240, w: 110, h: 316, label: 'Up the stairs', kind: 'exit', to: 'stair' },
    ],
  },
  stair: {
    name: 'Spiral Stair',
    exits: { left: 'cottage', right: 'lamp' },
    hotspots: [
      { id: 'lantern-hook', x: 150, y: 220, w: 120, h: 130, label: 'Take the storm lantern', kind: 'take-lantern' },
      { id: 'dark-steps', x: 480, y: 300, w: 320, h: 256, label: 'The dark steps', kind: 'dark' },
      { id: 'key', x: 700, y: 500, w: 90, h: 56, label: 'Take the brass key', kind: 'take-key', needs: 'lanternLit' },
      { id: 'door-lamp', x: 1080, y: 200, w: 130, h: 356, label: 'Lamp room door', kind: 'exit', to: 'lamp', locked: true },
      { id: 'door-down', x: 60, y: 240, w: 100, h: 316, label: 'Down to the cottage', kind: 'exit', to: 'cottage' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    exits: { left: 'stair' },
    hotspots: [
      { id: 'lamp', x: 480, y: 180, w: 320, h: 376, label: 'The great lamp', kind: 'lamp' },
      { id: 'crank', x: 860, y: 380, w: 130, h: 176, label: 'Turn the lens crank', kind: 'crank' },
      { id: 'window', x: 100, y: 150, w: 260, h: 220, label: 'Look out to sea', kind: 'look-sea' },
      { id: 'door-down', x: 1120, y: 240, w: 110, h: 316, label: 'Down the stairs', kind: 'exit', to: 'stair' },
    ],
  },
};

/** The inventory items: id, display name and the short line said when first taken. */
export const ITEMS = {
  matches: { name: 'Matches', line: 'Pip pockets the matches. Dry, thank goodness.' },
  fish: { name: 'Smoked fish', line: 'Pip takes a smoked fish from the bucket.' },
  oilcan: { name: 'Oil can', line: 'Pip takes the oil can. It sloshes, full.' },
  lantern: { name: 'Storm lantern', line: 'Pip lifts the storm lantern off its hook.' },
  key: { name: 'Brass key', line: 'Pip takes the brass key. It is warm from the lantern light.' },
};

/** Bram's lines: he remembers what Pip has already done. */
export const BRAM_LINES = {
  first: '"The lamp is dead, Pip. The Gull is out there in this storm. Oil is under the cat, and the cat only moves for fish."',
  afterFish: '"Ha! You moved the old thief. The lamp drinks oil, mind — and the stairs are black as pitch without a lantern."',
  afterOil: '"Oil in hand, good. Light the lantern first, or you will break your neck on those steps. The lamp room key is up there."',
  afterLamp: '"The light! I can see it from here, lad. Turn the lens and bring her home."',
  default: '"Go on, Pip. The sea does not wait for old men."',
};
