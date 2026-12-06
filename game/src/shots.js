// Screenshot scenes behind ?shot=cover|title|puzzle|win. Each one stages a
// real mid-story state (the same flags and inventory a player would hold at
// that point), so the frame is what the game genuinely looks like there.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, giveItem } from './state.js';

function stageCover(state) {
  const f = state.flags;
  state.screen = SCREEN_PLAY;
  state.scene = 'pier';
  state.tide = 0.34;
  state.mara.x = 665;
  state.mara.y = 562;
  state.mara.targetX = 665;
  state.mara.targetY = 562;
  state.mara.facing = -1;
  f.lanternChecked = true;
  f.sailclothTaken = true;
  f.hookTaken = true;
  f.keyTaken = true;
  f.baitOpen = true;
  f.flaskTaken = true;
  f.ranuMet = true;
  giveItem(state, 'sailcloth');
  giveItem(state, 'flask');
  state.selectedItem = null;
  // Hover the bell, not Pak Ranu: the cover then shows the bell outlined with
  // its "Look at Bell" label above the open dialogue, while the lantern and
  // Pak Ranu carry their sparkles and faint outlines beside it.
  state.hoverHotspot = 'bell';
  state.mouse = { x: 878, y: 310 };
  const noop = () => {};
  state.dialogue = {
    speaker: 'Pak Ranu',
    text: '"The dawn ferry reads this light like a letter, Mara. Wick, oil, flame, then the bell. In that order, and mind the tide."',
    choices: [
      { label: 'What does the lantern need?', run: noop },
      { label: 'Where did you lose the clapper?', run: noop },
      { label: 'I should get back to the lantern.', run: noop },
    ],
  };
}

function stagePuzzle(state) {
  const f = state.flags;
  state.screen = SCREEN_PLAY;
  state.scene = 'under';
  state.tide = 0.22;
  state.mara.x = 430;
  state.mara.y = 605;
  state.mara.targetX = 430;
  state.mara.targetY = 605;
  state.mara.facing = -1;
  f.lanternChecked = true;
  f.hookTaken = true;
  f.ranuMet = true;
  giveItem(state, 'hook');
  state.selectedItem = 'hook';
  state.hoverHotspot = 'crabpot';
  state.mouse = { x: 350, y: 520 };
  state.narration = {
    text: 'Something brass glints inside the crab pot. The crab is watching your fingers.',
    until: Number.POSITIVE_INFINITY,
  };
}

function stageWin(state) {
  const f = state.flags;
  state.screen = SCREEN_WIN;
  state.scene = 'pier';
  state.tide = 0.58;
  state.winTime = 212;
  state.mara.x = 905;
  state.mara.y = 585;
  state.mara.targetX = 905;
  state.mara.targetY = 585;
  state.mara.facing = 1;
  f.lanternChecked = true;
  f.wickFitted = true;
  f.oilFilled = true;
  f.lanternLit = true;
  f.bellFitted = true;
  f.sailclothTaken = true;
  f.hookTaken = true;
  f.keyTaken = true;
  f.baitOpen = true;
  f.flaskTaken = true;
  f.clapperTaken = true;
  f.clapperReturned = true;
  f.matchesGiven = true;
  f.ranuMet = true;
  giveItem(state, 'hook');
  giveItem(state, 'matches');
  state.bellRingAt = -0.4;
}

export function stageShot(state, name) {
  state.shotMode = true;
  if (name === 'title') {
    state.screen = SCREEN_TITLE;
    state.scene = 'pier';
    return;
  }
  if (name === 'puzzle') {
    stagePuzzle(state);
    return;
  }
  if (name === 'win') {
    stageWin(state);
    return;
  }
  stageCover(state);
}
