// Shared numbers and colours for Mara and the Sunken Bell.
// One logical stage, 1280x720, scaled by CSS to fit the window.

export const VIEW = { width: 1280, height: 720 };

// The tide fills the meter in this many seconds of play.
export const TIDE_SECONDS = 360;
// A wrong guess costs this much tide, in seconds.
export const WRONG_TIDE_COST = 6;
export const CRAB_TIDE_COST = 4;

export const MARA_SPEED = 300; // pixels per second
export const WALK = {
  pier: { minX: 70, maxX: 1210, minY: 505, maxY: 632 },
  under: { minX: 70, maxX: 1210, minY: 520, maxY: 640 },
};

export const COLOURS = {
  ink: '#1c1430',
  parchment: '#f6ead2',
  parchmentDim: '#d9c9a3',
  gold: '#e8b64c',
  brass: '#c98f2e',
  lanternGlow: '#ffb85c',
  scarfRed: '#c63b3b',
  coatTeal: '#35857d',
  tideBlue: '#3f8fb5',
  tideDanger: '#d95f4b',
  panel: 'rgba(24, 16, 40, 0.88)',
  panelEdge: '#8a6d3b',
};

export const FONTS = {
  title: '64px Georgia, "Times New Roman", serif',
  heading: '28px Georgia, "Times New Roman", serif',
  dialogue: '23px Verdana, Geneva, sans-serif',
  choice: '21px Verdana, Geneva, sans-serif',
  label: 'bold 20px Verdana, Geneva, sans-serif',
  hud: 'bold 19px Verdana, Geneva, sans-serif',
  small: '16px Verdana, Geneva, sans-serif',
  itemName: 'bold 15px Verdana, Geneva, sans-serif',
};

// Deterministic pseudo-random numbers, so screenshot scenes always match.
export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return function next() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Star field and fireflies, fixed once from the seed.
export function makeSkyDecor(seed) {
  const rand = seededRandom(seed * 7919 + 13);
  const stars = [];
  for (let i = 0; i < 90; i += 1) {
    stars.push({ x: rand() * VIEW.width, y: 60 + rand() * 240, r: 0.8 + rand() * 1.6, tw: rand() * 6.28 });
  }
  const fireflies = [];
  for (let i = 0; i < 22; i += 1) {
    fireflies.push({ x: 80 + rand() * 1120, y: 300 + rand() * 240, ph: rand() * 6.28, sp: 0.4 + rand() * 0.8 });
  }
  return { stars, fireflies };
}
