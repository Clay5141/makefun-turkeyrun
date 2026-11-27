// Gobble Dash — screenshot states: deterministic scenes for the
// entry's screenshots, driven by ?shot=title|play|kitchen|end.
// Each one stages the game at a fixed moment so the screenshots are
// real renders of the game's own code, taken in a browser.

import { GROUND_Y, stageFor } from './config.js';

function seededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function applyShot(game, shot) {
  const rand = seededRand(20261127);
  if (shot === 'title') {
    game.state = 'title';
    game.world.distance = 0;
    game.world.distancePx = 0;
    game.world.entities = [
      { id: 1, kind: 'fence', x: 620, y: GROUND_Y - 46, w: 26, h: 46, hit: false, passed: false, vy: 0, seed: 0.1 },
      { id: 2, kind: 'haybale', x: 800, y: GROUND_Y - 52, w: 64, h: 52, hit: false, passed: false, vy: 0, seed: 0.2 },
    ];
    game.world.corn = [
      { id: 3, kind: 'corn', x: 520, y: GROUND_Y - 90, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.3 },
      { id: 4, kind: 'corn', x: 564, y: GROUND_Y - 110, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.4 },
    ];
    game.world.clouds = [
      { x: 200, y: 60, s: 1 },
      { x: 520, y: 110, s: 0.8 },
      { x: 820, y: 50, s: 1.1 },
    ];
    game.world.trees = [
      { x: 120, kind: 0 },
      { x: 420, kind: 1 },
      { x: 900, kind: 2 },
    ];
    game.farmer.gap = 150;
    game.turkey.runPhase = 1.2;
    game.score = 0;
  } else if (shot === 'play') {
    game.state = 'play';
    game.world.distance = 231;
    game.world.distancePx = 231 * 24;
    game.world.entities = [
      { id: 1, kind: 'fence', x: 640, y: GROUND_Y - 46, w: 26, h: 46, hit: false, passed: false, vy: 0, seed: 0.1 },
      { id: 2, kind: 'haybale', x: 830, y: GROUND_Y - 52, w: 64, h: 52, hit: false, passed: false, vy: 0, seed: 0.2 },
      { id: 3, kind: 'scarecrow', x: 480, y: GROUND_Y - 92, w: 40, h: 92, hit: false, passed: false, vy: 0, seed: 0.3 },
    ];
    game.world.corn = [
      { id: 4, kind: 'corn', x: 400, y: GROUND_Y - 46, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.4 },
      { id: 5, kind: 'corn', x: 444, y: GROUND_Y - 46, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.5 },
      { id: 6, kind: 'corn', x: 488, y: GROUND_Y - 46, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.6 },
    ];
    game.world.clouds = [
      { x: 180, y: 70, s: 1 },
      { x: 620, y: 120, s: 0.7 },
    ];
    game.world.trees = [
      { x: 90, kind: 1 },
      { x: 700, kind: 0 },
    ];
    game.farmer.gap = 64;
    game.turkey.y = GROUND_Y - 40;
    game.turkey.onGround = false;
    game.turkey.vy = -200;
    game.score = 1250;
    game.distance = 231;
    game.cornCount = 14;
    game.lives = 2;
    game.stage = stageFor(231);
    game.turkey.dash = 62;
  } else if (shot === 'kitchen') {
    game.state = 'play';
    game.world.distance = 1187;
    game.world.distancePx = 1187 * 24;
    game.world.entities = [
      { id: 1, kind: 'oven', x: 600, y: GROUND_Y - 84, w: 76, h: 84, hit: false, passed: false, vy: 0, seed: 0.1 },
      { id: 2, kind: 'knife', x: 760, y: 120, w: 26, h: 78, hit: false, passed: false, vy: 300, seed: 0.2 },
      { id: 3, kind: 'fence', x: 900, y: GROUND_Y - 46, w: 26, h: 46, hit: false, passed: false, vy: 0, seed: 0.3 },
    ];
    game.world.corn = [
      { id: 4, kind: 'corn', x: 420, y: GROUND_Y - 46, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.4 },
      { id: 5, kind: 'corn', x: 464, y: GROUND_Y - 46, w: 24, h: 24, hit: false, passed: false, vy: 0, seed: 0.5 },
    ];
    game.world.clouds = [];
    game.world.trees = [];
    game.farmer.gap = 48;
    game.turkey.y = GROUND_Y;
    game.turkey.onGround = true;
    game.score = 8430;
    game.distance = 1187;
    game.cornCount = 38;
    game.lives = 1;
    game.stage = stageFor(1187);
    game.turkey.dash = 88;
  } else if (shot === 'end') {
    game.state = 'end';
    game.result = 'escaped';
    game.score = 9640;
    game.distance = 1500;
    game.cornCount = 41;
    game.best = 9640;
    game.world.distance = 1500;
    game.world.distancePx = 1500 * 24;
    game.world.entities = [];
    game.world.corn = [];
    game.world.clouds = [{ x: 300, y: 70, s: 1 }];
    game.world.trees = [
      { x: 120, kind: 0 },
      { x: 420, kind: 2 },
      { x: 760, kind: 1 },
      { x: 900, kind: 0 },
    ];
    game.farmer.gap = 320;
    game.turkey.y = GROUND_Y;
    game.turkey.onGround = true;
  }
  return game;
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot');
}
