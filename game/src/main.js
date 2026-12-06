// Mara and the Sunken Bell: the game loop and wiring.
// Clicks become walks, walks become actions, actions move the story flags,
// and the tide keeps rising through all of it.

import { CRAB_TIDE_COST, MARA_SPEED, TIDE_SECONDS, WALK, WRONG_TIDE_COST, makeSkyDecor } from './config.js';
import { SCREEN_LOSE, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createState, giveItem, hasItem, objectiveLine } from './state.js';
import { hotspotAt, hotspotById } from './scenes.js';
import { ITEM_ORDER, useItemOn } from './inventory.js';
import { startRanuTalk } from './dialogue.js';
import { ensureAudio, playSound } from './audio.js';
import { drawHud, drawScene } from './render.js';
import { STRIP_Y, choiceRects, drawCursorLabel, drawDialogue, drawInventoryStrip, drawLoseScreen, drawNarration, drawTitleScreen, drawWinScreen, slotAt } from './ui.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 1) || 1;
const decor = makeSkyDecor(seed);

let state = createState();
let animTime = 0;
let shotFrames = 0;
let lastStepBeat = 0;
const keysDown = new Set();
let lastStatusText = '';

const fx = {
  say(node) {
    state.dialogue = node;
  },
  close() {
    state.dialogue = null;
  },
  narrate(text) {
    state.narration = { text, until: state.time + 6 };
  },
  sound(name) {
    playSound(name);
  },
};

function narrate(text) {
  fx.narrate(text);
}

// The H key: a nudge that follows the story chain, never the whole answer.
function hintLine() {
  const f = state.flags;
  if (!f.lanternChecked) return 'Hint: click the big lantern on the right. A lantern tells you what it needs.';
  if (!f.sailclothTaken && !f.wickFitted) return 'Hint: something dry and cloth-like hangs on the oil stall awning.';
  if (!f.wickFitted) return 'Hint: hold the sailcloth, then click the lantern.';
  if (!f.hookTaken && !f.keyTaken) return 'Hint: under the pier, a boat hook leans on a piling. Crabs respect a long reach.';
  if (!f.keyTaken) return 'Hint: hold the boat hook, then click the crab pot under the pier.';
  if (!f.flaskTaken) return 'Hint: the brass key opens the bait box under the pier.';
  if (!f.oilFilled) return 'Hint: hold the oil flask, then click the lantern.';
  if (!f.clapperTaken) return 'Hint: something brass glints in the shallows under the pier.';
  if (!f.matchesGiven) return 'Hint: Pak Ranu lost that clapper. Give it back and he may trade you dry matches.';
  if (!f.lanternLit) return 'Hint: hold the matches, then click the lantern.';
  if (!f.bellFitted) return 'Hint: hold the clapper, then click the bell.';
  return 'Hint: click the bell. Ring her home.';
}

function startGame() {
  const shotMode = state.shotMode;
  state = createState();
  state.shotMode = shotMode;
  state.screen = SCREEN_PLAY;
  narrate('The pier lantern is dead and the tide is already turning. Check the lantern first.');
  playSound('click');
}

function clampWalk(x, y) {
  const area = WALK[state.scene];
  return {
    x: Math.max(area.minX, Math.min(area.maxX, x)),
    y: Math.max(area.minY, Math.min(area.maxY, y)),
  };
}

function walkTo(x, y, pending) {
  const target = clampWalk(x, y);
  const m = state.mara;
  m.targetX = target.x;
  m.targetY = target.y;
  m.pending = pending || null;
  const dist = Math.hypot(target.x - m.x, target.y - m.y);
  if (dist < 8) {
    m.walking = false;
    if (m.pending) {
      const action = m.pending;
      m.pending = null;
      runHotspotAction(action.hotspotId);
    }
    return;
  }
  m.walking = true;
  m.facing = target.x >= m.x ? 1 : -1;
}

function addTideCost(seconds) {
  if (state.shotMode) return;
  state.tide = Math.min(1, state.tide + seconds / TIDE_SECONDS);
}

function examineLantern() {
  const f = state.flags;
  f.lanternChecked = true;
  playSound('click');
  if (f.lanternLit) narrate('The lantern burns tall and steady, throwing a gold road across the channel.');
  else if (f.wickFitted && f.oilFilled) narrate('Dry wick seated, tank full. The lantern only wants a flame now.');
  else if (f.wickFitted) narrate('The new sailcloth wick is dry and snug. The tank gauge still reads empty.');
  else if (f.oilFilled) narrate('Oil in the tank, but the old wick is a burnt, sodden stub. It needs dry cloth.');
  else narrate('The wick is burnt down to a wet stub and the tank gauge reads empty. It needs a dry wick and oil.');
}

function ringBell() {
  const f = state.flags;
  if (!f.bellFitted) {
    playSound('thud');
    narrate('You haul the rope. A dull thud rolls off the water: the bell has no clapper.');
    return;
  }
  state.bellRingAt = animTime;
  playSound('bell');
  if (f.lanternLit) {
    state.screen = SCREEN_WIN;
    state.winTime = state.time;
    // The story is over: no conversation or narration rides onto the end screen.
    state.dialogue = null;
    state.narration = null;
    setTimeout(() => playSound('win'), 350);
  } else {
    narrate('The bell sings out over the water, but there is no light to steer by. The ferry needs both.');
  }
}

function runHotspotAction(hotspotId) {
  const f = state.flags;
  if (state.selectedItem) {
    const result = useItemOn(state, state.selectedItem, hotspotId);
    if (result) {
      playSound(result.sound || 'click');
      narrate(result.text);
      if (result.wrong) addTideCost(WRONG_TIDE_COST);
      // A use that landed puts the object away, so the next click is a fresh verb.
      if (result.sound === 'unlock' || result.sound === 'pickup' || result.sound === 'light') {
        state.selectedItem = null;
      }
    } else {
      playSound('click');
      narrate('Nothing to do with that here.');
    }
    return;
  }
  switch (hotspotId) {
    case 'lantern':
      examineLantern();
      break;
    case 'bell':
      ringBell();
      break;
    case 'ranu':
      startRanuTalk(state, fx);
      break;
    case 'awning':
      if (!f.sailclothTaken) {
        f.sailclothTaken = true;
        giveItem(state, 'sailcloth');
        playSound('pickup');
        narrate('You tear a dry scrap of sailcloth from the awning corner. Canvas, oily and stiff. A wick, if ever there was one.');
      } else {
        playSound('click');
        narrate('The oil stall is shut for the night. Jars, rope, and the smell of lamp oil.');
      }
      break;
    case 'boat':
      playSound('click');
      narrate("Pak Ranu's boat rides low with nets. He mends them by lantern light, when there is lantern light.");
      break;
    case 'water':
      playSound('click');
      narrate('The channel runs dark between the two buoys. The dawn ferry threads that gap, guided by this pier.');
      break;
    case 'stairs':
      state.scene = 'under';
      state.mara.x = 200;
      state.mara.y = 600;
      state.mara.targetX = 200;
      state.mara.targetY = 600;
      playSound('step');
      narrate('Under the pier, the air smells of salt, tar and crab.');
      break;
    case 'stairsup':
      state.scene = 'pier';
      state.mara.x = 1140;
      state.mara.y = 590;
      state.mara.targetX = 1140;
      state.mara.targetY = 590;
      playSound('step');
      narrate('Back on the pier, the dusk is deepening.');
      break;
    case 'crabpot':
      if (f.keyTaken) {
        playSound('click');
        narrate('The pot holds one very offended crab, waving at the tide.');
      } else if (hasItem(state, 'hook')) {
        playSound('click');
        narrate('The crab guards something brass. Your boat hook could reach it safely: hold the hook, then click the pot.');
      } else {
        f.crabSnapped = true;
        addTideCost(CRAB_TIDE_COST);
        playSound('crab');
        narrate('Snap! The crab nearly takes your fingertip. Something brass glints behind it. You need a longer reach.');
      }
      break;
    case 'hook':
      if (!f.hookTaken) {
        f.hookTaken = true;
        giveItem(state, 'hook');
        playSound('pickup');
        narrate('You take the boat hook from the piling. Long, brass-tipped, made for reaching things that bite.');
      } else {
        playSound('click');
        narrate('The piling wears a green beard of weed at the waterline.');
      }
      break;
    case 'baitbox':
      playSound('click');
      if (f.baitOpen) narrate('The bait box stands open: rags, hooks, and the ghost of a fish smell.');
      else narrate('Locked with a small brass lock, green at the edges. The key must be kept somewhere close. Somewhere guarded.');
      break;
    case 'clapper':
      if (!f.clapperTaken) {
        f.clapperTaken = true;
        giveItem(state, 'clapper');
        playSound('pickup');
        narrate('Half-buried in the shallows: a brass bell clapper, cold and heavy. This is the bell\'s lost voice.');
      } else {
        playSound('click');
        narrate('The shallows glitter with shells and bottle glass.');
      }
      break;
    case 'underwater':
      playSound('click');
      narrate('A tide pool holds a starfish and a whole small sky of reflected dusk.');
      break;
    default:
      playSound('click');
      narrate('Nothing answers there.');
  }
}

function nearestHotspot() {
  const m = state.mara;
  let best = null;
  let bestDist = 170;
  for (const h of [hotspotById(state.scene, state.hoverHotspot)].filter(Boolean)) {
    best = h;
    bestDist = 0;
  }
  if (best) return best;
  const list = state.scene === 'under'
    ? ['crabpot', 'hook', 'baitbox', 'clapper', 'underwater', 'stairsup']
    : ['lantern', 'bell', 'ranu', 'awning', 'boat', 'water', 'stairs'];
  for (const id of list) {
    const h = hotspotById(state.scene, id);
    const d = Math.hypot(h.walkTo.x - m.x, h.walkTo.y - m.y);
    if (d < bestDist) {
      bestDist = d;
      best = h;
    }
  }
  return best;
}

function onClick(x, y) {
  ensureAudio();
  state.mouse = { x, y };
  if (state.screen === SCREEN_TITLE) {
    startGame();
    return;
  }
  if (state.screen === SCREEN_WIN || state.screen === SCREEN_LOSE) {
    startGame();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;

  if (state.dialogue) {
    for (const r of choiceRects(state)) {
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) {
        playSound('click');
        r.choice.run();
        return;
      }
    }
    return;
  }

  if (y >= STRIP_Y) {
    const id = slotAt(x, y);
    if (id && hasItem(state, id)) {
      state.selectedItem = state.selectedItem === id ? null : id;
      playSound('click');
    }
    return;
  }

  const hotspot = hotspotAt(state.scene, x, y);
  if (hotspot) {
    walkTo(hotspot.walkTo.x, hotspot.walkTo.y, { hotspotId: hotspot.id });
  } else {
    walkTo(x, y, null);
  }
}

function onMove(x, y) {
  state.mouse = { x, y };
  if (state.screen === SCREEN_PLAY && y < STRIP_Y) {
    const hotspot = hotspotAt(state.scene, x, y);
    state.hoverHotspot = hotspot ? hotspot.id : null;
  } else {
    state.hoverHotspot = null;
  }
}

function onKey(key, down) {
  if (down) keysDown.add(key);
  else keysDown.delete(key);
  if (!down) return;
  ensureAudio();

  if (key === 'enter') {
    if (state.screen !== SCREEN_PLAY) startGame();
    return;
  }
  if (key === 'r') {
    if (state.screen !== SCREEN_TITLE) startGame();
    return;
  }
  if (state.screen !== SCREEN_PLAY) return;

  if (key === 'escape') {
    if (state.dialogue) state.dialogue = null;
    else state.selectedItem = null;
    return;
  }

  const num = Number(key);
  if (Number.isInteger(num) && num >= 1 && num <= 6) {
    if (state.dialogue) {
      const choice = state.dialogue.choices[num - 1];
      if (choice) {
        playSound('click');
        choice.run();
      }
    } else {
      const id = ITEM_ORDER[num - 1];
      if (id && hasItem(state, id)) {
        state.selectedItem = state.selectedItem === id ? null : id;
        playSound('click');
      }
    }
    return;
  }

  if (key === 'e' && !state.dialogue) {
    const hotspot = nearestHotspot();
    if (hotspot) walkTo(hotspot.walkTo.x, hotspot.walkTo.y, { hotspotId: hotspot.id });
  }

  if (key === 'h' && !state.dialogue) {
    playSound('click');
    narrate(hintLine());
  }
}

function update(dt) {
  animTime += dt;
  if (state.screen !== SCREEN_PLAY) return;
  if (!state.shotMode) {
    state.time += dt;
    // Reading a conversation is never punished: the tide holds while a
    // dialogue is open. Wrong actions still cost tide through addTideCost,
    // and a tide already full still ends the night.
    if (!state.dialogue) {
      state.tide = Math.min(1, state.tide + dt / TIDE_SECONDS);
    }
    if (state.tide >= 1) {
      state.screen = SCREEN_LOSE;
      state.dialogue = null;
      state.narration = null;
      playSound('lose');
      return;
    }
  }
  if (state.narration && state.time > state.narration.until) state.narration = null;

  const m = state.mara;
  // Keyboard walking overrides a click target
  let vx = 0;
  let vy = 0;
  if (!state.dialogue) {
    if (keysDown.has('a') || keysDown.has('arrowleft')) vx -= 1;
    if (keysDown.has('d') || keysDown.has('arrowright')) vx += 1;
    if (keysDown.has('w') || keysDown.has('arrowup')) vy -= 1;
    if (keysDown.has('s') || keysDown.has('arrowdown')) vy += 1;
  }
  if (vx !== 0 || vy !== 0) {
    const len = Math.hypot(vx, vy);
    const next = clampWalk(m.x + (vx / len) * MARA_SPEED * dt, m.y + (vy / len) * MARA_SPEED * 0.55 * dt);
    m.x = next.x;
    m.y = next.y;
    m.targetX = m.x;
    m.targetY = m.y;
    m.walking = true;
    m.pending = null;
    if (vx !== 0) m.facing = vx > 0 ? 1 : -1;
    m.walkPhase += dt * 11;
    playFootstep(m);
    return;
  }

  if (m.walking) {
    const dx = m.targetX - m.x;
    const dy = m.targetY - m.y;
    const dist = Math.hypot(dx, dy);
    const step = MARA_SPEED * dt;
    if (dist <= step || dist < 4) {
      m.x = m.targetX;
      m.y = m.targetY;
      m.walking = false;
      if (m.pending) {
        const action = m.pending;
        m.pending = null;
        runHotspotAction(action.hotspotId);
      }
    } else {
      m.x += (dx / dist) * step;
      m.y += (dy / dist) * step * 0.8;
      m.walkPhase += dt * 11;
      playFootstep(m);
    }
  }
}

// One soft plank creak per stride, timed to the walk bob.
function playFootstep(m) {
  const beat = Math.floor(m.walkPhase / Math.PI);
  if (beat !== lastStepBeat) {
    lastStepBeat = beat;
    playSound('step');
  }
}

function updateStatus() {
  let text = '';
  if (state.dialogue) text = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  else if (state.narration) text = state.narration.text;
  else if (state.screen === SCREEN_PLAY) text = objectiveLine(state);
  if (text !== lastStatusText) {
    lastStatusText = text;
    statusEl.textContent = text;
  }
}

function render() {
  drawScene(ctx, state, decor, animTime);
  if (state.screen !== SCREEN_TITLE) {
    drawHud(ctx, state, objectiveLine(state));
    drawInventoryStrip(ctx, state);
    // Narration, dialogue and the cursor label belong to play only: an end
    // screen never carries a leftover conversation box under its panel.
    if (state.screen === SCREEN_PLAY) {
      drawNarration(ctx, state);
      drawDialogue(ctx, state);
      drawCursorLabel(ctx, state);
    }
  }
  if (state.screen === SCREEN_TITLE) drawTitleScreen(ctx, animTime);
  if (state.screen === SCREEN_WIN) drawWinScreen(ctx, state, animTime);
  if (state.screen === SCREEN_LOSE) drawLoseScreen(ctx, state, animTime);
  canvas.style.cursor = state.hoverHotspot || state.screen !== SCREEN_PLAY ? 'pointer' : 'default';
  updateStatus();
}

let lastTimestamp = 0;
function frame(timestamp) {
  const dt = Math.min(0.05, lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016);
  lastTimestamp = timestamp;
  update(dt);
  render();
  if (state.shotMode) {
    shotFrames += 1;
    if (shotFrames >= 45) window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

attachInput(canvas, { onClick, onMove, onKey });

const shotName = params.get('shot');
if (shotName) stageShot(state, shotName);

// A small handle for automated play-testing in a headless browser.
window.__game = {
  get state() {
    return state;
  },
  click: onClick,
  move: onMove,
  key: (k) => onKey(k, true),
  start: startGame,
};

requestAnimationFrame(frame);
