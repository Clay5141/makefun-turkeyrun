// Gobble Dash — main: the game loop and the state machine.
// States: title → play → end (escaped or caught), with pause.
// Owns the score, the lives, the farmer catch, the escape win, and
// the wiring between input, world, turkey, audio and render.

import {
  CANVAS_W, CANVAS_H, GROUND_Y, BASE_SPEED, MAX_SPEED, SCORE_CORN,
  SCORE_METER, SCORE_ESCAPE_BONUS, START_LIVES, stageFor, ESCAPE_DISTANCE,
} from './config.js';
import { createInput } from './input.js';
import {
  createTurkey, createFarmer, updateTurkey, updateFarmer,
  turkeySpeedBonus, stumbleTurkey, hideTurkey,
} from './turkey.js';
import { createWorld, updateWorld, escaped } from './world.js';
import {
  drawBackground, drawTurkey, drawFarmer, drawEntities,
  drawHUD, drawTitle, drawEnd, drawPaused,
} from './render.js';
import * as sfx from './audio.js';
import { applyShot, shotFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

const game = {
  state: 'title',
  result: null,
  score: 0,
  distance: 0,
  cornCount: 0,
  lives: START_LIVES,
  best: 0,
  paused: false,
  turkey: createTurkey(),
  farmer: createFarmer(),
  world: createWorld(),
  stage: stageFor(0),
  time: 0,
  lastTs: 0,
  flash: 0,
  shake: 0,
  hidePrompt: 0,
};
// Debug handle for automated play-testing (read-only state peek).
window.__gobbleDash = game;

function resetRun() {
  game.turkey = createTurkey();
  game.farmer = createFarmer();
  game.world = createWorld();
  game.stage = stageFor(0);
  game.score = 0;
  game.distance = 0;
  game.cornCount = 0;
  game.lives = START_LIVES;
  game.result = null;
  game.flash = 0;
  game.shake = 0;
  game.hidePrompt = 0;
  game.state = 'play';
  sfx.startMusic();
}

function endRun(result) {
  game.result = result;
  game.state = 'end';
  sfx.stopMusic();
  if (result === 'escaped') {
    game.score += SCORE_ESCAPE_BONUS;
    sfx.playWin();
  } else {
    sfx.playCaught();
  }
  if (game.score > game.best) game.best = game.score;
}

function startIfClicked(click) {
  if (!click) return false;
  if (game.state === 'title') {
    if (click.x > 350 && click.x < 610 && click.y > 384 && click.y < 436) {
      sfx.unlockAudio();
      sfx.playGobble();
      resetRun();
      return true;
    }
  } else if (game.state === 'end') {
    if (click.x > 370 && click.x < 590 && click.y > 320 && click.y < 372) {
      sfx.unlockAudio();
      sfx.playGobble();
      resetRun();
      return true;
    }
  }
  return false;
}

function update(dt) {
  game.time += dt;
  game.flash = Math.max(0, game.flash - dt * 2);
  game.shake = Math.max(0, game.shake - dt * 30);
  game.hidePrompt = Math.max(0, game.hidePrompt - dt);

  if (input.mutePressed()) sfx.setMuted(!sfx.isMuted());

  const click = input.click();
  if (game.state === 'title') {
    startIfClicked(click);
    if (input.confirmPressed()) {
      sfx.unlockAudio();
      sfx.playGobble();
      resetRun();
    }
    // Idle animation on the title screen.
    game.turkey.runPhase += dt * 6;
    game.farmer.runPhase += dt * 6;
    return;
  }

  if (game.state === 'end') {
    startIfClicked(click);
    if (input.confirmPressed()) {
      sfx.unlockAudio();
      sfx.playGobble();
      resetRun();
    }
    return;
  }

  // Playing.
  if (input.pausePressed()) {
    game.paused = !game.paused;
    if (game.paused) sfx.stopMusic();
    else sfx.startMusic();
  }
  if (game.paused) return;

  const speed = Math.min(
    MAX_SPEED,
    game.stage.speed + turkeySpeedBonus(game.turkey, input),
  );

  // Mouse click in the upper half jumps (only from the ground);
  // clicking a haystack prompt hides.
  if (click) {
    if (game.hidePrompt > 0 && click.y < 400) {
      hideTurkey(game.turkey, 2.2);
      sfx.playHide();
    } else if (click.y < 380 && game.turkey.onGround) {
      game.turkey.vy = -880;
      game.turkey.onGround = false;
      sfx.playJump();
    }
  }

  const ev = updateTurkey(game.turkey, input, dt, speed);
  if (ev === 'jump') sfx.playJump();
  if (ev === 'dash') sfx.playDash();

  const events = { hit: false, corn: 0, stumble: false, stage: false, cleared: false, hideNear: false };
  updateWorld(game.world, game.turkey, dt, speed, Math.random, events);
  game.distance = game.world.distance;
  game.stage = stageFor(game.distance);

  if (events.stage) sfx.playStage();
  if (events.cleared) game.score += 5;
  if (events.corn) {
    game.cornCount += events.corn;
    game.score += events.corn * SCORE_CORN;
    sfx.playPickup();
  }
  if (events.hideNear) {
    game.hidePrompt = 2.5;
    if (input.hidePressed()) {
      hideTurkey(game.turkey, 2.2);
      sfx.playHide();
    }
  } else if (input.hidePressed() && game.hidePrompt > 0) {
    hideTurkey(game.turkey, 2.2);
    sfx.playHide();
  }

  const stumble = events.stumble || events.hit;
  if (events.hit && game.turkey.invincible <= 0) {
    game.lives -= 1;
    game.flash = 1;
    game.shake = 10;
    sfx.playHit();
    stumbleTurkey(game.turkey, game.farmer);
    if (game.lives <= 0) {
      endRun('caught');
      return;
    }
  } else if (events.stumble) {
    // Mud only slows the turkey and lets the farmer gain.
    game.farmer.gap = Math.max(30, game.farmer.gap - 24);
  }

  const caught = updateFarmer(game.farmer, game.turkey, dt, speed, game.world.stageIndex, stumble);
  if (caught) {
    endRun('caught');
    return;
  }

  game.score += Math.floor(speed * dt * SCORE_METER / 24);
  if (escaped(game.world)) endRun('escaped');
}

function render() {
  ctx.save();
  if (game.shake > 0) {
    ctx.translate((Math.random() - 0.5) * game.shake, (Math.random() - 0.5) * game.shake);
  }
  const stage = game.stage;
  drawBackground(ctx, stage, game.world, game.time);
  drawEntities(ctx, game.world, game.time);
  if (game.turkey.hidden) {
    // The turkey is tucked inside the haystack: draw a rustling pile.
    ctx.fillStyle = '#e8c95a';
    ctx.beginPath();
    ctx.moveTo(game.turkey.x - 30, GROUND_Y);
    ctx.quadraticCurveTo(game.turkey.x, GROUND_Y - 70 + Math.sin(game.time * 8) * 3, game.turkey.x + 40, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('shhh...', game.turkey.x - 10, GROUND_Y - 78);
  } else {
    drawTurkey(ctx, game.turkey, game.time);
  }
  drawFarmer(ctx, game.farmer, game.turkey.x, game.time);

  if (game.state === 'play') {
    drawHUD(ctx, {
      score: game.score,
      distance: game.distance,
      lives: game.lives,
      dash: game.turkey.dash,
      stage: game.stage,
      farmer: game.farmer,
      turkey: game.turkey,
    });
    if (game.hidePrompt > 0 && !game.turkey.hidden) {
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 18px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press H (or click) to HIDE in the hay!', CANVAS_W / 2, 130);
      ctx.textAlign = 'left';
    }
  } else if (game.state === 'title') {
    drawTitle(ctx, game.time, game.best);
  } else if (game.state === 'end') {
    drawEnd(ctx, game, game.time);
  }
  if (game.paused) drawPaused(ctx);
  if (game.flash > 0) {
    ctx.fillStyle = `rgba(217, 56, 43, ${game.flash * 0.35})`;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  }
  ctx.restore();
}

function frame(ts) {
  const dt = Math.min(0.05, (ts - game.lastTs) / 1000 || 0.016);
  game.lastTs = ts;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

// A ?shot= query stages a fixed scene for screenshots and freezes it
// (no loop updates beyond the title idle animation).
const shot = shotFromUrl();
if (shot) {
  applyShot(game, shot);
  if (shot === 'play' || shot === 'kitchen') {
    // Freeze the action mid-run: render one frame and stop.
    game.lastTs = performance.now();
    render();
  } else {
    requestAnimationFrame(frame);
  }
} else {
  requestAnimationFrame(frame);
}
