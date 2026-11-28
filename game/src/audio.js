// Sound effects, all synthesized with WebAudio (no sound files). The audio context is created on
// the first user gesture, as browsers require. createAudio() returns the effect player plus the
// shared context and buses the music loop in music.js plugs into.

export function createAudio() {
  let ctx = null;
  let master = null;
  let sfxBus = null;
  let musicBus = null;
  let muted = false;
  let noiseBuffer = null;

  function unlock() {
    if (!ctx) {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return false;
      ctx = new Context();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.8;
      master.connect(ctx.destination);
      sfxBus = ctx.createGain();
      sfxBus.gain.value = 0.55;
      sfxBus.connect(master);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.26;
      musicBus.connect(master);
      noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }

  /** One enveloped oscillator note. `bend` glides the pitch to `bend` Hz over its length. */
  function tone(type, freq, start, length, volume, bend, bus = sfxBus) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (bend) osc.frequency.exponentialRampToValueAtTime(bend, start + length);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(start);
    osc.stop(start + length + 0.02);
  }

  /** A burst of filtered noise: a thud, a hat, a swish. */
  function noise(start, length, volume, filterType, frequency, bus = sfxBus) {
    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.value = frequency;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(bus);
    source.start(start);
    source.stop(start + length + 0.02);
  }

  /** The turkey's gobble: a wobbling, falling squawk. */
  function gobble(start, pitch, length) {
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(pitch, start);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.55, start + length);
    lfo.frequency.value = 22;
    lfoGain.gain.value = pitch * 0.22;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = pitch * 2;
    filter.Q.value = 2;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.5, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(sfxBus);
    osc.start(start);
    lfo.start(start);
    osc.stop(start + length + 0.02);
    lfo.stop(start + length + 0.02);
  }

  const EFFECTS = {
    jump(now) {
      tone('square', 260, now, 0.14, 0.22, 620);
      noise(now, 0.06, 0.12, 'highpass', 3000);
    },
    flap(now) {
      noise(now, 0.12, 0.3, 'bandpass', 1800);
      tone('triangle', 420, now, 0.12, 0.2, 760);
    },
    land(now) {
      tone('sine', 120, now, 0.1, 0.35, 60);
    },
    corn(now, combo = 1) {
      const base = 660 * Math.pow(1.0595, Math.min(combo, 14));
      tone('square', base, now, 0.07, 0.14);
      tone('square', base * 1.5, now + 0.05, 0.1, 0.14);
    },
    hit(now) {
      noise(now, 0.28, 0.6, 'lowpass', 1400);
      tone('sawtooth', 220, now, 0.3, 0.35, 55);
      gobble(now + 0.04, 780, 0.38);
    },
    warn(now) {
      tone('square', 1100, now, 0.07, 0.16);
      tone('square', 1100, now + 0.12, 0.07, 0.16);
    },
    stage(now) {
      [523, 659, 784].forEach((f, i) => tone('triangle', f, now + i * 0.08, 0.2, 0.25));
    },
    start(now) {
      gobble(now, 900, 0.5);
      tone('sawtooth', 110, now + 0.1, 0.4, 0.3, 80);
    },
    caught(now) {
      [392, 330, 262, 196].forEach((f, i) => tone('sawtooth', f, now + i * 0.28, 0.32, 0.3, f * 0.93));
      gobble(now + 1.1, 700, 0.6);
    },
    escaped(now) {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('square', f, now + i * 0.1, 0.18, 0.2));
      gobble(now + 0.2, 1000, 0.5);
      gobble(now + 0.8, 1100, 0.5);
    },
    click(now) {
      tone('square', 520, now, 0.05, 0.15, 780);
    },
  };

  return {
    unlock,
    get context() {
      return ctx;
    },
    get musicBus() {
      return musicBus;
    },
    tone,
    noise,
    play(name, arg) {
      if (!ctx || muted || !EFFECTS[name]) return;
      EFFECTS[name](ctx.currentTime + 0.005, arg);
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.8;
      return muted;
    },
  };
}
