// Painting the world: dusk sky, channel water, the pier and what lies under
// it, the lantern as the scene's focal point, and the tide HUD. Everything
// is canvas paths and gradients; no image files exist in this game.

import { COLOURS, FONTS, VIEW } from './config.js';
import { drawMara, drawRanu } from './characters.js';
import { hotspotsFor, hotspotSparkles } from './scenes.js';

function rect(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function glow(ctx, x, y, r, colour, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function sparkle(ctx, x, y, size, alpha) {
  // A soft halo behind the star, so the mark still reads when the frame is
  // shrunk to a contact sheet.
  glow(ctx, x, y, size * 2.4, 'rgba(255,217,138,0.55)', alpha * 0.55);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.quadraticCurveTo(x, y, x + size, y);
  ctx.quadraticCurveTo(x, y, x, y + size);
  ctx.quadraticCurveTo(x, y, x - size, y);
  ctx.quadraticCurveTo(x, y, x, y - size);
  ctx.fill();
  ctx.restore();
}

function drawSky(ctx, decor, time) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  g.addColorStop(0, '#1d1440');
  g.addColorStop(0.45, '#4a2560');
  g.addColorStop(0.78, '#a34a63');
  g.addColorStop(1, '#e2703a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 340);
  // Stars fading toward the horizon
  for (const s of decor.stars) {
    const a = 0.35 + 0.3 * Math.sin(time * 1.4 + s.tw);
    ctx.globalAlpha = Math.max(0.08, a) * (1 - s.y / 360);
    ctx.fillStyle = '#f4ead0';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Crescent moon, top left
  ctx.fillStyle = '#f2e3b8';
  ctx.beginPath();
  ctx.arc(150, 105, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241a4a';
  ctx.beginPath();
  ctx.arc(163, 97, 22, 0, Math.PI * 2);
  ctx.fill();
  // Far hills and the far shore's lights
  poly(ctx, [[0, 340], [0, 300], [180, 278], [380, 306], [560, 288], [780, 312], [980, 292], [1150, 310], [1280, 296], [1280, 340]], '#2a1c44');
  ctx.fillStyle = '#ffd98a';
  const shoreLights = [120, 300, 470, 690, 860, 1040, 1190];
  for (const lx of shoreLights) ctx.fillRect(lx, 322, 4, 3);
}

function drawSea(ctx, time, litReflection) {
  const g = ctx.createLinearGradient(0, 340, 0, 480);
  g.addColorStop(0, '#5a2d4e');
  g.addColorStop(0.25, '#26355e');
  g.addColorStop(1, '#16223f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 340, VIEW.width, 140);
  // Shimmer strokes
  ctx.strokeStyle = 'rgba(255,190,120,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i += 1) {
    const y = 350 + (i % 9) * 14 + Math.sin(time * 1.3 + i) * 2;
    const x = ((i * 173 + Math.sin(time * 0.7 + i * 2) * 14) % 1240) + 20;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 26 + (i % 4) * 9, y);
    ctx.stroke();
  }
  // Channel markers: two small buoys the ferry threads between
  for (const bx of [735, 905]) {
    const bob = Math.sin(time * 1.6 + bx) * 2;
    poly(ctx, [[bx - 9, 398 + bob], [bx + 9, 398 + bob], [bx + 5, 412 + bob], [bx - 5, 412 + bob]], '#8c3b34');
    ctx.fillStyle = litReflection ? '#ffd98a' : '#6a5a4a';
    ctx.beginPath();
    ctx.arc(bx, 393 + bob, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  if (litReflection) {
    // The lantern's reflection, a broken gold road on the water
    ctx.fillStyle = 'rgba(255,184,92,0.30)';
    for (let i = 0; i < 12; i += 1) {
      const y = 350 + i * 10;
      const w = 30 + i * 7 + Math.sin(time * 3 + i * 1.7) * 8;
      ctx.fillRect(1032 - w / 2, y, w, 3.5);
    }
  }
}

export function drawFerry(ctx, x, y, lit, time) {
  ctx.save();
  ctx.translate(x, y + Math.sin(time * 1.2) * 2);
  // Hull
  poly(ctx, [[-110, 0], [110, 0], [88, 26], [-84, 26]], lit ? '#3d2c50' : '#241a33');
  poly(ctx, [[-110, 0], [110, 0], [104, -8], [-102, -8]], lit ? '#5a3d63' : '#2e2140');
  // Cabin with windows
  rect(ctx, -70, -44, 140, 36, lit ? '#4a3358' : '#2a1f3d');
  poly(ctx, [[-78, -44], [78, -44], [60, -58], [-60, -58]], lit ? '#33244a' : '#1f1730');
  for (let i = 0; i < 5; i += 1) {
    rect(ctx, -56 + i * 26, -36, 16, 16, lit ? '#ffd98a' : '#241a33');
  }
  // Funnel and mast light
  rect(ctx, 38, -74, 16, 20, lit ? '#33244a' : '#1f1730');
  if (lit) {
    glow(ctx, -84, -62, 42, 'rgba(255,217,138,0.8)', 0.7);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.arc(-84, -62, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawStall(ctx, state, time) {
  const f = state.flags;
  // Posts and counter
  rect(ctx, 84, 300, 12, 175, '#4a3220');
  rect(ctx, 344, 300, 12, 175, '#4a3220');
  rect(ctx, 70, 428, 300, 16, '#6a4a2c');
  rect(ctx, 78, 444, 284, 34, '#54381f');
  // Striped awning
  for (let i = 0; i < 8; i += 1) {
    poly(ctx, [[62 + i * 38, 300], [100 + i * 38, 300], [112 + i * 38, 238], [74 + i * 38, 238]], i % 2 ? '#e8d9b0' : '#b84a42');
  }
  rect(ctx, 58, 232, 324, 9, '#3d2817');
  // Crates, jars and a coiled rope on the counter
  rect(ctx, 96, 396, 44, 32, '#7a5a34');
  rect(ctx, 148, 404, 36, 24, '#8a6a3e');
  ctx.fillStyle = '#c98f2e';
  ctx.beginPath();
  ctx.ellipse(250, 414, 13, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a8845a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(312, 420, 13, 0, Math.PI * 2);
  ctx.stroke();
  // The sailcloth scrap hanging from the awning's right corner
  if (!f.sailclothTaken) {
    const sway = Math.sin(time * 2.2) * 3;
    poly(ctx, [[318, 296], [352, 296], [348 + sway, 352], [322 + sway, 348]], '#efe3c2');
    poly(ctx, [[318, 296], [335, 296], [333 + sway, 350], [322 + sway, 348]], '#d9c9a3');
  }
  // Small hanging lamp, lit amber
  glow(ctx, 215, 330, 46, 'rgba(255,184,92,0.55)', 0.65);
  rect(ctx, 206, 316, 18, 24, '#3d2817');
  ctx.fillStyle = '#ffb85c';
  ctx.beginPath();
  ctx.ellipse(215, 329, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBoat(ctx, time) {
  const bob = Math.sin(time * 1.1) * 3;
  ctx.save();
  ctx.translate(0, bob);
  poly(ctx, [[565, 408], [785, 408], [752, 446], [598, 446]], '#4a2e3a');
  poly(ctx, [[565, 408], [785, 408], [778, 396], [574, 396]], '#6a4250');
  rect(ctx, 668, 316, 6, 84, '#3d2817');
  poly(ctx, [[674, 320], [674, 392], [726, 392]], '#d9c9a3');
  poly(ctx, [[668, 326], [668, 392], [626, 392]], '#b8a67e');
  ctx.restore();
}

function drawBell(ctx, state, time) {
  const f = state.flags;
  // Frame
  rect(ctx, 826, 300, 12, 225, '#4a3220');
  rect(ctx, 922, 300, 12, 225, '#4a3220');
  rect(ctx, 814, 288, 132, 14, '#5a3d22');
  // Rope down to a cleat
  ctx.strokeStyle = '#a8845a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(880, 302);
  ctx.lineTo(928, 430);
  ctx.stroke();
  // The bell, swinging after a ring
  const since = time - state.bellRingAt;
  const swing = since < 3 ? Math.sin(since * 7) * 0.16 * (1 - since / 3) : Math.sin(time * 0.8) * 0.015;
  ctx.save();
  ctx.translate(880, 302);
  ctx.rotate(swing);
  const g = ctx.createLinearGradient(-34, 0, 34, 0);
  g.addColorStop(0, '#8a5f1e');
  g.addColorStop(0.4, '#e8b64c');
  g.addColorStop(1, '#7a521a');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-13, 6);
  ctx.quadraticCurveTo(-30, 26, -33, 62);
  ctx.lineTo(33, 62);
  ctx.quadraticCurveTo(30, 26, 13, 6);
  ctx.closePath();
  ctx.fill();
  rect(ctx, -37, 60, 74, 9, '#6a4a16');
  if (f.bellFitted) {
    ctx.fillStyle = '#5a3d12';
    ctx.beginPath();
    ctx.arc(0, 74, 8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLantern(ctx, state, time) {
  const f = state.flags;
  const cx = 1032;
  // Post and cross brace
  rect(ctx, cx - 8, 330, 16, 235, '#3d2817');
  poly(ctx, [[cx - 8, 420], [cx - 52, 505], [cx - 40, 512], [cx - 2, 440]], '#33200f');
  rect(ctx, cx - 46, 196, 92, 12, '#2c1c0e');
  // Cage
  rect(ctx, cx - 44, 208, 88, 124, '#241610');
  const glass = ctx.createLinearGradient(cx - 36, 216, cx + 36, 324);
  if (f.lanternLit) {
    glass.addColorStop(0, '#ffd98a');
    glass.addColorStop(0.5, '#ffb85c');
    glass.addColorStop(1, '#e2703a');
  } else {
    glass.addColorStop(0, '#4a3a4e');
    glass.addColorStop(1, '#2c2233');
  }
  ctx.fillStyle = glass;
  ctx.fillRect(cx - 36, 216, 72, 108);
  // Wick state, readable through the glass
  if (f.wickFitted && !f.lanternLit) {
    ctx.fillStyle = '#efe3c2';
    ctx.fillRect(cx - 5, 282, 10, 26);
  }
  if (f.oilFilled) {
    ctx.fillStyle = 'rgba(201,143,46,0.85)';
    ctx.fillRect(cx - 30, 304, 60, 14);
  }
  if (f.lanternLit) {
    const flicker = 1 + Math.sin(time * 9) * 0.06 + Math.sin(time * 23) * 0.03;
    glow(ctx, cx, 270, 320 * flicker, 'rgba(255,184,92,0.85)', 0.7);
    glow(ctx, cx, 270, 130 * flicker, 'rgba(255,217,138,0.9)', 0.85);
    ctx.fillStyle = '#fff3c8';
    ctx.beginPath();
    ctx.ellipse(cx, 268, 13 * flicker, 30 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.ellipse(cx, 282, 8, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // A dead lantern: one faint ember so the eye still finds it
    glow(ctx, cx, 300, 44, 'rgba(255,150,80,0.5)', 0.35);
    ctx.fillStyle = '#a34a2e';
    ctx.beginPath();
    ctx.arc(cx, 300, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Cage bars
  ctx.strokeStyle = '#1c1108';
  ctx.lineWidth = 5;
  ctx.strokeRect(cx - 44, 208, 88, 124);
  ctx.beginPath();
  ctx.moveTo(cx, 208);
  ctx.lineTo(cx, 332);
  ctx.stroke();
  // Cap and finial
  poly(ctx, [[cx - 54, 208], [cx + 54, 208], [cx + 30, 182], [cx - 30, 182]], '#2c1c0e');
  ctx.fillStyle = COLOURS.brass;
  ctx.beginPath();
  ctx.arc(cx, 176, 6, 0, Math.PI * 2);
  ctx.fill();
}

function drawStringLights(ctx, time) {
  // A catenary of bulbs from the stall to the lantern post
  const x1 = 360;
  const y1 = 250;
  const x2 = 990;
  const y2 = 215;
  ctx.strokeStyle = 'rgba(20,12,30,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, 330, x2, y2);
  ctx.stroke();
  for (let i = 1; i < 14; i += 1) {
    const t = i / 14;
    const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * 330 + t * t * y2;
    const warm = i % 3 !== 0;
    glow(ctx, x, y + 8, 20, warm ? 'rgba(255,200,110,0.7)' : 'rgba(255,150,130,0.6)', 0.5 + 0.12 * Math.sin(time * 2 + i));
    ctx.fillStyle = warm ? '#ffd98a' : '#ff9a8a';
    ctx.beginPath();
    ctx.arc(x, y + 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDeck(ctx, state) {
  const g = ctx.createLinearGradient(0, 470, 0, 650);
  g.addColorStop(0, '#6a4a30');
  g.addColorStop(1, '#3d2817');
  ctx.fillStyle = g;
  ctx.fillRect(0, 470, VIEW.width, 180);
  // Plank seams running toward the viewer, and cross boards
  ctx.strokeStyle = 'rgba(20,12,6,0.5)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i += 1) {
    const topX = i * 80;
    const botX = 640 + (i * 80 - 640) * 1.22;
    ctx.beginPath();
    ctx.moveTo(topX, 470);
    ctx.lineTo(botX, 650);
    ctx.stroke();
  }
  for (let i = 0; i < 5; i += 1) {
    const y = 492 + i * 36;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  rect(ctx, 0, 466, VIEW.width, 8, '#7a5a34');
  // Warm pools of light on the planks: under the string lights always,
  // and a wide gold pool when the lantern burns
  ctx.save();
  ctx.globalAlpha = 0.16;
  ctx.fillStyle = '#ffb85c';
  ctx.beginPath();
  ctx.ellipse(640, 545, 430, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (state.flags.lanternLit) {
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#ffb85c';
    ctx.beginPath();
    ctx.ellipse(1032, 575, 230, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Barrels and a crate by the stairs
  ctx.fillStyle = '#5a3d22';
  ctx.beginPath();
  ctx.ellipse(1108, 540, 26, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 1084, 528, 48, 6, '#33200f');
  rect(ctx, 1084, 552, 48, 6, '#33200f');
}

function drawStairsDown(ctx) {
  for (let i = 0; i < 6; i += 1) {
    rect(ctx, 1146 + i * 4, 470 + i * 26, 120 - i * 6, 14, i % 2 ? '#5a3d22' : '#6a4a2c');
  }
  ctx.strokeStyle = '#3d2817';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(1140, 440);
  ctx.lineTo(1252, 610);
  ctx.stroke();
  ctx.fillStyle = COLOURS.parchment;
  ctx.font = FONTS.small;
  ctx.textAlign = 'center';
  ctx.fillText('UNDER PIER', 1198, 458);
}

function drawPier(ctx, state, decor, time) {
  drawSky(ctx, decor, time);
  drawSea(ctx, time, state.flags.lanternLit);
  if (state.screen === 'win') drawFerry(ctx, 905, 388, true, time);
  drawBoat(ctx, time);
  drawDeck(ctx, state);
  drawStall(ctx, state, time);
  drawStringLights(ctx, time);
  drawBell(ctx, state, time);
  drawLantern(ctx, state, time);
  drawStairsDown(ctx);
  drawRanu(ctx, 478, 588, time, state.dialogue !== null && state.dialogue.speaker === 'Pak Ranu');
}

function drawUnder(ctx, state, decor, time) {
  const f = state.flags;
  // Backdrop: dim water glow between the pilings
  const g = ctx.createLinearGradient(0, 120, 0, 480);
  g.addColorStop(0, '#1c1430');
  g.addColorStop(0.55, '#26355e');
  g.addColorStop(1, '#1a2c46');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.width, 480);
  // Light shaft from the gap above the stairs
  poly(ctx, [[980, 60], [1120, 60], [1240, 480], [1060, 480]], 'rgba(255,190,120,0.10)');
  // The dusk horizon, seen between the pilings, with a far boat crossing
  const hg = ctx.createLinearGradient(0, 290, 0, 360);
  hg.addColorStop(0, 'rgba(226,112,58,0.0)');
  hg.addColorStop(1, 'rgba(226,112,58,0.4)');
  ctx.fillStyle = hg;
  ctx.fillRect(0, 290, VIEW.width, 70);
  const farX = 240 + ((time * 9) % 900);
  poly(ctx, [[farX, 344], [farX + 54, 344], [farX + 44, 354], [farX + 8, 354]], 'rgba(20,14,34,0.8)');
  ctx.fillRect(farX + 24, 326, 3, 18);
  ctx.fillStyle = 'rgba(255,217,138,0.9)';
  ctx.fillRect(farX + 14, 338, 4, 3);
  ctx.fillRect(farX + 34, 338, 4, 3);
  // Deck underside beams
  rect(ctx, 0, 56, VIEW.width, 54, '#241610');
  for (let i = 0; i < 9; i += 1) rect(ctx, 40 + i * 150, 56, 26, 120, '#2c1c0e');
  // Pilings
  for (const px of [120, 330, 520, 760, 1010, 1180]) {
    rect(ctx, px, 110, 34, 400, '#33200f');
    rect(ctx, px, 110, 9, 400, '#453014');
    ctx.strokeStyle = 'rgba(120,180,200,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px - 6, 470 + Math.sin(time * 1.5 + px) * 2);
    ctx.lineTo(px + 40, 470 + Math.sin(time * 1.5 + px) * 2);
    ctx.stroke();
  }
  // Wet sand and shallow pools
  const sg = ctx.createLinearGradient(0, 470, 0, 650);
  sg.addColorStop(0, '#5a4a3a');
  sg.addColorStop(1, '#33291f');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 470, VIEW.width, 180);
  ctx.fillStyle = 'rgba(90,150,180,0.35)';
  ctx.beginPath();
  ctx.ellipse(990, 600, 130, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1155, 555, 95, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Starfish in the tide pool
  ctx.fillStyle = '#d9764b';
  ctx.save();
  ctx.translate(1155, 558);
  for (let i = 0; i < 5; i += 1) {
    ctx.rotate((Math.PI * 2) / 5);
    ctx.beginPath();
    ctx.ellipse(0, -11, 4.5, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Stairs up, left
  for (let i = 0; i < 6; i += 1) {
    rect(ctx, 62 + i * 3, 440 + i * 30, 118 - i * 8, 15, i % 2 ? '#5a3d22' : '#6a4a2c');
  }
  ctx.fillStyle = COLOURS.parchment;
  ctx.font = FONTS.small;
  ctx.textAlign = 'center';
  ctx.fillText('TO PIER', 120, 432);

  // Crab pot: woven lattice, claws up, key glinting inside
  ctx.save();
  ctx.translate(310, 545);
  ctx.fillStyle = '#6a5230';
  ctx.beginPath();
  ctx.ellipse(0, 20, 72, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#453014';
  ctx.lineWidth = 3;
  for (let i = -3; i <= 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 20, -28);
    ctx.lineTo(i * 20, 68);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-70, i * 14 + 18);
    ctx.lineTo(70, i * 14 + 18);
    ctx.stroke();
  }
  ctx.fillStyle = '#241a10';
  ctx.beginPath();
  ctx.ellipse(0, -26, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // The crab, unimpressed
  const claw = Math.sin(time * 3) * 3;
  ctx.fillStyle = '#b84a42';
  ctx.beginPath();
  ctx.ellipse(-24, -34 + claw, 11, 8, -0.5, 0, Math.PI * 2);
  ctx.ellipse(24, -34 - claw, 11, 8, 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, -28, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  if (!f.keyTaken) {
    ctx.fillStyle = COLOURS.gold;
    ctx.beginPath();
    ctx.arc(8, 6, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(11, 4, 16, 4);
  }
  ctx.restore();

  // Boat hook leaning on the piling
  if (!f.hookTaken) {
    ctx.strokeStyle = '#7a5a34';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(508, 428);
    ctx.lineTo(532, 612);
    ctx.stroke();
    ctx.strokeStyle = COLOURS.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(503, 426, 11, Math.PI * 0.8, Math.PI * 2.1);
    ctx.stroke();
  }

  // Bait box on its crate, brass lock front and centre
  rect(ctx, 668, 592, 130, 26, '#54381f');
  rect(ctx, 660, 516, 150, 78, '#6a4a2c');
  rect(ctx, 660, 516, 150, 14, '#7a5a34');
  if (f.baitOpen) {
    poly(ctx, [[660, 516], [810, 516], [836, 472], [692, 472]], '#7a5a34');
    ctx.fillStyle = '#3d2817';
    ctx.fillRect(668, 520, 134, 10);
  } else {
    ctx.fillStyle = COLOURS.brass;
    ctx.fillRect(724, 538, 22, 26);
    ctx.strokeStyle = COLOURS.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(735, 538, 10, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#241a10';
    ctx.beginPath();
    ctx.arc(735, 550, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = COLOURS.parchmentDim;
  ctx.font = FONTS.small;
  ctx.textAlign = 'center';
  ctx.fillText('BAIT', 735, 586);

  // A work lamp hangs over the bait corner, and a net dries on the piling
  ctx.strokeStyle = '#241a10';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(735, 120);
  ctx.lineTo(735, 196);
  ctx.stroke();
  glow(ctx, 735, 212, 90, 'rgba(255,200,110,0.55)', 0.55);
  rect(ctx, 724, 196, 22, 28, '#3d2817');
  ctx.fillStyle = '#ffb85c';
  ctx.beginPath();
  ctx.ellipse(735, 211, 6, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(217,201,163,0.5)';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    ctx.moveTo(766 + i * 16, 300);
    ctx.lineTo(774 + i * 16, 420);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(764, 312 + i * 24);
    ctx.lineTo(842, 320 + i * 24);
    ctx.stroke();
  }
  // Barrels and a bucket in the gloom
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.ellipse(420, 560, 24, 32, 0, 0, Math.PI * 2);
  ctx.fill();
  rect(ctx, 398, 548, 44, 6, '#2c1c0e');
  rect(ctx, 398, 572, 44, 6, '#2c1c0e');
  poly(ctx, [[868, 576], [900, 576], [894, 606], [874, 606]], '#5a6a72');

  // The lost clapper in the shallows
  if (!f.clapperTaken) {
    glow(ctx, 990, 602, 40, 'rgba(255,217,138,0.6)', 0.5 + 0.2 * Math.sin(time * 2.4));
    ctx.fillStyle = COLOURS.gold;
    ctx.beginPath();
    ctx.arc(990, 604, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(986, 578, 8, 20);
  }
}

function drawFireflies(ctx, decor, time) {
  for (const fly of decor.fireflies) {
    const x = fly.x + Math.sin(time * fly.sp + fly.ph) * 18;
    const y = fly.y + Math.cos(time * fly.sp * 0.8 + fly.ph) * 10;
    const a = 0.25 + 0.55 * Math.max(0, Math.sin(time * 1.8 + fly.ph * 2));
    glow(ctx, x, y, 12, 'rgba(255,233,168,0.8)', a * 0.5);
    ctx.fillStyle = '#ffe9a8';
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawHotspotMarks(ctx, state, time) {
  for (const h of hotspotsFor(state.scene)) {
    const hovered = state.hoverHotspot === h.id;
    const active = hotspotSparkles(h, state);
    if (hovered) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,138,0.95)';
      ctx.lineWidth = 3.5;
      ctx.setLineDash([9, 6]);
      ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      ctx.restore();
    } else if (active) {
      // Hotspots that still have something to give keep a faint dashed
      // outline under their sparkle, so more than one live spot reads at a
      // glance, even in a small frame.
      ctx.save();
      ctx.strokeStyle = 'rgba(255,217,138,0.42)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 7]);
      ctx.strokeRect(h.rect.x, h.rect.y, h.rect.w, h.rect.h);
      ctx.restore();
    }
    if (active) {
      const pulse = 0.72 + 0.28 * Math.sin(time * 3 + h.sparkle.x);
      sparkle(ctx, h.sparkle.x, h.sparkle.y, hovered ? 18 : 13, pulse);
    }
  }
}

export function drawScene(ctx, state, decor, time) {
  if (state.scene === 'under') drawUnder(ctx, state, decor, time);
  else drawPier(ctx, state, decor, time);
  drawFireflies(ctx, decor, time);
  const m = state.mara;
  drawMara(ctx, m.x, m.y, m.facing, m.walkPhase, m.walking, state.selectedItem === 'hook', time);
  if (state.screen === 'play') drawHotspotMarks(ctx, state, time);
}

// Top bar: the objective on the left, the rising tide on the right.
export function drawHud(ctx, state, objective) {
  ctx.fillStyle = COLOURS.panel;
  ctx.fillRect(0, 0, VIEW.width, 56);
  ctx.fillStyle = COLOURS.panelEdge;
  ctx.fillRect(0, 54, VIEW.width, 2);
  ctx.font = FONTS.hud;
  ctx.textAlign = 'left';
  ctx.fillStyle = COLOURS.parchment;
  ctx.fillText(objective, 18, 36);
  // Tide meter
  const meterX = 952;
  const meterW = 250;
  ctx.fillStyle = COLOURS.parchment;
  ctx.fillText('TIDE', meterX - 64, 36);
  ctx.fillStyle = '#241a33';
  ctx.fillRect(meterX, 16, meterW, 22);
  const fill = Math.max(0, Math.min(1, state.tide));
  ctx.fillStyle = fill > 0.75 ? COLOURS.tideDanger : COLOURS.tideBlue;
  ctx.fillRect(meterX + 2, 18, (meterW - 4) * fill, 18);
  ctx.strokeStyle = COLOURS.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(meterX, 16, meterW, 22);
  // While a conversation is open the tide holds, and the meter says so.
  if (state.dialogue) {
    ctx.font = FONTS.small;
    ctx.fillStyle = COLOURS.gold;
    ctx.fillText('tide held while you talk', meterX, 52);
  }
  // Ferry marker at the end of the meter
  ctx.fillStyle = COLOURS.gold;
  ctx.beginPath();
  ctx.moveTo(meterX + meterW + 8, 30);
  ctx.lineTo(meterX + meterW + 26, 30);
  ctx.lineTo(meterX + meterW + 21, 38);
  ctx.lineTo(meterX + meterW + 12, 38);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(meterX + meterW + 13, 22, 8, 7);
}
