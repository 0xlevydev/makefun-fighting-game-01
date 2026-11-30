// Move data: every attack is one row. Reach and recovery are what make the
// moves feel different — jab is fast and short, kick is slow and long, the
// special is slowest and longest. All times are in frames at 60 fps.
export const MOVES = {
  punch: {
    id: 'punch',
    name: 'Jab',
    damage: 5,
    range: 54,
    startup: 4,
    active: 4,
    recovery: 10,
    knockback: 3.2,
    hitstop: 4,
    meter: 9,
  },
  kick: {
    id: 'kick',
    name: 'Round Kick',
    damage: 8,
    range: 82,
    startup: 8,
    active: 5,
    recovery: 17,
    knockback: 6.5,
    hitstop: 5,
    meter: 12,
  },
  special: {
    id: 'special',
    name: 'Special',
    damage: 14,
    range: 999,
    startup: 14,
    active: 3,
    recovery: 26,
    knockback: 9,
    hitstop: 7,
    meter: 0,
    cost: 100,
  },
};

export function moveFor(id) {
  return MOVES[id];
}
