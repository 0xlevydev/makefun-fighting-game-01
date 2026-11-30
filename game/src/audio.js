// Tiny WebAudio synth: every sound is built from oscillators and noise, no
// audio files. AudioContext starts on the first user gesture.
export function makeAudio() {
  let ctx = null;
  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    const c = ensure();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g).connect(c.destination);
    o.start();
    o.stop(c.currentTime + dur);
  }
  function noise(dur, vol, low) {
    const c = ensure();
    if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = low;
    const g = c.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(c.destination);
    src.start();
  }
  return {
    unlock() {
      ensure();
    },
    punch() {
      noise(0.09, 0.5, 900);
      tone(140, 0.1, 'sine', 0.5, 60);
    },
    kick() {
      noise(0.12, 0.55, 600);
      tone(100, 0.14, 'sine', 0.55, 45);
    },
    block() {
      tone(1200, 0.06, 'square', 0.18, 900);
    },
    special() {
      tone(300, 0.35, 'sawtooth', 0.3, 900);
      noise(0.3, 0.25, 2400);
    },
    ko() {
      tone(80, 0.6, 'sine', 0.7, 30);
      noise(0.5, 0.5, 400);
    },
    bell() {
      tone(880, 0.5, 'sine', 0.3);
      tone(1320, 0.4, 'sine', 0.15);
    },
    click() {
      tone(700, 0.06, 'square', 0.15);
    },
  };
}
