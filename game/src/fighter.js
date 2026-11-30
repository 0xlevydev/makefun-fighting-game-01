// Fighter entity: position, physics, the attack state machine and damage.
// A fighter is always in exactly one state; attacks run on frame counters so
// startup / active / recovery are honest and readable by the opponent.
import { FIGHTERS, GRAVITY, GROUND_Y, MAX_HP, METER_MAX, WALK_MIN_X, WALK_MAX_X } from './config.js';
import { moveFor } from './moves.js';

export function makeFighter(fighterId, side, x) {
  const spec = FIGHTERS[fighterId];
  return {
    id: fighterId,
    spec,
    side, // 1 faces right, -1 faces left
    x,
    y: GROUND_Y,
    vx: 0,
    vy: 0,
    width: spec.width,
    height: spec.height,
    hp: MAX_HP,
    meter: 0,
    roundsWon: 0,
    state: 'idle',
    stateT: 0,
    attackId: null,
    attackHit: false,
    blocking: false,
    onGround: true,
    flashT: 0,
    walkPhase: 0,
  };
}

export function resetFighter(f, x) {
  f.x = x;
  f.y = GROUND_Y;
  f.vx = 0;
  f.vy = 0;
  f.hp = MAX_HP;
  f.meter = 0;
  f.state = 'idle';
  f.stateT = 0;
  f.attackId = null;
  f.attackHit = false;
  f.blocking = false;
  f.onGround = true;
  f.flashT = 0;
}

export function startAttack(f, attackId) {
  const move = moveFor(attackId);
  if (attackId === 'special') {
    if (f.meter < move.cost) return false;
    f.meter -= move.cost;
  }
  f.attackId = attackId;
  f.state = attackId;
  f.stateT = 0;
  f.attackHit = false;
  return true;
}

export function takeHit(f, move, fromX, dmgOverride) {
  const blocked = f.blocking && f.onGround && Math.sign(fromX - f.x) === f.side;
  const base = dmgOverride ?? move.damage;
  const dmg = blocked ? Math.max(1, Math.floor(base * 0.2)) : base;
  f.hp = Math.max(0, f.hp - dmg);
  f.flashT = 6;
  if (f.hp <= 0) {
    f.state = 'ko';
    f.stateT = 0;
    f.vx = Math.sign(f.x - fromX) * 2.5;
    return { ko: true, blocked };
  }
  if (blocked) {
    f.state = 'blockstun';
    f.stateT = 0;
    f.meter = Math.min(METER_MAX, f.meter + 3);
    return { ko: false, blocked: true };
  }
  f.state = 'hit';
  f.stateT = 0;
  f.vx = Math.sign(f.x - fromX) * move.knockback;
  f.meter = Math.min(METER_MAX, f.meter + 5);
  return { ko: false, blocked: false };
}

// Advance one frame. `input` is { left, right, jump, block, punch, kick, special }.
// Returns an event string when the fighter starts an attack, else null.
export function stepFighter(f, input, foe) {
  f.stateT++;
  if (f.flashT > 0) f.flashT--;

  // Face the opponent while standing.
  if (f.state === 'idle' || f.state === 'walk') {
    f.side = foe.x >= f.x ? 1 : -1;
  }

  switch (f.state) {
    case 'ko':
      break;
    case 'hit':
    case 'blockstun':
      if (f.stateT >= 12) {
        f.state = 'idle';
        f.stateT = 0;
      }
      break;
    case 'punch':
    case 'kick':
    case 'special': {
      const move = moveFor(f.attackId);
      const total = move.startup + move.active + move.recovery;
      if (f.stateT >= total) {
        // An attack that ended without landing is a whiff: the caller resets
        // the attacker's combo. Specials whiff through their projectile.
        const whiffed = !f.attackHit && (f.attackId === 'punch' || f.attackId === 'kick');
        f.state = 'idle';
        f.stateT = 0;
        f.attackId = null;
        if (whiffed) return 'whiff';
      }
      break;
    }
    default: {
      // Idle / walk / jump / block: the player is in control.
      f.blocking = Boolean(input.block) && f.onGround;
      if (input.jump && f.onGround && !f.blocking) {
        f.vy = f.spec.jumpVel;
        f.onGround = false;
        f.state = 'jump';
        f.stateT = 0;
      } else if (f.blocking) {
        f.state = 'block';
        f.vx = 0;
      } else if (input.left || input.right) {
        // Air control keeps the jump pose; ground movement is a walk.
        if (f.onGround) f.state = 'walk';
        f.vx = (input.right ? 1 : 0 - (input.left ? 1 : 0)) * f.spec.speed;
        // Moving toward the foe is a little faster than backing away.
        if ((input.right && f.side === 1) || (input.left && f.side === -1)) f.vx *= 1.15;
        f.walkPhase += 0.25;
      } else {
        if (f.onGround) f.state = 'idle';
        f.vx = 0;
      }
      if (input.punch) return startAttack(f, 'punch') ? 'punch' : null;
      if (input.kick) return startAttack(f, 'kick') ? 'kick' : null;
      if (input.special) return startAttack(f, 'special') ? 'special' : null;
      break;
    }
  }

  // Gravity and ground.
  f.vy += GRAVITY;
  f.y += f.vy;
  if (f.y >= GROUND_Y) {
    f.y = GROUND_Y;
    f.vy = 0;
    if (!f.onGround) {
      f.onGround = true;
      if (f.state === 'jump') {
        f.state = 'idle';
        f.stateT = 0;
      }
    }
  } else {
    f.onGround = false;
  }

  // Horizontal movement and stage bounds.
  f.x += f.vx;
  if (f.state === 'hit' || f.state === 'ko') f.vx *= 0.86;
  f.x = Math.max(WALK_MIN_X, Math.min(WALK_MAX_X, f.x));
  return null;
}

// Is this fighter's current attack in its active window?
export function attackActive(f) {
  if (!f.attackId) return false;
  const move = moveFor(f.attackId);
  return f.stateT >= move.startup && f.stateT < move.startup + move.active;
}

// Front edge of the attack, in world x, for hit testing.
export function attackReachX(f) {
  const move = moveFor(f.attackId);
  return f.x + f.side * (f.width / 2 + move.range);
}
