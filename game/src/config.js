// Gobble Dash — configuration: canvas, physics, stages, scoring.
// One job: every tunable number lives here so the rest of the game
// reads it instead of hiding magic numbers.

export const CANVAS_W = 960;
export const CANVAS_H = 540;
export const GROUND_Y = 452;
export const GRAVITY = 2400;
export const JUMP_VELOCITY = -880;
export const BASE_SPEED = 300;
export const MAX_SPEED = 470;
export const PLAYER_X = 210;
export const ESCAPE_DISTANCE = 1500;
export const START_LIVES = 3;
export const DASH_MAX = 100;
export const DASH_DRAIN = 55;
export const DASH_REGEN = 22;
export const DASH_BOOST = 190;

// How far behind the turkey the farmer starts (pixels of gap).
export const FARMER_START_GAP = 195;
// Gap at which the farmer grabs the turkey.
export const FARMER_CATCH_GAP = 26;
// Gap at which the "HE'S CLOSE!" warning shows.
export const FARMER_WARN_GAP = 78;

// Score values.
export const SCORE_CORN = 10;
export const SCORE_METER = 1;
export const SCORE_ESCAPE_BONUS = 500;

// Three stages of the escape: farmyard, cornfield, kitchen.
// Each stage tunes the scroll speed, the spawn gaps and the
// obstacle and hazard sets, so the run gets harder as the turkey
// runs from the yard toward the house.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    sub: 'Dawn breaks. The farmer is coming — RUN!',
    from: 0,
    to: 400,
    speed: 300,
    skyTop: '#f9b233',
    skyMid: '#f7d774',
    skyBot: '#e89b4c',
    ground: '#b5772f',
    groundDark: '#96601f',
    spawnMin: 300,
    spawnMax: 560,
    obstacles: ['fence', 'haybale', 'mud'],
    cornChance: 0.42,
  },
  {
    name: 'THE CORNFIELD',
    sub: 'Tall corn, tall trouble. Hide in the haystacks!',
    from: 400,
    to: 900,
    speed: 350,
    skyTop: '#f08c1e',
    skyMid: '#f6c453',
    skyBot: '#d97b2b',
    ground: '#a86e28',
    groundDark: '#86571d',
    spawnMin: 260,
    spawnMax: 480,
    obstacles: ['fence', 'haybale', 'mud', 'scarecrow', 'haystack'],
    cornChance: 0.5,
  },
  {
    name: 'THE KITCHEN',
    sub: 'The oven is hot and the knife is out. Almost free!',
    from: 900,
    to: ESCAPE_DISTANCE,
    speed: 400,
    skyTop: '#8a4a2a',
    skyMid: '#c97b3d',
    skyBot: '#a85a28',
    ground: '#7d4a22',
    groundDark: '#5f3718',
    spawnMin: 230,
    spawnMax: 420,
    obstacles: ['fence', 'oven', 'knife', 'mud', 'haystack'],
    cornChance: 0.38,
  },
];

export function stageFor(distance) {
  for (const stage of STAGES) {
    if (distance < stage.to) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}
