// The music loop, synthesized note by note: a four-bar chase tune in A minor (bass, a bouncy
// square-wave lead, a kick and a hat) scheduled a little ahead of the audio clock. It speeds up
// with each stage, plays quietly on the title screen and stops at the end screens.

const BAR_STEPS = 8;
const CHORD_ROOTS = [45, 41, 48, 43]; // A, F, C, G (MIDI)
const LEAD = [
  [69, null, 72, 69, 76, null, 72, null],
  [65, null, 69, 72, 77, null, 72, 69],
  [67, null, 72, 76, 79, null, 76, 72],
  [74, 72, 71, null, 67, 71, 74, null],
];
const BASS_PATTERN = [0, null, 12, null, 0, null, 7, null];
const LOOKAHEAD = 0.18;

const midiToHz = (note) => 440 * Math.pow(2, (note - 69) / 12);

export function createMusic(audio) {
  let timer = null;
  let step = 0;
  let nextTime = 0;
  let level = 'off';
  let tempo = 128;

  function playStep(index, time) {
    const bar = Math.floor(index / BAR_STEPS) % LEAD.length;
    const inBar = index % BAR_STEPS;
    const full = level === 'play';
    const bass = BASS_PATTERN[inBar];
    if (bass !== null) audio.tone('triangle', midiToHz(CHORD_ROOTS[bar] + bass), time, 0.22, 0.5, null, audio.musicBus);
    const lead = LEAD[bar][inBar];
    if (lead !== null) audio.tone('square', midiToHz(lead), time, 0.2, full ? 0.16 : 0.1, null, audio.musicBus);
    if (full) {
      if (inBar % 4 === 0) audio.tone('sine', 130, time, 0.12, 0.7, 45, audio.musicBus);
      if (inBar % 2 === 1) audio.noise(time, 0.05, 0.12, 'highpass', 6000, audio.musicBus);
      if (inBar === 2 || inBar === 6) audio.noise(time, 0.09, 0.14, 'bandpass', 2200, audio.musicBus);
    }
  }

  function schedule() {
    const ctx = audio.context;
    if (!ctx || level === 'off') return;
    while (nextTime < ctx.currentTime + LOOKAHEAD) {
      playStep(step, nextTime);
      step += 1;
      nextTime += 60 / tempo / 2;
    }
  }

  return {
    /** level: 'off', 'title' (quiet) or 'play' (full); tempo in beats per minute. */
    set(newLevel, newTempo = 128) {
      tempo = newTempo;
      if (newLevel === level) return;
      level = newLevel;
      if (level === 'off') {
        clearInterval(timer);
        timer = null;
        return;
      }
      if (!timer && audio.context) {
        nextTime = audio.context.currentTime + 0.05;
        timer = setInterval(schedule, 40);
      }
    },
    /** Called after the audio context exists, in case a level was requested before. */
    resume() {
      if (level !== 'off' && !timer && audio.context) {
        nextTime = audio.context.currentTime + 0.05;
        timer = setInterval(schedule, 40);
      }
    },
  };
}
