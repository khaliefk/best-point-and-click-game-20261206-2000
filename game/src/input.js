// Input: mouse and keyboard, translated into stage coordinates.
// The canvas is 1280x720 inside; CSS stretches it to the window, and every
// event is scaled back so game logic only ever sees stage pixels.

import { VIEW } from './config.js';

function toStage(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * VIEW.width;
  const y = ((event.clientY - rect.top) / rect.height) * VIEW.height;
  return { x, y };
}

export function attachInput(canvas, handlers) {
  canvas.addEventListener('mousemove', (event) => {
    const p = toStage(canvas, event);
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('mousedown', (event) => {
    const p = toStage(canvas, event);
    handlers.onClick(p.x, p.y);
  });
  canvas.addEventListener('touchstart', (event) => {
    const touch = event.changedTouches[0];
    const p = toStage(canvas, touch);
    handlers.onMove(p.x, p.y);
    handlers.onClick(p.x, p.y);
    event.preventDefault();
  }, { passive: false });

  const handledKeys = new Set(['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ']);
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (handledKeys.has(key)) event.preventDefault();
    handlers.onKey(key, true);
  });
  window.addEventListener('keyup', (event) => {
    handlers.onKey(event.key.toLowerCase(), false);
  });
}
