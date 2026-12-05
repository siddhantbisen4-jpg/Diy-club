let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  return audioCtx;
}

function playTone(freq: number, dur: number, type: OscillatorType = 'sine', vol = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.value = vol;
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

let enabled = (() => {
  try {
    return localStorage.getItem('diySoundOn') !== '0';
  } catch {
    return true;
  }
})();

export const diySound = {
  isOn: () => enabled,
  toggle: () => {
    enabled = !enabled;
    try {
      localStorage.setItem('diySoundOn', enabled ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    return enabled;
  },
  hit: () => {
    if (enabled) playTone(620, 0.09, 'triangle', 0.07);
  },
  bad: () => {
    if (enabled) playTone(140, 0.18, 'sawtooth', 0.07);
  },
  good: () => {
    if (enabled) playTone(880, 0.12, 'sine', 0.08);
  },
  win: () => {
    if (!enabled) return;
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => playTone(f, 0.18, 'triangle', 0.08), i * 90);
    });
  },
  click: () => {
    if (enabled) playTone(340, 0.05, 'square', 0.04);
  },
};
