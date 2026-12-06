// Game state: where Mara is, what she carries, and what the story remembers.
// Every flag the puzzles and Pak Ranu's memory depend on lives here.

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';
export const SCREEN_LOSE = 'lose';

export function createState() {
  return {
    screen: SCREEN_TITLE,
    scene: 'pier',
    time: 0, // seconds of play, for the win screen clock
    tide: 0, // 0..1, full means the ferry misses the channel
    mara: {
      x: 640,
      y: 590,
      targetX: 640,
      targetY: 590,
      walking: false,
      facing: 1, // 1 right, -1 left
      walkPhase: 0,
      pending: null, // action to run on arrival: { kind, hotspotId }
    },
    inventory: [], // item ids, in pickup order
    selectedItem: null,
    hoverHotspot: null,
    mouse: { x: 640, y: 360 },
    dialogue: null, // { speaker, text, choices: [{ label, run }] }
    narration: null, // { text, until } one-line feedback above the inventory
    flags: {
      lanternChecked: false,
      wickFitted: false,
      oilFilled: false,
      lanternLit: false,
      bellFitted: false,
      sailclothTaken: false,
      hookTaken: false,
      keyTaken: false,
      baitOpen: false,
      flaskTaken: false,
      clapperTaken: false,
      clapperReturned: false,
      matchesGiven: false,
      ranuMet: false,
      liedToRanu: false,
      lieConfessed: false,
      crabSnapped: false,
    },
    winTime: 0,
    bellRingAt: -10, // time of last bell ring, for the swing animation
    shotMode: false,
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function giveItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function takeItem(state, id) {
  state.inventory = state.inventory.filter((held) => held !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

// The one-line objective at the top of the screen, following the story chain.
export function objectiveLine(state) {
  const f = state.flags;
  if (state.screen === SCREEN_WIN) return 'The ferry found the light.';
  if (!f.lanternChecked) return 'Objective: check the pier lantern before the tide turns';
  if (!f.wickFitted && !f.oilFilled) return 'Objective: the lantern needs a dry wick and oil';
  if (!f.wickFitted) return 'Objective: find something dry for a wick';
  if (!f.oilFilled) return 'Objective: find oil for the lantern tank';
  if (!f.lanternLit) return 'Objective: light the lantern';
  if (!f.bellFitted) return 'Objective: the bell needs its brass clapper';
  return 'Objective: ring the bell for the dawn ferry';
}
