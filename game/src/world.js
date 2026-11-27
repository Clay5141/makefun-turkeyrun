// Gobble Dash — the world: spawning, scrolling, collisions.
// Obstacles, corn and haystacks spawn ahead of the turkey and scroll
// left. Each kind has its own shape, its own dodge (jump, slide or
// hide) and its own cost when hit. The kitchen adds the oven's hot
// floor and the carving knife dropping from above.

import { GROUND_Y, stageFor, stageIndexFor, ESCAPE_DISTANCE } from './config.js';

let nextId = 1;

function makeEntity(kind, x, y, w, h) {
  return { id: nextId++, kind, x, y, w, h, hit: false, passed: false, vy: 0, seed: Math.random() };
}

export function createWorld() {
  return {
    distance: 0,
    distancePx: 0,
    entities: [],
    spawnIn: 420,
    corn: [],
    clouds: [],
    trees: [],
    stageIndex: 0,
  };
}

function pickObstacle(stage, rand) {
  const list = stage.obstacles;
  return list[Math.floor(rand() * list.length)];
}

function spawnObstacle(world, stage, rand) {
  const kind = pickObstacle(stage, rand);
  const x = 1020 + rand() * 120;
  if (kind === 'fence') {
    world.entities.push(makeEntity('fence', x, GROUND_Y - 46, 26, 46));
  } else if (kind === 'haybale') {
    world.entities.push(makeEntity('haybale', x, GROUND_Y - 52, 64, 52));
  } else if (kind === 'mud') {
    world.entities.push(makeEntity('mud', x, GROUND_Y - 6, 96, 10));
  } else if (kind === 'scarecrow') {
    world.entities.push(makeEntity('scarecrow', x, GROUND_Y - 92, 40, 92));
  } else if (kind === 'haystack') {
    world.entities.push(makeEntity('haystack', x, GROUND_Y - 78, 84, 78));
  } else if (kind === 'oven') {
    world.entities.push(makeEntity('oven', x, GROUND_Y - 84, 76, 84));
  } else if (kind === 'knife') {
    const knife = makeEntity('knife', x, -60, 26, 78);
    knife.vy = 0;
    world.entities.push(knife);
  }
}

function spawnCorn(world, rand) {
  const n = 3 + Math.floor(rand() * 3);
  const baseX = 1000 + rand() * 200;
  const arc = rand() > 0.45;
  for (let i = 0; i < n; i++) {
    const y = arc ? GROUND_Y - 78 - Math.sin((i / (n - 1)) * Math.PI) * 66 : GROUND_Y - 46;
    world.corn.push(makeEntity('corn', baseX + i * 44, y, 24, 24));
  }
}

// Advance the world by dt seconds. Returns events for sound hooks:
// { hit, corn, hide, stage }.
export function updateWorld(world, turkey, dt, speed, rand, events) {
  const stage = stageFor(world.distance);
  const idx = stageIndexFor(world.distance);
  if (idx !== world.stageIndex) {
    world.stageIndex = idx;
    events.stage = true;
  }

  const scroll = speed * dt;
  world.distancePx += scroll;
  world.distance = world.distancePx / 24;

  world.spawnIn -= scroll;
  if (world.spawnIn <= 0) {
    spawnObstacle(world, stage, rand);
    if (rand() < stage.cornChance) spawnCorn(world, rand);
    world.spawnIn = stage.spawnMin + rand() * (stage.spawnMax - stage.spawnMin);
  }

  // Parallax scenery.
  if (world.clouds.length < 5) {
    world.clouds.push({ x: 1000 + rand() * 400, y: 40 + rand() * 90, s: 0.6 + rand() * 0.9 });
  }
  if (world.trees.length < 4) {
    world.trees.push({ x: 1000 + rand() * 500, kind: Math.floor(rand() * 3) });
  }
  for (const c of world.clouds) c.x -= scroll * 0.12;
  for (const t of world.trees) t.x -= scroll * 0.5;
  world.clouds = world.clouds.filter((c) => c.x > -160);
  world.trees = world.trees.filter((t) => t.x > -120);

  // Move entities; knives fall when the turkey is under them.
  for (const e of world.entities) {
    e.x -= scroll;
    if (e.kind === 'knife') {
      if (e.vy === 0 && e.x < turkey.x + 90 && e.x > turkey.x - 40) e.vy = 900;
      if (e.vy > 0) {
        e.y += e.vy * dt;
        if (e.y > GROUND_Y - e.h) {
          e.y = GROUND_Y - e.h;
          e.vy = -1; // stuck in the ground, harmless now
        }
      }
    }
  }
  for (const c of world.corn) c.x -= scroll;
  world.entities = world.entities.filter((e) => e.x > -160);
  world.corn = world.corn.filter((c) => c.x > -60);

  if (turkey.hidden) return events;

  // Collisions with the turkey's body box.
  const tb = turkeyBox(turkey);
  for (const e of world.entities) {
    if (e.hit || e.passed) continue;
    const eb = entityBox(e);
    if (overlaps(tb, eb)) {
      if (e.kind === 'mud') {
        e.hit = true;
        events.stumble = true;
      } else if (e.kind === 'haystack') {
        // A haystack is a hiding place, not a hazard: running into
        // it while pressing H (or clicking it) hides the turkey.
        e.passed = true;
        events.hideNear = true;
      } else {
        e.hit = true;
        events.hit = true;
      }
    } else if (e.x + e.w < turkey.x) {
      e.passed = true;
      if (e.kind !== 'mud' && e.kind !== 'haystack') events.cleared = true;
    }
  }

  for (const c of world.corn) {
    if (!c.hit && overlaps(tb, { x: c.x - 6, y: c.y - 6, w: 36, h: 36 })) {
      c.hit = true;
      events.corn = (events.corn || 0) + 1;
    }
  }
  world.corn = world.corn.filter((c) => !c.hit);
  return events;
}

export function turkeyBox(t) {
  if (t.sliding) return { x: t.x - 8, y: t.y - 24, w: 64, h: 26 };
  return { x: t.x - 4, y: t.y - 48, w: 52, h: 50 };
}

export function entityBox(e) {
  if (e.kind === 'fence') return { x: e.x + 4, y: e.y + 6, w: e.w - 8, h: e.h - 6 };
  if (e.kind === 'haybale') return { x: e.x + 4, y: e.y + 8, w: e.w - 8, h: e.h - 8 };
  if (e.kind === 'scarecrow') return { x: e.x + 8, y: e.y + 10, w: e.w - 16, h: e.h - 10 };
  if (e.kind === 'oven') return { x: e.x + 4, y: e.y + 8, w: e.w - 8, h: e.h - 8 };
  if (e.kind === 'knife') return { x: e.x + 5, y: e.y + 4, w: e.w - 10, h: e.h - 4 };
  if (e.kind === 'haystack') return { x: e.x + 6, y: e.y + 10, w: e.w - 12, h: e.h - 10 };
  return { x: e.x, y: e.y, w: e.w, h: e.h };
}

export function overlaps(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function escaped(world) {
  return world.distance >= ESCAPE_DISTANCE;
}
