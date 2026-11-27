// Gobble Dash — the turkey and the farmer.
// The turkey runs, jumps, slides, dashes and hides. The farmer is a
// gap behind it: every stumble lets him close in, every clean stretch
// and every dash opens the gap again. When the gap hits zero, dinner
// is served — for the farmer.

import {
  GRAVITY, JUMP_VELOCITY, PLAYER_X, GROUND_Y, DASH_MAX, DASH_DRAIN,
  DASH_REGEN, DASH_BOOST, FARMER_START_GAP, FARMER_CATCH_GAP,
} from './config.js';

export function createTurkey() {
  return {
    x: PLAYER_X,
    y: GROUND_Y,
    w: 56,
    h: 52,
    vy: 0,
    onGround: true,
    sliding: false,
    hidden: false,
    hideTimer: 0,
    dash: DASH_MAX,
    dashing: false,
    invincible: 0,
    runPhase: 0,
    flap: 0,
  };
}

export function createFarmer() {
  return {
    gap: FARMER_START_GAP,
    runPhase: 0,
    // 0 = chasing, 1 = searching (turkey hidden), 2 = furious (close)
    mood: 0,
    searchTimer: 0,
  };
}

// Returns 'jump' | 'dash' | null for sound hooks.
export function updateTurkey(t, input, dt, speed) {
  let event = null;
  t.invincible = Math.max(0, t.invincible - dt);

  if (t.hidden) {
    t.hideTimer -= dt;
    if (t.hideTimer <= 0) t.hidden = false;
    return event;
  }

  t.sliding = input.down && t.onGround;

  if (input.jumpPressed() && t.onGround) {
    t.vy = JUMP_VELOCITY;
    t.onGround = false;
    t.flap = 0.25;
    event = 'jump';
  }

  t.vy += GRAVITY * dt;
  t.y += t.vy * dt;
  if (t.y >= GROUND_Y) {
    t.y = GROUND_Y;
    t.vy = 0;
    t.onGround = true;
  }
  t.flap = Math.max(0, t.flap - dt);

  t.dashing = false;
  if (input.dash && t.dash > 0 && t.onGround) {
    t.dashing = true;
    t.dash = Math.max(0, t.dash - DASH_DRAIN * dt);
    if (t.dash === 0) event = event || 'dash';
  } else {
    t.dash = Math.min(DASH_MAX, t.dash + DASH_REGEN * dt);
  }

  t.runPhase += dt * (t.dashing ? 22 : 13);
  return event;
}

export function turkeySpeedBonus(t, input) {
  let bonus = 0;
  if (t.dashing) bonus += DASH_BOOST;
  if (input.left || input.mouseLeft) bonus -= 90;
  if (input.right || input.mouseRight) bonus += 40;
  return bonus;
}

// The farmer closes in at a base rate that grows with the stage,
// faster when the turkey is slow or stumbling, slower while the
// turkey dashes. Returns true when the farmer catches the turkey.
export function updateFarmer(f, t, dt, speed, stageIndex, stumble) {
  f.runPhase += dt * 11;
  if (t.hidden) {
    f.mood = 1;
    f.searchTimer += dt;
    // While the turkey hides, the farmer wanders and loses ground.
    f.gap = Math.min(FARMER_START_GAP + 60, f.gap + 26 * dt);
    return false;
  }
  f.mood = f.gap < 80 ? 2 : 0;
  const baseClose = 4 + stageIndex * 4;
  let close = baseClose;
  if (t.dashing) close -= 26;
  if (stumble) close += 34;
  // The turkey's own speed is the real escape: faster than the stage
  // speed means the gap opens, slower means the farmer gains.
  close -= (speed - 300) * 0.05;
  f.gap -= close * dt;
  if (f.gap < 0) f.gap = 0;
  return f.gap <= FARMER_CATCH_GAP;
}

export function stumbleTurkey(t, f) {
  // A hit knocks the turkey back and lets the farmer surge forward.
  t.invincible = 1.2;
  f.gap = Math.max(FARMER_CATCH_GAP + 4, f.gap - 52);
}

export function hideTurkey(t, seconds) {
  t.hidden = true;
  t.hideTimer = seconds;
  t.y = GROUND_Y;
  t.vy = 0;
}
