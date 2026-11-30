// Keyboard input for both fighters, plus the CPU brain for solo play.
// P1: A/D move, W jump, S block, F punch, G kick, H special.
// P2: Arrows move/jump/block, Comma punch, Period kick, Slash special.
// Enter starts, R restarts, P pauses, C toggles P2 between human and CPU.
import { moveFor } from './moves.js';
const P1_KEYS = {
  left: 'KeyA',
  right: 'KeyD',
  jump: 'KeyW',
  block: 'KeyS',
  punch: 'KeyF',
  kick: 'KeyG',
  special: 'KeyH',
};
const P2_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  jump: 'ArrowUp',
  block: 'ArrowDown',
  punch: 'Comma',
  kick: 'Period',
  special: 'Slash',
};

export function makeInput() {
  return {
    keys: new Set(),
    pressed: new Set(),
    cpuP2: false,
    attach() {
      window.addEventListener('keydown', (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(e.code)) e.preventDefault();
        if (!e.repeat) this.pressed.add(e.code);
        this.keys.add(e.code);
      });
      window.addEventListener('keyup', (e) => this.keys.delete(e.code));
      window.addEventListener('blur', () => this.keys.clear());
    },
    held(code) {
      return this.keys.has(code);
    },
    wasPressed(code) {
      return this.pressed.has(code);
    },
    endFrame() {
      this.pressed.clear();
    },
    readPlayer(map) {
      return {
        left: this.held(map.left),
        right: this.held(map.right),
        jump: this.wasPressed(map.jump),
        block: this.held(map.block),
        punch: this.wasPressed(map.punch),
        kick: this.wasPressed(map.kick),
        special: this.wasPressed(map.special),
      };
    },
    readP1() {
      return this.readPlayer(P1_KEYS);
    },
    readP2() {
      return this.readPlayer(P2_KEYS);
    },
  };
}

// CPU brain v2: a short plan (approach / retreat / jump-in / block /
// attack / special) re-rolled from the seeded RNG every 15-45 frames, with
// instant reactions layered on top: block or step back from an incoming
// attack, pressure a foe in hitstun, and punish a whiffed attack in its
// recovery. Driven by the seeded RNG so staged play stays deterministic.
let cpuPlan = { kind: 'approach', until: 0 };
let cpuFrame = 0;

function foeAttackWindow(foe) {
  if (!foe.attackId || (foe.state !== 'punch' && foe.state !== 'kick' && foe.state !== 'special')) return null;
  const move = moveFor(foe.attackId);
  if (foe.stateT < move.startup + move.active) return 'active';
  return 'recovery';
}

export function cpuInput(rng, me, foe) {
  cpuFrame++;
  const dist = Math.abs(foe.x - me.x);
  const out = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';

  // Instant reactions first — they override whatever the plan says.
  const window = foeAttackWindow(foe);
  if (window === 'active' && dist < 170) {
    // Read the incoming attack: usually block, sometimes step back, rarely
    // jump over it.
    const r = rng();
    if (r < 0.55) {
      out.block = true;
      return out;
    }
    if (r < 0.72) {
      out[away] = true;
      return out;
    }
    if (r < 0.82 && me.onGround) {
      out.jump = true;
      out[toward] = true;
      return out;
    }
    // Otherwise fight through it: fall through to the plan.
  }
  if (window === 'recovery' && dist < 140) {
    // Punish the whiff: close in and hit while the foe recovers.
    out[toward] = true;
    if (dist < 95 && rng() < 0.55) out.kick = true;
    else if (dist < 70) out.punch = true;
    return out;
  }
  if ((foe.state === 'hit' || foe.state === 'blockstun') && dist < 130) {
    // Keep the pressure on a staggered foe — this is how combos happen.
    out[toward] = true;
    if (dist < 95 && rng() < 0.6) out.punch = true;
    return out;
  }

  // Re-roll the plan when it expires.
  if (cpuFrame >= cpuPlan.until) {
    const r = rng();
    let kind = 'approach';
    if (me.meter >= 100 && dist > 140 && dist < 430 && r < 0.5) kind = 'special';
    else if (dist < 85 && r < 0.55) kind = r < 0.28 ? 'attack-kick' : 'attack-punch';
    else if (dist < 85 && r < 0.72) kind = 'block';
    else if (dist > 200 && r < 0.28) kind = 'jumpin';
    else if (r < 0.12) kind = 'retreat';
    else kind = 'approach';
    cpuPlan = { kind, until: cpuFrame + 15 + Math.floor(rng() * 30) };
  }

  switch (cpuPlan.kind) {
    case 'approach':
      out[toward] = true;
      if (dist < 95) {
        const r = rng();
        if (r < 0.3) out.punch = true;
        else if (r < 0.5) out.kick = true;
      } else if (dist > 200 && me.onGround && rng() < 0.03) {
        out.jump = true;
      }
      break;
    case 'retreat':
      out[away] = true;
      if (me.onGround && rng() < 0.05) out.jump = true;
      break;
    case 'jumpin':
      out[toward] = true;
      if (me.onGround && rng() < 0.35) out.jump = true;
      if (!me.onGround && dist < 100) {
        if (rng() < 0.4) out.kick = true;
        else if (rng() < 0.6) out.punch = true;
      }
      break;
    case 'block':
      out.block = true;
      break;
    case 'attack-punch':
      if (dist < 100 && rng() < 0.6) out.punch = true;
      else out[toward] = true;
      break;
    case 'attack-kick':
      if (dist < 120 && rng() < 0.6) out.kick = true;
      else out[toward] = true;
      break;
    case 'special':
      if (me.meter >= 100) out.special = true;
      else out[toward] = true;
      break;
    default:
      out[toward] = true;
      break;
  }
  return out;
}
