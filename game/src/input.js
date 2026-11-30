// Keyboard input for both fighters, plus the CPU brain for solo play.
// P1: A/D move, W jump, S block, F punch, G kick, H special.
// P2: Arrows move/jump/block, Comma punch, Period kick, Slash special.
// Enter starts, R restarts, P pauses, C toggles P2 between human and CPU.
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

// CPU brain: walks into range, attacks when close, blocks sometimes, jumps
// rarely. Driven by the seeded RNG so staged play is deterministic.
export function cpuInput(rng, me, foe) {
  const dist = Math.abs(foe.x - me.x);
  const out = { left: false, right: false, jump: false, block: false, punch: false, kick: false, special: false };
  const toward = foe.x > me.x ? 'right' : 'left';
  const away = toward === 'right' ? 'left' : 'right';
  if (foe.state === 'punch' || foe.state === 'kick') {
    // Read the incoming attack: block it half the time, step back otherwise.
    if (rng() < 0.5) out.block = true;
    else out[away] = true;
    return out;
  }
  if (dist > 90) {
    out[toward] = true;
    if (rng() < 0.02) out.jump = true;
  } else if (dist > 62) {
    out[toward] = true;
    if (rng() < 0.25) out.punch = true;
  } else {
    const roll = rng();
    if (me.meter >= 100 && roll < 0.2) out.special = true;
    else if (roll < 0.45) out.kick = true;
    else if (roll < 0.8) out.punch = true;
    else out.block = true;
  }
  return out;
}
