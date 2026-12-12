// Synthesized sound for UNDELIVERED: every effect is a few oscillators and
// filtered noise bursts, no audio files. Stamps thump, paper rustles, the
// Census Engine clanks. M toggles mute; audio starts on first interaction.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.16, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.12, freq = 1200, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  draw() { noise(0.09, 0.06, 2600); },
  playCard() { noise(0.12, 0.1, 1800); tone(520, 0.09, 'triangle', 0.07, 760); },
  hit() { tone(150, 0.16, 'square', 0.13, 60); noise(0.12, 0.14, 700); },
  bigHit() { tone(110, 0.28, 'square', 0.18, 45); noise(0.22, 0.18, 480); },
  block() { tone(320, 0.12, 'triangle', 0.12, 240); noise(0.08, 0.07, 3200); },
  hurt() { tone(220, 0.2, 'sawtooth', 0.11, 110); },
  poison() { tone(660, 0.22, 'sine', 0.08, 330); noise(0.18, 0.05, 900); },
  gold() { tone(1180, 0.1, 'triangle', 0.1); tone(1560, 0.14, 'triangle', 0.09, null, 0.07); },
  heal() { tone(523, 0.18, 'sine', 0.09); tone(784, 0.24, 'sine', 0.09, null, 0.1); },
  stamp() { tone(90, 0.2, 'square', 0.2, 50); noise(0.1, 0.16, 500); },
  charge() { tone(160, 0.5, 'sawtooth', 0.07, 480); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.26, 'triangle', 0.12, null, i * 0.11)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.34, 'triangle', 0.12, null, i * 0.16)); },
  click() { tone(740, 0.05, 'triangle', 0.05); },
  error() { tone(180, 0.14, 'square', 0.07, 140); },
};
