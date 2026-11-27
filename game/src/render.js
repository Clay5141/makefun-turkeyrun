// Gobble Dash — render: every pixel is drawn with canvas paths.
// Original art only: a plump brown turkey with a red wattle and a
// fanned tail, a farmer in overalls with a straw hat, and three
// autumn stages — farmyard, cornfield and kitchen — in one palette.

import { CANVAS_W, CANVAS_H, GROUND_Y, ESCAPE_DISTANCE, STAGES } from './config.js';
import { entityBox } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function drawBackground(ctx, stage, world, t) {
  const g = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  g.addColorStop(0, stage.skyTop);
  g.addColorStop(0.55, stage.skyMid);
  g.addColorStop(1, stage.skyBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Low autumn sun.
  ctx.fillStyle = '#fff3b0';
  circle(ctx, 830, 84, 34);
  ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
  circle(ctx, 830, 84, 52);

  // Drifting clouds.
  ctx.fillStyle = 'rgba(255, 250, 235, 0.9)';
  for (const c of world.clouds) {
    ellipse(ctx, c.x, c.y, 46 * c.s, 16 * c.s);
    ellipse(ctx, c.x + 30 * c.s, c.y + 6 * c.s, 34 * c.s, 13 * c.s);
    ellipse(ctx, c.x - 32 * c.s, c.y + 7 * c.s, 30 * c.s, 12 * c.s);
  }

  // Distant barn, trees and corn rows on the horizon.
  drawBarn(ctx, 660 - ((world.distancePx * 0.2) % 1400), 300);
  for (const tr of world.trees) drawTree(ctx, tr.x, GROUND_Y, tr.kind);

  // Ground.
  ctx.fillStyle = stage.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, CANVAS_H - GROUND_Y);
  ctx.fillStyle = stage.groundDark;
  ctx.fillRect(0, GROUND_Y, CANVAS_W, 6);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  for (let i = 0; i < 14; i++) {
    const x = ((i * 137 + world.distancePx * 0.9) % 1000) - 20;
    ctx.fillRect(x, GROUND_Y + 22 + (i % 4) * 16, 26, 4);
  }

  // Kitchen stage: checkered floor tiles at the back wall.
  if (stage === STAGES[2]) {
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let i = 0; i < 12; i++) {
      ctx.fillRect(i * 84, GROUND_Y - 118, 42, 118);
    }
  }
}

function drawBarn(ctx, x, y) {
  ctx.fillStyle = '#a83226';
  ctx.fillRect(x, y, 150, 92);
  ctx.fillStyle = '#7e241a';
  ctx.beginPath();
  ctx.moveTo(x - 8, y);
  ctx.lineTo(x + 75, y - 52);
  ctx.lineTo(x + 158, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.beginPath();
  ctx.moveTo(x + 55, y + 92);
  ctx.lineTo(x + 75, y + 58);
  ctx.lineTo(x + 95, y + 92);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#f7d774';
  ctx.lineWidth = 4;
  ctx.strokeRect(x + 18, y + 18, 30, 30);
}

function drawTree(ctx, x, y, kind) {
  const cols = ['#c96a1e', '#d98a2b', '#b3541e'];
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 5, y - 66, 10, 66);
  ctx.fillStyle = cols[kind];
  circle(ctx, x, y - 84, 30);
  circle(ctx, x - 22, y - 66, 20);
  circle(ctx, x + 22, y - 66, 20);
}

// The turkey: plump body, fanned tail, red wattle, flapping wings.
export function drawTurkey(ctx, t, time) {
  const x = t.x;
  const y = t.y;
  ctx.save();
  if (t.invincible > 0 && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.translate(x, y);
  if (t.sliding) ctx.scale(1.25, 0.62);

  const bob = t.onGround ? Math.sin(t.runPhase) * 2 : 0;
  const wing = t.flap > 0 ? Math.sin(time * 40) * 0.5 : Math.sin(t.runPhase) * 0.22;

  // Tail fan.
  ctx.fillStyle = '#8a5a2b';
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.translate(-22, -26 + bob);
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(0, -18, 7, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -1; i <= 1; i++) {
    ctx.save();
    ctx.translate(-22, -26 + bob);
    ctx.rotate(i * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, -16, 5, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, -24 + bob, 26, 24);
  ctx.fillStyle = '#96602a';
  ellipse(ctx, 4, -20 + bob, 20, 17);

  // Wing.
  ctx.save();
  ctx.translate(-2, -26 + bob);
  ctx.rotate(wing);
  ctx.fillStyle = '#5d3a17';
  ctx.beginPath();
  ctx.ellipse(-6, 0, 15, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Neck and head.
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(16, -52 + bob, 9, 32);
  ctx.fillStyle = '#a06a35';
  circle(ctx, 22, -54 + bob, 11);
  // Beak.
  ctx.fillStyle = '#e8a13a';
  ctx.beginPath();
  ctx.moveTo(30, -56 + bob);
  ctx.lineTo(42, -52 + bob);
  ctx.lineTo(30, -48 + bob);
  ctx.closePath();
  ctx.fill();
  // Wattle.
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(28, -44 + bob, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, 25, -57 + bob, 2.6);
  ctx.fillStyle = '#ffffff';
  circle(ctx, 26, -58 + bob, 1);

  // Legs.
  ctx.strokeStyle = '#e8a13a';
  ctx.lineWidth = 4;
  const step = t.onGround ? Math.sin(t.runPhase) * 8 : 4;
  ctx.beginPath();
  ctx.moveTo(-6, -4 + bob);
  ctx.lineTo(-6 + step, 0);
  ctx.moveTo(8, -4 + bob);
  ctx.lineTo(8 - step, 0);
  ctx.stroke();
  ctx.restore();
}

// The farmer: straw hat, red shirt, blue overalls, chasing hard.
export function drawFarmer(ctx, f, turkeyX, time) {
  const x = turkeyX - f.gap - 30;
  const y = GROUND_Y;
  ctx.save();
  ctx.translate(x, y);
  const run = Math.sin(f.runPhase) * 6;
  const furious = f.mood === 2;

  // Legs.
  ctx.strokeStyle = '#2f4d8f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(-8 + run, 0);
  ctx.moveTo(0, -34);
  ctx.lineTo(8 - run, 0);
  ctx.stroke();

  // Overalls.
  ctx.fillStyle = '#2f4d8f';
  ctx.fillRect(-13, -62, 26, 30);
  // Shirt.
  ctx.fillStyle = furious ? '#c22a1e' : '#d9382b';
  ctx.fillRect(-15, -84, 30, 26);
  // Arms pumping.
  ctx.strokeStyle = '#d9382b';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(12, -80);
  ctx.lineTo(24, -62 - run);
  ctx.moveTo(-12, -80);
  ctx.lineTo(-24, -62 + run);
  ctx.stroke();

  // Head and straw hat.
  ctx.fillStyle = '#f0c08a';
  circle(ctx, 0, -94, 12);
  ctx.fillStyle = '#e8c95a';
  ellipse(ctx, 0, -102, 20, 5);
  ctx.fillStyle = '#d9b23a';
  ctx.fillRect(-10, -116, 20, 12);
  // Moustache.
  ctx.fillStyle = '#5a3a1a';
  ctx.fillRect(-8, -90, 16, 4);
  // Angry eyes.
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, -5, -96, 1.8);
  circle(ctx, 5, -96, 1.8);

  if (f.mood === 1) {
    // Searching: a question mark above his head.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillText('?', 8, -128);
  }
  ctx.restore();
}

function drawFence(ctx, b) {
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(b.x, b.y + 8, b.w, 6);
  ctx.fillRect(b.x, b.y + 26, b.w, 6);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(b.x + 2, b.y, 5, b.h);
  ctx.fillRect(b.x + b.w - 7, b.y, 5, b.h);
}

function drawHaybale(ctx, b) {
  ctx.fillStyle = '#d9a83a';
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2, b.h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a87c1e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, b.w / 2 - 6, b.h / 2 - 6, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMud(ctx, b) {
  ctx.fillStyle = '#6b4423';
  ellipse(ctx, b.x + b.w / 2, b.y + 4, b.w / 2, 8);
  ctx.fillStyle = '#8a5a2b';
  ellipse(ctx, b.x + b.w / 2 - 14, b.y + 3, 14, 4);
  ellipse(ctx, b.x + b.w / 2 + 18, b.y + 5, 10, 3);
}

function drawScarecrow(ctx, b) {
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(b.x + b.w / 2 - 3, b.y + 20, 6, b.h - 20);
  ctx.fillRect(b.x + 2, b.y + 34, b.w - 4, 5);
  ctx.fillStyle = '#3f6fb5';
  ctx.fillRect(b.x + 4, b.y + 26, b.w - 8, 34);
  ctx.fillStyle = '#f0c08a';
  circle(ctx, b.x + b.w / 2, b.y + 12, 11);
  ctx.fillStyle = '#e8c95a';
  ellipse(ctx, b.x + b.w / 2, b.y + 4, 17, 4);
  ctx.fillStyle = '#1a1a1a';
  circle(ctx, b.x + b.w / 2 - 4, b.y + 10, 1.6);
  circle(ctx, b.x + b.w / 2 + 4, b.y + 10, 1.6);
}

function drawHaystack(ctx, b, time) {
  ctx.fillStyle = '#e8c95a';
  ctx.beginPath();
  ctx.moveTo(b.x, b.y + b.h);
  ctx.quadraticCurveTo(b.x + b.w / 2, b.y - 14, b.x + b.w, b.y + b.h);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b8932a';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(b.x + (b.w * i) / 4, b.y + b.h);
    ctx.quadraticCurveTo(b.x + (b.w * i) / 4, b.y + 18, b.x + (b.w * i) / 4 + 8, b.y + 6);
    ctx.stroke();
  }
  // "HIDE!" prompt arrow.
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.fillText('HIDE — press H', b.x - 8, b.y - 12 + Math.sin(time * 4) * 3);
}

function drawOven(ctx, b, time) {
  // A big hot oven with a glowing door and a pie on top.
  ctx.fillStyle = '#3a3a3a';
  rr(ctx, b.x, b.y, b.w, b.h, 6);
  ctx.fill();
  ctx.fillStyle = '#ff7a1a';
  const glow = 0.65 + Math.sin(time * 6) * 0.25;
  ctx.globalAlpha = glow;
  rr(ctx, b.x + 10, b.y + 30, b.w - 20, 34, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#222';
  ctx.fillRect(b.x + 10, b.y + 30, b.w - 20, 4);
  ctx.fillStyle = '#c9a86a';
  rr(ctx, b.x + 14, b.y - 12, b.w - 28, 14, 6);
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  for (let i = 0; i < 3; i++) circle(ctx, b.x + 24 + i * 16, b.y - 5, 3);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('HOT!', b.x + b.w / 2 - 14, b.y + 52);
}

function drawKnife(ctx, b) {
  ctx.save();
  ctx.translate(b.x + b.w / 2, b.y + b.h / 2);
  ctx.rotate(0.12);
  // Blade.
  ctx.fillStyle = '#dfe6ea';
  ctx.beginPath();
  ctx.moveTo(-6, -38);
  ctx.lineTo(6, -38);
  ctx.lineTo(6, 14);
  ctx.lineTo(0, 26);
  ctx.lineTo(-6, 14);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#9aa5ab';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -38);
  ctx.lineTo(0, 22);
  ctx.stroke();
  // Handle.
  ctx.fillStyle = '#4a2c14';
  rr(ctx, -7, 24, 14, 16, 4);
  ctx.fill();
  ctx.restore();
}

function drawCorn(ctx, c, time) {
  const bob = Math.sin(time * 5 + c.id) * 2;
  ctx.save();
  ctx.translate(c.x, c.y + bob);
  ctx.fillStyle = '#3f7a2a';
  ctx.beginPath();
  ctx.ellipse(-8, 0, 5, 12, 0.5, 0, Math.PI * 2);
  ctx.ellipse(8, 0, 5, 12, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f7c531';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a13a';
  ctx.fillRect(-6, -8, 12, 2);
  ctx.fillRect(-6, 0, 12, 2);
  ctx.fillRect(-6, 8, 12, 2);
  ctx.restore();
}

export function drawEntities(ctx, world, time) {
  for (const e of world.entities) {
    const b = entityBox(e);
    if (e.kind === 'fence') drawFence(ctx, b);
    else if (e.kind === 'haybale') drawHaybale(ctx, b);
    else if (e.kind === 'mud') drawMud(ctx, b);
    else if (e.kind === 'scarecrow') drawScarecrow(ctx, b);
    else if (e.kind === 'haystack') drawHaystack(ctx, b, time);
    else if (e.kind === 'oven') drawOven(ctx, b, time);
    else if (e.kind === 'knife') drawKnife(ctx, b);
  }
  for (const c of world.corn) drawCorn(ctx, c, time);
}

export function drawHUD(ctx, game) {
  const { score, distance, lives, dash, stage, farmer, turkey } = game;
  // Top bar.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  rr(ctx, 12, 10, 400, 74, 12);
  ctx.fill();
  ctx.fillStyle = '#f7d774';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SCORE ${score}`, 26, 38);
  ctx.fillStyle = '#fff';
  ctx.font = '16px Georgia, serif';
  ctx.fillText(`${Math.floor(distance)} m  ·  ${stage.name}`, 26, 62);
  // Hearts.
  for (let i = 0; i < 3; i++) {
    const hx = 330 + i * 30;
    const hy = 52;
    ctx.fillStyle = i < lives ? '#d9382b' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 6);
    ctx.bezierCurveTo(hx - 10, hy - 4, hx - 5, hy - 12, hx, hy - 5);
    ctx.bezierCurveTo(hx + 5, hy - 12, hx + 10, hy - 4, hx, hy + 6);
    ctx.fill();
  }
  // Dash meter.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  rr(ctx, 12, 92, 180, 22, 8);
  ctx.fill();
  ctx.fillStyle = turkey.dashing ? '#ff7a1a' : '#7ec850';
  rr(ctx, 16, 96, 172 * (dash / 100), 14, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('DASH (Shift)', 22, 107);

  // Farmer proximity gauge, right side.
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  rr(ctx, CANVAS_W - 212, 10, 200, 74, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('FARMER', CANVAS_W - 198, 30);
  const closeness = 1 - farmer.gap / 230;
  ctx.fillStyle = closeness > 0.7 ? '#d9382b' : closeness > 0.4 ? '#f7a531' : '#7ec850';
  rr(ctx, CANVAS_W - 198, 40, 172 * Math.max(0, Math.min(1, closeness)), 14, 6);
  ctx.fill();
  if (farmer.gap < 78) {
    ctx.fillStyle = '#ff3b2b';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText("HE'S CLOSE!", CANVAS_W - 198, 72);
  } else {
    ctx.fillStyle = '#cfe8a8';
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Keep running!', CANVAS_W - 198, 72);
  }

  // Escape progress bar along the bottom.
  const prog = Math.min(1, distance / ESCAPE_DISTANCE);
  ctx.fillStyle = 'rgba(43, 26, 18, 0.72)';
  rr(ctx, 220, CANVAS_H - 26, CANVAS_W - 440, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  rr(ctx, 222, CANVAS_H - 24, (CANVAS_W - 444) * prog, 10, 5);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('🌲 THE WOODS — FREEDOM', CANVAS_W / 2 - 78, CANVAS_H - 32);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.82)';
  rr(ctx, x, y, w, h, 18);
  ctx.fill();
  ctx.strokeStyle = '#f7d774';
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 18);
  ctx.stroke();
}

export function drawTitle(ctx, time, best) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 130, 62, 700, 416);

  ctx.fillStyle = '#f7d774';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GOBBLE DASH', CANVAS_W / 2, 140);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The Great Turkey Escape', CANVAS_W / 2, 176);

  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Thanksgiving is coming. The farmer wants you for dinner.', CANVAS_W / 2, 214);
  ctx.fillText('Run from the farmyard, through the cornfield, past the hot', CANVAS_W / 2, 240);
  ctx.fillText('kitchen — and reach the woods to stay a free turkey!', CANVAS_W / 2, 266);

  ctx.fillStyle = '#7ec850';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('↑ / W / SPACE jump    ↓ / S slide    SHIFT dash    H hide in hay', CANVAS_W / 2, 306);
  ctx.fillStyle = '#fff';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Mouse: click to jump · hold screen edges to slow down / speed up', CANVAS_W / 2, 332);
  ctx.fillText('Grab corn for points. Dodge fences, knives and the hot oven.', CANVAS_W / 2, 356);

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff7a1a';
  rr(ctx, CANVAS_W / 2 - 130, 384, 260, 52, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('▶  START THE ESCAPE', CANVAS_W / 2, 419);

  ctx.fillStyle = '#cfe8a8';
  ctx.font = '14px Georgia, serif';
  if (best > 0) ctx.fillText(`Best score: ${best}`, CANVAS_W / 2, 462);
  ctx.textAlign = 'left';
}

export function drawEnd(ctx, game, time) {
  const won = game.result === 'escaped';
  ctx.fillStyle = won ? 'rgba(31, 74, 26, 0.55)' : 'rgba(60, 10, 8, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  panel(ctx, 180, 80, 600, 380);

  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#7ec850' : '#ff6a4d';
  ctx.font = 'bold 48px Georgia, serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', CANVAS_W / 2, 160);
  ctx.fillStyle = '#fff';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(
    won
      ? 'You made it to the woods. No Thanksgiving dinner tonight!'
      : 'The farmer got you... but a turkey never gives up. Gobble again!',
    CANVAS_W / 2, 198,
  );

  ctx.fillStyle = '#f7d774';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(`SCORE  ${game.score}`, CANVAS_W / 2, 252);
  ctx.fillStyle = '#fff';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Distance: ${Math.floor(game.distance)} m   ·   Corn: ${game.cornCount}   ·   Best: ${game.best}`, CANVAS_W / 2, 286);

  const pulse = 0.75 + Math.sin(time * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ff7a1a';
  rr(ctx, CANVAS_W / 2 - 110, 320, 220, 52, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('↻  RUN AGAIN', CANVAS_W / 2, 354);

  ctx.fillStyle = '#cfe8a8';
  ctx.font = '14px Georgia, serif';
  ctx.fillText('Press Enter or click the button to run again', CANVAS_W / 2, 420);
  ctx.textAlign = 'left';
}

export function drawPaused(ctx) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.5)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSED', CANVAS_W / 2, CANVAS_H / 2);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Press P to resume', CANVAS_W / 2, CANVAS_H / 2 + 34);
  ctx.textAlign = 'left';
}
