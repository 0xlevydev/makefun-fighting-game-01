// EMBER CLASH — tuning constants. One place for every number the fight uses,
// so balance changes never touch the combat code.
export const VIEW_W = 960;
export const VIEW_H = 540;
export const GROUND_Y = 452;
export const GRAVITY = 0.55;
export const WALK_MIN_X = 36;
export const WALK_MAX_X = VIEW_W - 36;

export const MAX_HP = 100;
export const ROUND_TIME = 60;
export const ROUNDS_TO_WIN = 2;
export const METER_MAX = 100;
export const METER_ON_HIT = 9;
export const METER_ON_TAKEN = 5;
export const METER_ON_BLOCK = 3;
export const SPECIAL_COST = 100;

export const FIGHTERS = {
  ember: {
    id: 'ember',
    name: 'EMBER',
    title: 'the Fox-Boxer',
    color: '#ff7a2f',
    dark: '#c24e12',
    trim: '#ffd23f',
    skin: '#e8803a',
    speed: 3.4,
    jumpVel: -11.5,
    width: 46,
    height: 96,
    reach: 0,
  },
  boulder: {
    id: 'boulder',
    name: 'BOULDER',
    title: 'the Stone Badger',
    color: '#7fa8c9',
    dark: '#4a6a86',
    trim: '#d8e6f2',
    skin: '#8ba3b5',
    speed: 2.3,
    jumpVel: -10.2,
    width: 62,
    height: 112,
    reach: 0,
  },
};

export const STAGES = [
  {
    name: 'NIGHT MARKET DOJO',
    skyTop: '#1b1035',
    skyMid: '#3a1c52',
    skyBot: '#6b2d4d',
    floorTop: '#7a4a2b',
    floorBot: '#4a2a18',
    lantern: '#ffb347',
  },
  {
    name: 'ROOFTOP AT DUSK',
    skyTop: '#241a4d',
    skyMid: '#c65a3c',
    skyBot: '#f2a65a',
    floorTop: '#5a5566',
    floorBot: '#332f3d',
    lantern: '#ffd23f',
  },
  {
    name: 'BAMBOO FOREST',
    skyTop: '#0d2b1a',
    skyMid: '#1e4d2e',
    skyBot: '#3f7a4a',
    floorTop: '#4a6b35',
    floorBot: '#243d1c',
    lantern: '#cfe8a8',
  },
];

export const STAGE = STAGES[0];
