// Gobble Dash — sound: every effect is synthesized live with the
// Web Audio API. No audio files, no network, nothing to download.
// A tiny plucked melody loops under the run; one-shots cover the
// gobble, the jump, the corn pickup, the hit, the catch and the win.

let ctx = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

// A cheerful autumn jig, in A minor pentatonic, as scale degrees.
const MELODY = [0, 2, 4, 7, 9, 7, 4, 2, 0, -3, 0, 2, 4, 2, 0, -5];
const BASE_FREQ = 220;

function ensureCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
  const c = ensureCtx();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function setMuted(m) {
  muted = m;
  if (muted) stopMusic();
}

export function isMuted() {
  return muted;
}

// The turkey's signature: two fast descending gobbles.
export function playGobble() {
  for (let i = 0; i < 2; i++) {
    const base = 340 - i * 40;
    for (let k = 0; k < 4; k++) {
      tone(base - k * 22, 0.07, 'square', 0.10, i * 0.22 + k * 0.055);
    }
  }
}

export function playJump() {
  tone(280, 0.16, 'sine', 0.16, 0, 620);
}

export function playDash() {
  tone(180, 0.22, 'sawtooth', 0.07, 0, 720);
}

export function playPickup() {
  tone(880, 0.09, 'triangle', 0.16);
  tone(1318, 0.14, 'triangle', 0.14, 0.07);
}

export function playHide() {
  tone(520, 0.12, 'sine', 0.12, 0, 260);
  tone(392, 0.16, 'sine', 0.10, 0.1);
}

export function playHit() {
  tone(140, 0.25, 'sawtooth', 0.2, 0, 60);
  tone(90, 0.3, 'square', 0.14, 0.02, 45);
}

export function playCaught() {
  const notes = [392, 330, 262, 196];
  notes.forEach((f, i) => tone(f, 0.32, 'triangle', 0.18, i * 0.22));
}

export function playWin() {
  const notes = [523, 659, 784, 1047, 784, 1047, 1319];
  notes.forEach((f, i) => tone(f, 0.3, 'triangle', 0.16, i * 0.14));
  tone(262, 0.9, 'sine', 0.1, 0.1);
}

export function playStage() {
  tone(523, 0.12, 'triangle', 0.14);
  tone(659, 0.12, 'triangle', 0.14, 0.1);
  tone(784, 0.22, 'triangle', 0.16, 0.2);
}

export function startMusic() {
  const c = ensureCtx();
  if (!c || muted || musicTimer) return;
  musicStep = 0;
  musicTimer = setInterval(() => {
    if (muted) return;
    const degree = MELODY[musicStep % MELODY.length];
    const freq = BASE_FREQ * Math.pow(2, degree / 12);
    tone(freq, 0.22, 'triangle', 0.05);
    if (musicStep % 4 === 0) tone(freq / 2, 0.3, 'sine', 0.05);
    musicStep++;
  }, 240);
}

export function stopMusic() {
  if (musicTimer) {
    clearInterval(musicTimer);
    musicTimer = null;
  }
}

// Unlock audio on the first user gesture (browsers require it).
export function unlockAudio() {
  ensureCtx();
}
