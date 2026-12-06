// Scene data: the two places Mara can stand, and every hotspot in them.
// A hotspot has a screen rectangle, a spot for Mara to walk to, and a verb
// line that follows the story state, so the cursor always says what answers.

import { hasItem } from './state.js';

export const SCENE_PIER = 'pier';
export const SCENE_UNDER = 'under';

const PIER_HOTSPOTS = [
  {
    id: 'lantern',
    name: 'Pier Lantern',
    rect: { x: 965, y: 205, w: 135, h: 215 },
    walkTo: { x: 955, y: 575 },
    sparkle: { x: 1032, y: 300 },
  },
  {
    id: 'bell',
    name: 'Ferry Bell',
    rect: { x: 820, y: 270, w: 115, h: 150 },
    walkTo: { x: 870, y: 580 },
    sparkle: { x: 878, y: 345 },
  },
  {
    id: 'ranu',
    name: 'Pak Ranu',
    rect: { x: 425, y: 415, w: 105, h: 185 },
    walkTo: { x: 545, y: 590 },
    sparkle: { x: 478, y: 440 },
  },
  {
    id: 'awning',
    name: 'Oil Stall Awning',
    rect: { x: 70, y: 215, w: 300, h: 150 },
    walkTo: { x: 300, y: 560 },
    sparkle: { x: 330, y: 305 },
  },
  {
    id: 'boat',
    name: "Ranu's Boat",
    rect: { x: 565, y: 360, w: 210, h: 95 },
    walkTo: { x: 640, y: 545 },
    sparkle: { x: 670, y: 395 },
  },
  {
    id: 'water',
    name: 'The Channel',
    rect: { x: 780, y: 345, w: 180, h: 80 },
    walkTo: { x: 820, y: 540 },
    sparkle: { x: 870, y: 380 },
  },
  {
    id: 'stairs',
    name: 'Stairs Down',
    rect: { x: 1130, y: 430, w: 130, h: 200 },
    walkTo: { x: 1160, y: 590 },
    sparkle: { x: 1195, y: 500 },
  },
];

const UNDER_HOTSPOTS = [
  {
    id: 'crabpot',
    name: 'Crab Pot',
    rect: { x: 235, y: 480, w: 150, h: 130 },
    walkTo: { x: 400, y: 600 },
    sparkle: { x: 310, y: 530 },
  },
  {
    id: 'hook',
    name: 'Boat Hook',
    rect: { x: 490, y: 420, w: 60, h: 200 },
    walkTo: { x: 560, y: 605 },
    sparkle: { x: 518, y: 470 },
  },
  {
    id: 'baitbox',
    name: 'Bait Box',
    rect: { x: 650, y: 490, w: 165, h: 125 },
    walkTo: { x: 720, y: 610 },
    sparkle: { x: 732, y: 540 },
  },
  {
    id: 'clapper',
    name: 'Shallows',
    rect: { x: 915, y: 560, w: 150, h: 80 },
    walkTo: { x: 920, y: 615 },
    sparkle: { x: 990, y: 600 },
  },
  {
    id: 'underwater',
    name: 'Tide Pool',
    rect: { x: 1075, y: 500, w: 160, h: 120 },
    walkTo: { x: 1080, y: 620 },
    sparkle: { x: 1155, y: 555 },
  },
  {
    id: 'stairsup',
    name: 'Stairs Up',
    rect: { x: 60, y: 400, w: 120, h: 220 },
    walkTo: { x: 190, y: 600 },
    sparkle: { x: 120, y: 480 },
  },
];

export function hotspotsFor(scene) {
  return scene === SCENE_UNDER ? UNDER_HOTSPOTS : PIER_HOTSPOTS;
}

export function hotspotById(scene, id) {
  return hotspotsFor(scene).find((h) => h.id === id) || null;
}

export function hotspotAt(scene, x, y) {
  // Where rectangles overlap (the bell hangs over the channel), the hotspot
  // whose centre is nearest the click wins, so aiming at the bell rings it.
  let best = null;
  let bestDist = Infinity;
  for (const h of hotspotsFor(scene)) {
    const r = h.rect;
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
      const d = Math.hypot(r.x + r.w / 2 - x, r.y + r.h / 2 - y);
      if (d < bestDist) {
        bestDist = d;
        best = h;
      }
    }
  }
  return best;
}

// The cursor line for a hotspot, given what Mara holds and what has happened.
export function verbFor(hotspot, state) {
  const f = state.flags;
  const held = state.selectedItem;
  if (held) return `Use ${itemShortName(held)} on ${hotspot.name}`;
  switch (hotspot.id) {
    case 'lantern':
      return f.lanternLit ? 'Look at Lantern' : 'Look at Lantern';
    case 'bell':
      return f.bellFitted ? 'Ring the Bell' : 'Look at Bell';
    case 'ranu':
      return 'Talk to Pak Ranu';
    case 'awning':
      return f.sailclothTaken ? 'Look at Oil Stall' : 'Take Sailcloth';
    case 'boat':
      return "Look at Ranu's Boat";
    case 'water':
      return 'Look at the Channel';
    case 'stairs':
      return 'Go under the pier';
    case 'crabpot':
      return f.keyTaken ? 'Look at Crab Pot' : 'Reach into Crab Pot';
    case 'hook':
      return f.hookTaken ? 'Look at Piling' : 'Take Boat Hook';
    case 'baitbox':
      return f.baitOpen ? 'Look in Bait Box' : 'Open Bait Box';
    case 'clapper':
      return f.clapperTaken ? 'Look at Shallows' : 'Take Brass Clapper';
    case 'underwater':
      return 'Look at Tide Pool';
    case 'stairsup':
      return 'Climb to the pier';
    default:
      return `Look at ${hotspot.name}`;
  }
}

function itemShortName(id) {
  const names = {
    hook: 'Boat Hook',
    sailcloth: 'Sailcloth',
    key: 'Brass Key',
    flask: 'Oil Flask',
    clapper: 'Clapper',
    matches: 'Matches',
  };
  return names[id] || id;
}

// Hotspots that still have something to give: they carry a soft sparkle.
export function hotspotSparkles(hotspot, state) {
  const f = state.flags;
  switch (hotspot.id) {
    case 'lantern':
      return !f.lanternLit;
    case 'bell':
      return f.lanternLit && !f.bellFitted;
    case 'ranu':
      return !f.matchesGiven;
    case 'awning':
      return !f.sailclothTaken;
    case 'crabpot':
      return !f.keyTaken;
    case 'hook':
      return !f.hookTaken;
    case 'baitbox':
      return !f.flaskTaken;
    case 'clapper':
      return !f.clapperTaken;
    default:
      return false;
  }
}

export { hasItem };
