// EMBER CLASH — game loop, combat resolution, rounds and timer.
// Two fighters, one screen: hits stop the action for a frame, blocks chip,
// specials fly, and the first to two rounds takes the match.
import { VIEW_W, VIEW_H, GROUND_Y, ROUND_TIME, ROUNDS_TO_WIN, METER_MAX, SPECIAL_COST } from './config.js';
import { mulberry32 } from './random.js';
import { makeFighter, resetFighter, stepFighter, attackActive, attackReachX, takeHit, startAttack } from './fighter.js';
import { moveFor } from './moves.js';
import { makeInput, cpuInput } from './input.js';
import { makeAudio } from './audio.js';
import { render } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W;
canvas.height = VIEW_H;

const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 1);

export const game = {
  mode: 'title',
  round: 1,
  timer: ROUND_TIME,
  timerAcc: 0,
  fighters: [makeFighter('ember', 1, 340), makeFighter('boulder', -1, 620)],
  sparks: [],
  projectiles: [],
  hitstop: 0,
  slowmo: 0,
  slowmoT: 0,
  roundBanner: '',
  roundSub: '',
  koSub: '',
  introT: 0,
  endT: 0,
  frozen: false,
  stage: 0,
  // Combo: consecutive melee hits by one fighter inside a 90-frame window.
  // Each hit past the first adds +1 damage (capped at +4). A whiff, a
  // blocked hit or a lapsed window resets it.
  combo: { owner: -1, count: 0, t: 0 },
  rng: mulberry32(seed),
  input: makeInput(),
  audio: makeAudio(),
  t: 0,
};
window.__game = game;
game.input.attach();

function other(i) {
  return game.fighters[1 - i];
}

function addSparks(x, y, n, color) {
  for (let i = 0; i < n; i++) {
    game.sparks.push({
      x: x + (game.rng() - 0.5) * 14,
      y: y + (game.rng() - 0.5) * 14,
      angle: game.rng() * Math.PI * 2,
      size: 7 + game.rng() * 9,
      t: 0,
      max: 12,
      color,
    });
  }
}

function startRound() {
  const [p1, p2] = game.fighters;
  resetFighter(p1, 340);
  resetFighter(p2, 620);
  p1.roundsWon = game.roundWins[0];
  p2.roundsWon = game.roundWins[1];
  game.stage = (game.round - 1) % 3;
  game.combo = { owner: -1, count: 0, t: 0 };
  game.timer = ROUND_TIME;
  game.timerAcc = 0;
  game.sparks = [];
  game.projectiles = [];
  game.hitstop = 0;
  game.slowmo = 0;
  game.mode = 'intro';
  game.introT = 0;
  game.audio.bell();
}

function startMatch() {
  game.roundWins = [0, 0];
  game.round = 1;
  startRound();
}

function endRound(winnerIdx, byTimeout) {
  const [p1, p2] = game.fighters;
  game.roundWins[winnerIdx]++;
  p1.roundsWon = game.roundWins[0];
  p2.roundsWon = game.roundWins[1];
  if (game.roundWins[winnerIdx] >= ROUNDS_TO_WIN) {
    game.mode = 'matchEnd';
    game.endT = 0;
    game.audio.ko();
    return;
  }
  game.round++;
  game.mode = 'roundEnd';
  game.endT = 0;
  game.roundBanner = game.fighters[winnerIdx].spec.name + ' TAKES ROUND ' + (game.round - 1);
  game.roundSub = byTimeout ? 'Time up — higher health wins the round' : 'Press R to continue, or wait for the next round';
  game.audio.bell();
}

function resetCombo(ownerIdx) {
  if (game.combo.owner === ownerIdx) {
    game.combo.owner = -1;
    game.combo.count = 0;
    game.combo.t = 0;
  }
}

function resolveAttack(att, def, attIdx) {
  if (!attackActive(att) || att.attackHit) return;
  // A special's damage comes from its projectile alone, never from a melee
  // hit as well — one special, one hit.
  if (att.attackId === 'special') return;
  const move = moveFor(att.attackId);
  const reachX = attackReachX(att);
  const defFront = def.x + def.side * (def.width / 2);
  const inRange = att.side === 1 ? reachX >= defFront - 6 : reachX <= defFront + 6;
  const vertical = Math.abs(att.y - def.y) < 110;
  if (!inRange || !vertical) return;
  att.attackHit = true;
  // Combo: same attacker landing again inside the window chains the count;
  // a blocked hit breaks it, and each chained hit adds +1 damage (max +4).
  const c = game.combo;
  if (c.owner === attIdx && c.t > 0) c.count++;
  else {
    c.owner = attIdx;
    c.count = 1;
  }
  c.t = 90;
  const bonus = Math.min(c.count - 1, 4);
  const result = takeHit(def, move, att.x, move.damage + bonus);
  if (result.blocked) resetCombo(attIdx);
  att.meter = Math.min(METER_MAX, att.meter + move.meter);
  game.hitstop = move.hitstop;
  if (result.blocked) {
    addSparks(defFront, def.y - 70, 5, '#9fd8ff');
    game.audio.block();
  } else {
    addSparks(defFront, def.y - 70, 8, '#ffd23f');
    if (result.ko) {
      game.audio.ko();
      game.slowmo = 1;
      game.slowmoT = 0;
      game.mode = 'ko';
      game.koSub = att.spec.name + ' wins round ' + game.round + '!';
      game.endT = 0;
    } else {
      game.audio.punch();
    }
  }
}

function fireSpecial(att, attIdx) {
  if (att.id === 'ember') {
    game.projectiles.push({
      kind: 'fireball',
      x: att.x + att.side * 40,
      y: att.y - 72,
      vx: att.side * 7,
      owner: attIdx,
      damage: 14,
    });
  } else {
    game.projectiles.push({
      kind: 'shockwave',
      x: att.x + att.side * 50,
      y: GROUND_Y,
      vx: att.side * 5,
      owner: attIdx,
      damage: 14,
    });
  }
  game.audio.special();
}

function stepProjectiles() {
  for (const p of game.projectiles) {
    p.x += p.vx;
    const def = other(p.owner);
    const att = game.fighters[p.owner];
    if (!p.hit && Math.abs(p.x - def.x) < def.width / 2 + 14 && Math.abs(p.y - (def.y - 60)) < 90) {
      p.hit = true;
      const result = takeHit(def, moveFor('special'), att.x);
      att.meter = Math.min(METER_MAX, att.meter + 6);
      addSparks(p.x, p.y, 10, '#ff7a2f');
      game.hitstop = 6;
      if (result.blocked) game.audio.block();
      else if (result.ko) {
        game.audio.ko();
        game.slowmo = 1;
        game.slowmoT = 0;
        game.mode = 'ko';
        game.koSub = att.spec.name + ' wins round ' + game.round + '!';
        game.endT = 0;
      } else game.audio.punch();
    }
  }
  game.projectiles = game.projectiles.filter((p) => !p.hit && p.x > -40 && p.x < VIEW_W + 40);
}

function stepFight() {
  const [p1, p2] = game.fighters;
  if (game.hitstop > 0) {
    game.hitstop--;
    return;
  }
  if (game.mode === 'ko') {
    // The round is decided: only the slow-mo plays out, no more fighting.
    if (game.slowmo > 0) {
      game.slowmoT++;
      if (game.slowmoT > 70) game.slowmo = 0;
    }
    if (game.slowmo === 0) {
      const winner = p1.hp <= 0 ? 1 : 0;
      endRound(winner, false);
    }
    return;
  }
  if (game.slowmo > 0) {
    game.slowmoT++;
    if (game.slowmoT % 2 === 0) return; // half speed while the KO lands
    if (game.slowmoT > 70) game.slowmo = 0;
  }

  const in1 = game.input.readP1();
  const in2 = game.input.cpuP2 ? cpuInput(game.rng, p2, p1) : game.input.readP2();

  const ev1 = stepFighter(p1, in1, p2);
  const ev2 = stepFighter(p2, in2, p1);
  if (ev1 === 'special') fireSpecial(p1, 0);
  if (ev2 === 'special') fireSpecial(p2, 1);
  if (ev1 === 'whiff') resetCombo(0);
  if (ev2 === 'whiff') resetCombo(1);

  // The combo window ticks down while the fight runs.
  if (game.combo.t > 0) {
    game.combo.t--;
    if (game.combo.t === 0) resetCombo(game.combo.owner);
  }

  // Fighters cannot pass through each other.
  const minGap = (p1.width + p2.width) / 2 - 6;
  if (Math.abs(p1.x - p2.x) < minGap && Math.abs(p1.y - p2.y) < 90) {
    const mid = (p1.x + p2.x) / 2;
    p1.x = mid - minGap / 2;
    p2.x = mid + minGap / 2;
  }

  resolveAttack(p1, p2, 0);
  resolveAttack(p2, p1, 1);
  stepProjectiles();

  // Timer.
  game.timerAcc++;
  if (game.timerAcc >= 60) {
    game.timerAcc = 0;
    game.timer--;
    if (game.timer <= 0) {
      const winner = p1.hp === p2.hp ? (game.rng() < 0.5 ? 0 : 1) : p1.hp > p2.hp ? 0 : 1;
      endRound(winner, true);
      return;
    }
  }

  // KO ends the round once the slow-mo plays out.
  if (game.mode === 'ko' && game.slowmo === 0) {
    const winner = p1.hp <= 0 ? 1 : 0;
    endRound(winner, false);
  }
}

function step() {
  game.t++;
  const inp = game.input;

  if (inp.wasPressed('KeyC') && game.mode === 'title') {
    game.input.cpuP2 = !game.input.cpuP2;
    game.audio.click();
  }
  if (inp.wasPressed('Enter') && game.mode === 'title') {
    game.audio.unlock();
    game.audio.click();
    startMatch();
  } else if (inp.wasPressed('KeyR') && (game.mode === 'matchEnd' || game.mode === 'roundEnd')) {
    game.audio.click();
    if (game.mode === 'matchEnd') startMatch();
    else startRound();
  } else if (inp.wasPressed('KeyP') && (game.mode === 'fight' || game.mode === 'paused')) {
    game.mode = game.mode === 'fight' ? 'paused' : 'fight';
    game.audio.click();
  }

  if (game.mode === 'intro') {
    game.introT++;
    if (game.introT > 70) game.mode = 'fight';
  } else if (game.mode === 'roundEnd') {
    game.endT++;
    if (game.endT > 150) startRound();
  } else if (game.mode === 'fight' || game.mode === 'ko') {
    stepFight();
  } else if (game.mode === 'matchEnd') {
    game.endT++;
  }

  for (const sp of game.sparks) sp.t++;
  game.sparks = game.sparks.filter((sp) => sp.t < sp.max);

  game.input.endFrame();
}

function frame() {
  if (!game.frozen) step();
  render(ctx, game, game.t);
  requestAnimationFrame(frame);
}

if (shotName) {
  applyShot(game, shotName, seed);
  render(ctx, game, 40);
} else {
  requestAnimationFrame(frame);
}

document.getElementById('status').textContent =
  'EMBER CLASH: a two-player fighting game. Ember the fox-boxer versus Boulder the stone badger.';
