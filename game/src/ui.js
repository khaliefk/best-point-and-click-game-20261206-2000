// Interface over the painted scene: dialogue box, narration line, the
// inventory strip with hand-drawn item icons, the cursor verb label, and
// the title, win and lose screens.

import { COLOURS, FONTS, VIEW } from './config.js';
import { ITEMS, ITEM_ORDER } from './inventory.js';
import { drawFerry } from './render.js';
import { hotspotById, verbFor } from './scenes.js';

export const STRIP_Y = 648;
const SLOT_W = 84;
const SLOT_H = 52;
const SLOT_GAP = 8;
const SLOTS_X = (VIEW.width - (ITEM_ORDER.length * SLOT_W + (ITEM_ORDER.length - 1) * SLOT_GAP)) / 2;

export function slotRect(index) {
  return { x: SLOTS_X + index * (SLOT_W + SLOT_GAP), y: STRIP_Y + 9, w: SLOT_W, h: SLOT_H };
}

export function slotAt(x, y) {
  for (let i = 0; i < ITEM_ORDER.length; i += 1) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return ITEM_ORDER[i];
  }
  return null;
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = COLOURS.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function drawItemIcon(ctx, id, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (id === 'hook') {
    ctx.strokeStyle = '#a8845a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 16);
    ctx.lineTo(8, -14);
    ctx.stroke();
    ctx.strokeStyle = COLOURS.gold;
    ctx.beginPath();
    ctx.arc(12, -15, 7, Math.PI * 0.7, Math.PI * 2);
    ctx.stroke();
  } else if (id === 'sailcloth') {
    ctx.fillStyle = '#efe3c2';
    ctx.beginPath();
    ctx.moveTo(-16, -14);
    ctx.lineTo(16, -10);
    ctx.lineTo(12, 14);
    ctx.lineTo(-12, 16);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#c9b586';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-16, -14);
    ctx.lineTo(12, 14);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = COLOURS.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(-8, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(18, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 8);
    ctx.moveTo(18, 0);
    ctx.lineTo(18, 10);
    ctx.stroke();
  } else if (id === 'flask') {
    ctx.fillStyle = '#c98f2e';
    ctx.beginPath();
    ctx.ellipse(0, 6, 13, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-4, -14, 8, 10);
    ctx.fillStyle = '#5a3d22';
    ctx.fillRect(-5, -17, 10, 4);
    ctx.fillStyle = 'rgba(255,243,200,0.7)';
    ctx.beginPath();
    ctx.ellipse(-4, 2, 4, 6, 0.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'clapper') {
    ctx.fillStyle = COLOURS.gold;
    ctx.beginPath();
    ctx.arc(0, 8, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-3, -16, 6, 16);
    ctx.fillStyle = 'rgba(255,243,200,0.8)';
    ctx.beginPath();
    ctx.arc(-4, 4, 3.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'matches') {
    ctx.fillStyle = '#b84a42';
    ctx.fillRect(-18, -6, 36, 16);
    ctx.fillStyle = '#e8d9b0';
    ctx.fillRect(-18, -6, 36, 5);
    ctx.strokeStyle = '#d9c9a3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    ctx.lineTo(-9, -16);
    ctx.moveTo(4, -6);
    ctx.lineTo(4, -17);
    ctx.stroke();
    ctx.fillStyle = '#e2703a';
    ctx.beginPath();
    ctx.arc(-9, -17, 3, 0, Math.PI * 2);
    ctx.arc(4, -18, 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = COLOURS.panel;
  ctx.fillRect(0, STRIP_Y, VIEW.width, VIEW.height - STRIP_Y);
  ctx.fillStyle = COLOURS.panelEdge;
  ctx.fillRect(0, STRIP_Y, VIEW.width, 2);
  ctx.font = FONTS.hud;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.parchmentDim;
  ctx.fillText('INVENTORY', 18, STRIP_Y + 30);
  const selected = state.selectedItem ? ITEMS[state.selectedItem] : null;
  ctx.font = FONTS.small;
  if (selected) {
    ctx.fillStyle = COLOURS.gold;
    ctx.fillText(selected.name, 18, STRIP_Y + 52);
    ctx.fillStyle = COLOURS.parchmentDim;
    ctx.fillText(selected.blurb, 152, STRIP_Y + 52);
  } else {
    ctx.fillStyle = COLOURS.parchmentDim;
    ctx.fillText('click an object to hold it', 18, STRIP_Y + 52);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = COLOURS.parchmentDim;
  ctx.fillText('Click walk/use · E interact · 1-6 items · R restart', VIEW.width - 16, STRIP_Y + 44);
  ctx.textAlign = 'left';

  for (let i = 0; i < ITEM_ORDER.length; i += 1) {
    const id = ITEM_ORDER[i];
    const r = slotRect(i);
    const held = state.inventory.includes(id);
    ctx.fillStyle = state.selectedItem === id ? 'rgba(232,182,76,0.28)' : 'rgba(255,255,255,0.05)';
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = state.selectedItem === id ? COLOURS.gold : COLOURS.panelEdge;
    ctx.lineWidth = state.selectedItem === id ? 3 : 1.5;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    ctx.font = FONTS.small;
    ctx.fillStyle = COLOURS.parchmentDim;
    ctx.fillText(String(i + 1), r.x + 5, r.y + 16);
    if (held) {
      drawItemIcon(ctx, id, r.x + r.w / 2, r.y + 24);
      ctx.font = FONTS.itemName;
      ctx.textAlign = 'center';
      ctx.fillStyle = COLOURS.parchment;
      const shortLabels = { hook: 'Hook', sailcloth: 'Cloth', key: 'Key', flask: 'Oil', clapper: 'Clapper', matches: 'Matches' };
      ctx.fillText(shortLabels[id], r.x + r.w / 2, r.y + r.h - 5);
      ctx.textAlign = 'left';
    }
  }
}

const DIALOGUE_Y = 498;
const CHOICE_H = 27;
const CHOICE_COLS = 2;

export function choiceRects(state) {
  if (!state.dialogue) return [];
  const startY = DIALOGUE_Y + 94;
  const colW = 588;
  return state.dialogue.choices.map((choice, i) => ({
    choice,
    x: 44 + (i % CHOICE_COLS) * (colW + 16),
    y: startY + Math.floor(i / CHOICE_COLS) * CHOICE_H,
    w: colW,
    h: CHOICE_H - 3,
  }));
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  panel(ctx, 24, DIALOGUE_Y, VIEW.width - 48, STRIP_Y - DIALOGUE_Y - 4);
  // Speaker tag
  ctx.fillStyle = d.speaker === 'Pak Ranu' ? '#7a5c1e' : '#2e6f6a';
  ctx.fillRect(44, DIALOGUE_Y + 10, 170, 27);
  ctx.font = FONTS.hud;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#fff3c8';
  ctx.fillText(d.speaker, 56, DIALOGUE_Y + 30);
  ctx.font = FONTS.small;
  ctx.fillStyle = COLOURS.parchmentDim;
  ctx.textAlign = 'right';
  ctx.fillText('Esc closes', VIEW.width - 44, DIALOGUE_Y + 30);
  ctx.textAlign = 'left';
  // The spoken line, two lines at most so the choices always fit
  ctx.font = FONTS.dialogue;
  ctx.fillStyle = COLOURS.parchment;
  const lines = wrapText(ctx, d.text, VIEW.width - 120).slice(0, 2);
  lines.forEach((line, i) => ctx.fillText(line, 48, DIALOGUE_Y + 64 + i * 28));
  // Choices, two to a row
  ctx.font = FONTS.choice;
  for (const r of choiceRects(state)) {
    const hovered = state.mouse.x >= r.x && state.mouse.x <= r.x + r.w && state.mouse.y >= r.y && state.mouse.y <= r.y + r.h;
    if (hovered) {
      ctx.fillStyle = 'rgba(232,182,76,0.22)';
      ctx.fillRect(r.x, r.y, r.w, r.h);
    }
    ctx.fillStyle = hovered ? COLOURS.gold : COLOURS.parchment;
    ctx.fillText(`› ${r.choice.label}`, r.x + 8, r.y + 19);
  }
}

export function drawNarration(ctx, state) {
  if (!state.narration || state.dialogue) return;
  panel(ctx, 24, STRIP_Y - 46, VIEW.width - 48, 40);
  ctx.font = FONTS.choice;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.parchment;
  const lines = wrapText(ctx, state.narration.text, VIEW.width - 120);
  ctx.fillText(lines[0] || '', 48, STRIP_Y - 20);
}

export function drawCursorLabel(ctx, state) {
  if (state.screen !== 'play') return;
  if (state.mouse.y >= STRIP_Y) return;
  // While talking, the label still shows above the dialogue panel.
  if (state.dialogue && state.mouse.y >= DIALOGUE_Y) return;
  const hotspot = state.hoverHotspot ? hotspotById(state.scene, state.hoverHotspot) : null;
  if (!hotspot) return;
  const text = verbFor(hotspot, state);
  ctx.font = FONTS.label;
  const w = ctx.measureText(text).width + 24;
  const x = Math.min(state.mouse.x + 18, VIEW.width - w - 8);
  const y = Math.max(64, state.mouse.y - 44);
  ctx.fillStyle = 'rgba(24,16,40,0.92)';
  ctx.fillRect(x, y, w, 34);
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, 34);
  ctx.fillStyle = '#fff3c8';
  ctx.textAlign = 'left';
  ctx.fillText(text, x + 12, y + 23);
}

function centredLines(ctx, lines, y, lineHeight) {
  ctx.textAlign = 'center';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.width / 2, y + i * lineHeight));
  ctx.textAlign = 'left';
}

export function drawTitleScreen(ctx, time) {
  ctx.fillStyle = 'rgba(16,10,28,0.55)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.font = FONTS.title;
  ctx.fillStyle = '#ffe9a8';
  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 12;
  centredLines(ctx, ['Mara and the Sunken Bell'], 168, 70);
  ctx.shadowBlur = 0;
  ctx.font = FONTS.heading;
  ctx.fillStyle = COLOURS.parchment;
  centredLines(ctx, ['The pier lantern is dead, the bell has lost its voice,', 'and the dawn ferry is coming down a dark channel.'], 226, 36);
  panel(ctx, 340, 320, 600, 196);
  ctx.font = FONTS.choice;
  ctx.fillStyle = COLOURS.parchment;
  centredLines(ctx, [
    'Click to walk. Click glowing spots to use them.',
    'Hold an object from the inventory, then click where it belongs.',
    'WASD or arrows walk · E interacts · 1-6 hold objects',
    'Esc closes talk · H hint · R restarts',
    'Light the lantern and ring the bell before the tide turns.',
  ], 362, 34);
  const pulse = 0.65 + 0.35 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.font = FONTS.heading;
  ctx.fillStyle = COLOURS.gold;
  centredLines(ctx, ['Click to start  ·  Enter'], 580, 40);
  ctx.globalAlpha = 1;
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${String(s).padStart(2, '0')}`;
}

// The restart line on the end screens: a dark pill with a gold edge and
// near-full-bright text, set well inside the panel so it never crowds the
// bottom border or fades into it.
function drawRestartLine(ctx, text, y, time) {
  ctx.font = FONTS.choice;
  const w = ctx.measureText(text).width + 44;
  const x = (VIEW.width - w) / 2;
  ctx.fillStyle = 'rgba(10,6,20,0.72)';
  ctx.fillRect(x, y - 27, w, 38);
  ctx.strokeStyle = COLOURS.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y - 27, w, 38);
  const pulse = 0.9 + 0.1 * Math.sin(time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3c8';
  centredLines(ctx, [text], y, 34);
  ctx.globalAlpha = 1;
}

export function drawWinScreen(ctx, state, time) {
  panel(ctx, 290, 84, 700, 226);
  ctx.font = FONTS.title;
  ctx.fillStyle = '#ffe9a8';
  centredLines(ctx, ['The ferry found the light!'], 160, 70);
  ctx.font = FONTS.heading;
  ctx.fillStyle = COLOURS.parchment;
  centredLines(ctx, [
    'Lantern lit, bell ringing, channel safe.',
    `You beat the tide in ${formatTime(state.winTime)}.`,
  ], 206, 38);
  drawRestartLine(ctx, 'Press R or click to play again', 282, time);
}

export function drawLoseScreen(ctx, state, time) {
  ctx.fillStyle = 'rgba(10,8,20,0.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawFerry(ctx, 700 + Math.sin(time * 0.3) * 30, 372, false, time);
  panel(ctx, 290, 112, 700, 234);
  ctx.font = FONTS.title;
  ctx.fillStyle = '#d9c9a3';
  centredLines(ctx, ['The tide turned...'], 188, 70);
  ctx.font = FONTS.heading;
  ctx.fillStyle = COLOURS.parchment;
  centredLines(ctx, [
    'The ferry kept to the deep water and passed in the dark.',
    'The channel will be there tomorrow. So will Mara.',
  ], 236, 38);
  drawRestartLine(ctx, 'Press R or click to try again', 312, time);
}
