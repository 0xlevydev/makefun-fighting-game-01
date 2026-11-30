// Deterministic staged scenes for the dossier screenshots.
// Each ?shot= scene sets up one readable moment, then raises __shotReady.
import { mulberry32 } from './random.js';
import { makeFighter, startAttack } from './fighter.js';
import { GROUND_Y, VIEW_W } from './config.js';

function place(g, p1x, p2x, p1hp, p2hp, p1meter, p2meter, p1rounds, p2rounds) {
  const [p1, p2] = g.fighters;
  p1.x = p1x;
  p2.x = p2x;
  p1.side = 1;
  p2.side = -1;
  p1.hp = p1hp;
  p2.hp = p2hp;
  p1.meter = p1meter;
  p2.meter = p2meter;
  p1.roundsWon = p1rounds;
  p2.roundsWon = p2rounds;
  p1.state = 'idle';
  p2.state = 'idle';
  p1.stateT = 0;
  p2.stateT = 0;
  p1.y = GROUND_Y;
  p2.y = GROUND_Y;
}

export function applyShot(g, shot, seed) {
  const rng = mulberry32(seed || 1);
  g.rng = rng;
  g.mode = 'fight';
  g.timer = 60;
  g.round = 1;
  g.hitstop = 0;
  g.slowmo = 0;
  g.sparks = [];
  g.projectiles = [];
  g.combo = { owner: -1, count: 0, t: 0 };
  if (shot === 'start') {
    g.mode = 'title';
    g.stage = 0;
    place(g, 300, 660, 100, 100, 0, 0, 0, 0);
    g.fighters[0].state = 'idle';
    g.fighters[1].state = 'idle';
  } else if (shot === 'fight') {
    g.mode = 'fight';
    g.stage = 0;
    g.timer = 47;
    place(g, 430, 540, 78, 64, 45, 30, 0, 0);
    // Ember mid-punch, sparks on Boulder's guard.
    startAttack(g.fighters[0], 'punch');
    g.fighters[0].stateT = 6;
    g.fighters[1].state = 'hit';
    g.fighters[1].stateT = 3;
    g.sparks.push({ x: 520, y: 380, angle: 0.4, size: 14, t: 0, max: 12, color: '#ffd23f' });
    g.sparks.push({ x: 534, y: 396, angle: 1.9, size: 10, t: 0, max: 12, color: '#ffffff' });
  } else if (shot === 'special') {
    g.mode = 'fight';
    g.timer = 32;
    g.round = 2;
    g.stage = 1; // Rooftop at dusk, so the dossier shows a second arena.
    g.combo = { owner: 0, count: 3, t: 60 }; // Live x3 combo in the HUD.
    place(g, 300, 660, 55, 82, 0, 100, 1, 0);
    // Ember's fireball halfway across the stage, Boulder bracing.
    g.projectiles.push({ kind: 'fireball', x: 480, y: 380, vx: 7, owner: 0, damage: 14 });
    g.fighters[0].state = 'special';
    g.fighters[0].stateT = 18;
    g.fighters[0].attackId = 'special';
    g.fighters[1].state = 'block';
    g.fighters[1].blocking = true;
    g.sparks.push({ x: 470, y: 372, angle: 0.8, size: 12, t: 0, max: 12, color: '#ff7a2f' });
  } else if (shot === 'ko') {
    g.mode = 'ko';
    g.timer = 12;
    g.round = 2;
    g.stage = 2; // Bamboo forest, so the dossier shows the third arena.
    place(g, 380, 580, 41, 0, 60, 20, 1, 1);
    g.fighters[1].state = 'ko';
    g.fighters[1].stateT = 20;
    g.fighters[0].state = 'idle';
    g.koSub = 'EMBER takes round 2 — match point!';
    g.sparks.push({ x: 580, y: 400, angle: 0.2, size: 16, t: 0, max: 14, color: '#ffd23f' });
    g.sparks.push({ x: 600, y: 420, angle: 2.4, size: 12, t: 0, max: 14, color: '#ff4d4d' });
  }
  // Keep the frame count out of the staged scenes: freeze time so the render
  // is identical on every load.
  g.frozen = true;
  window.__shotReady = true;
}
