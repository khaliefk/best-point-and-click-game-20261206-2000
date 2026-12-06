// Sound: every effect is a WebAudio oscillator, made on the spot.
// No audio files, nothing to load. The context starts on the first
// interaction, the way browsers require.

let ctx = null;
let master = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
}

function tone(freq, start, length, type, gainValue, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(gainValue || 0.2, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function playSound(name) {
  if (!ctx) return;
  switch (name) {
    case 'click':
      tone(660, 0, 0.07, 'triangle', 0.12);
      break;
    case 'step':
      tone(180, 0, 0.05, 'sine', 0.05);
      break;
    case 'pickup':
      tone(520, 0, 0.09, 'triangle', 0.18);
      tone(780, 0.07, 0.12, 'triangle', 0.18);
      break;
    case 'unlock':
      tone(340, 0, 0.08, 'square', 0.1);
      tone(510, 0.08, 0.14, 'triangle', 0.2);
      break;
    case 'talk':
      tone(300, 0, 0.08, 'sine', 0.14);
      tone(360, 0.09, 0.08, 'sine', 0.12);
      break;
    case 'wrong':
      tone(160, 0, 0.18, 'sawtooth', 0.1, 110);
      break;
    case 'crab':
      tone(900, 0, 0.05, 'square', 0.12);
      tone(700, 0.06, 0.05, 'square', 0.12);
      tone(500, 0.12, 0.09, 'square', 0.12);
      break;
    case 'light':
      tone(440, 0, 0.3, 'sine', 0.16, 880);
      tone(660, 0.12, 0.35, 'sine', 0.12, 990);
      break;
    case 'bell':
      // A struck bell: a few inharmonic partials with long decays.
      tone(392, 0, 1.6, 'sine', 0.3);
      tone(587, 0, 1.1, 'sine', 0.16);
      tone(784, 0, 0.7, 'sine', 0.1);
      tone(1175, 0, 0.4, 'sine', 0.05);
      break;
    case 'thud':
      tone(90, 0, 0.25, 'sine', 0.3, 55);
      break;
    case 'win':
      tone(523, 0, 0.18, 'triangle', 0.2);
      tone(659, 0.16, 0.18, 'triangle', 0.2);
      tone(784, 0.32, 0.3, 'triangle', 0.22);
      tone(1046, 0.5, 0.5, 'triangle', 0.2);
      break;
    case 'lose':
      tone(220, 0, 0.5, 'sine', 0.2, 165);
      tone(165, 0.4, 0.8, 'sine', 0.18, 110);
      break;
    default:
      tone(500, 0, 0.08, 'sine', 0.1);
  }
}
