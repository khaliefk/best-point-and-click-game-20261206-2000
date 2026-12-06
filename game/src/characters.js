// Characters, drawn with canvas paths so their silhouettes read at a glance:
// Mara in her teal coat and red scarf, Pak Ranu with his hat, beard and oar.

import { COLOURS } from './config.js';

function ellipse(ctx, x, y, rx, ry, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function limb(ctx, x1, y1, x2, y2, width, colour) {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Mara, feet at (x, y). `phase` drives the walk bob and leg swing.
export function drawMara(ctx, x, y, facing, phase, walking, holdingHook, time) {
  const scale = 0.92 + (y - 500) / 140 * 0.16;
  const bob = walking ? Math.abs(Math.sin(phase)) * 5 : Math.sin(time * 2) * 1.2;
  const swing = walking ? Math.sin(phase) * 13 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * scale, scale);

  // Ground shadow
  ellipse(ctx, 0, 4 + bob, 30, 7, 'rgba(10,6,20,0.35)');

  // Legs and boots
  limb(ctx, -6, -52, -6 + swing, -4, 10, '#3a2c4a');
  limb(ctx, 8, -52, 8 - swing, -4, 10, '#46355a');
  ellipse(ctx, -6 + swing + 4, -3, 9, 4, '#241a33');
  ellipse(ctx, 8 - swing + 4, -3, 9, 4, '#241a33');

  // Coat: a flared teal shape, darker on the shadow side
  ctx.fillStyle = COLOURS.coatTeal;
  ctx.beginPath();
  ctx.moveTo(-17, -108);
  ctx.lineTo(17, -108);
  ctx.lineTo(24, -48);
  ctx.lineTo(-24, -48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(10,30,28,0.35)';
  ctx.beginPath();
  ctx.moveTo(2, -108);
  ctx.lineTo(17, -108);
  ctx.lineTo(24, -48);
  ctx.lineTo(6, -48);
  ctx.closePath();
  ctx.fill();
  // Coat belt and brass buttons
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(-19, -76, 38, 7);
  ellipse(ctx, 0, -96, 3, 3, COLOURS.gold);
  ellipse(ctx, 0, -86, 3, 3, COLOURS.gold);

  // Arms: the front arm swings, or holds the boat hook upright
  const armSwing = walking ? Math.sin(phase) * 8 : 0;
  if (holdingHook) {
    limb(ctx, 12, -100, 26, -72, 9, '#265a55');
    ellipse(ctx, 27, -70, 5, 5, '#e8b48c');
    // Boat hook: long pole with a curved brass tip
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(30, -150);
    ctx.lineTo(24, -8);
    ctx.stroke();
    ctx.strokeStyle = COLOURS.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(33, -152, 9, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();
  } else {
    limb(ctx, 12, -100, 20 + armSwing, -66, 9, '#265a55');
    ellipse(ctx, 21 + armSwing, -64, 5, 5, '#e8b48c');
  }
  limb(ctx, -12, -100, -20 - armSwing, -66, 9, '#1f4a46');
  ellipse(ctx, -21 - armSwing, -64, 5, 5, '#e8b48c');

  // Head, hair bun, face
  ellipse(ctx, 0, -124, 16, 17, '#e8b48c');
  ctx.fillStyle = '#2c1e33';
  ctx.beginPath();
  ctx.arc(0, -130, 16.5, Math.PI * 0.95, Math.PI * 2.05);
  ctx.fill();
  ellipse(ctx, -13, -142, 8, 8, '#2c1e33');
  ellipse(ctx, 6, -122, 2, 2.6, '#241a33');
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(7, -114, 4, 0.2, Math.PI * 0.7);
  ctx.stroke();

  // The red scarf: neck wrap and a fluttering tail behind her
  const flutter = Math.sin(time * 5 + phase) * 3;
  ctx.fillStyle = COLOURS.scarfRed;
  ctx.beginPath();
  ctx.moveTo(-13, -108);
  ctx.lineTo(-30 - flutter, -96 + flutter);
  ctx.lineTo(-26 - flutter, -82 + flutter);
  ctx.lineTo(-10, -94);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d94f4f';
  ctx.beginPath();
  ctx.ellipse(0, -107, 15, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// Pak Ranu, feet at (x, y), leaning on his oar by the boat.
export function drawRanu(ctx, x, y, time, talking) {
  const scale = 0.98 + (y - 500) / 140 * 0.12;
  const sway = Math.sin(time * 1.1) * 1.5;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.scale(scale, scale);

  ellipse(ctx, 0, 4, 32, 7, 'rgba(10,6,20,0.35)');

  // Legs in rolled trousers, bare feet on the planks
  limb(ctx, -9, -58, -11, -4, 12, '#4a3b2c');
  limb(ctx, 11, -58, 13, -4, 12, '#55452f');
  ellipse(ctx, -10, -2, 9, 4, '#c98f63');
  ellipse(ctx, 14, -2, 9, 4, '#c98f63');

  // Vest over a faded shirt
  ctx.fillStyle = '#7a6a4a';
  ctx.beginPath();
  ctx.moveTo(-20, -118);
  ctx.lineTo(20, -118);
  ctx.lineTo(23, -56);
  ctx.lineTo(-23, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f4a2e';
  ctx.beginPath();
  ctx.moveTo(-20, -118);
  ctx.lineTo(-6, -118);
  ctx.lineTo(-8, -56);
  ctx.lineTo(-23, -56);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a7a55';
  ctx.fillRect(-22, -84, 44, 8);

  // Arms: one on the oar, one gesturing while he talks
  const gesture = talking ? Math.sin(time * 6) * 6 : 0;
  limb(ctx, -16, -110, -30, -70 + gesture, 10, '#6a5c40');
  ellipse(ctx, -31, -68 + gesture, 5.5, 5.5, '#c98f63');
  limb(ctx, 16, -110, 30, -78, 10, '#7a6a4a');
  ellipse(ctx, 31, -76, 5.5, 5.5, '#c98f63');
  // Oar planted beside him
  ctx.strokeStyle = '#8a6a3e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(38, -150);
  ctx.lineTo(34, -2);
  ctx.stroke();
  ctx.fillStyle = '#8a6a3e';
  ctx.beginPath();
  ctx.moveTo(34, -2);
  ctx.lineTo(26, -26);
  ctx.lineTo(42, -26);
  ctx.closePath();
  ctx.fill();

  // Head, grey beard, wide hat
  ellipse(ctx, 0, -134, 16, 17, '#c98f63');
  ctx.fillStyle = '#b9b3a4';
  ctx.beginPath();
  ctx.moveTo(-13, -128);
  ctx.lineTo(13, -128);
  ctx.lineTo(7, -104);
  ctx.lineTo(-7, -104);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, -5, -134, 2, 2.6, '#241a33');
  ellipse(ctx, 6, -134, 2, 2.6, '#241a33');
  ctx.fillStyle = '#a8842e';
  ctx.beginPath();
  ctx.ellipse(0, -148, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -152, 16, 10, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5c1e';
  ctx.fillRect(-16, -150, 32, 4);

  ctx.restore();
}
