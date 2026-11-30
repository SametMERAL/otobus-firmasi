// Sentezlenmiş ses efektleri (dosya yok, Web Audio ile üretilir).
let ctx: AudioContext | null = null;
let muted = false;
const last: Record<string, number> = {};

try {
  muted = localStorage.getItem('otobus-sound') === 'off';
} catch {
  muted = false;
}

export function isMuted() {
  return muted;
}

export function setMuted(m: boolean) {
  muted = m;
  try {
    localStorage.setItem('otobus-sound', m ? 'off' : 'on');
  } catch {
    /* depolama yok */
  }
}

/** Tarayıcı sesi ancak kullanıcı dokunup parmağını kaldırınca açar (iOS: touchend / click). */
export function unlockAudio() {
  try {
    // iOS 17+: sessiz modu anahtarı açıkken de oyun sesi çalsın
    const nav = navigator as Navigator & { audioSession?: { type: string } };
    if (nav.audioSession) nav.audioSession.type = 'playback';
  } catch {
    /* desteklenmiyor */
  }
  if (!ctx) {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
  }
  if (ctx.state !== 'running') void ctx.resume();
  // iOS kilidi ancak kullanıcı hareketi içinde gerçekten bir ses başlatılınca açılır: sessiz, çok kısa bir tampon çal
  const buf = ctx.createBuffer(1, 1, 22050);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(ctx.destination);
  src.start(0);
}

export function audioState() {
  return ctx ? ctx.state : 'yok';
}

function tone(freq: number, start: number, dur: number, type: OscillatorType, vol: number, endFreq?: number) {
  if (!ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, start);
  if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, start + dur);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(vol, start + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  o.connect(g).connect(ctx.destination);
  o.start(start);
  o.stop(start + dur + 0.02);
}

function noise(start: number, dur: number, vol: number, freq = 2000) {
  if (!ctx) return;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(ctx.destination);
  src.start(start);
}

const SOUNDS: Record<string, { gap: number; play: (t: number) => void }> = {
  // yazar kasa: "ka-çing"
  cash: {
    gap: 250,
    play: (t) => {
      noise(t, 0.05, 0.25, 3000);
      tone(1318, t + 0.04, 0.12, 'triangle', 0.18);
      tone(1760, t + 0.1, 0.35, 'triangle', 0.16);
    },
  },
  // sefer tamamlandı: küçük bozuk para sesi
  trip: {
    gap: 1400,
    play: (t) => {
      tone(2093, t, 0.06, 'sine', 0.05);
      tone(2637, t + 0.05, 0.1, 'sine', 0.04);
    },
  },
  coin: {
    gap: 200,
    play: (t) => {
      tone(988, t, 0.07, 'square', 0.06);
      tone(1319, t + 0.07, 0.15, 'square', 0.06);
    },
  },
  // otobüs kornası
  horn: {
    gap: 600,
    play: (t) => {
      tone(311, t, 0.38, 'sawtooth', 0.07);
      tone(392, t, 0.38, 'sawtooth', 0.06);
    },
  },
  // motor çalıştı: yeni otobüs teslim
  engine: {
    gap: 800,
    play: (t) => {
      tone(45, t, 0.9, 'sawtooth', 0.12, 95);
      noise(t, 0.6, 0.08, 300);
      tone(311, t + 0.85, 0.3, 'sawtooth', 0.06);
      tone(392, t + 0.85, 0.3, 'sawtooth', 0.05);
    },
  },
  // jet geçişi: yükselip alçalan uğultu
  plane: {
    gap: 1500,
    play: (t) => {
      if (!ctx) return;
      const len = Math.floor(ctx.sampleRate * 2.2);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(300, t);
      f.frequency.linearRampToValueAtTime(1400, t + 1.1);
      f.frequency.linearRampToValueAtTime(250, t + 2.2);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.35, t + 1.0);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
      src.connect(f).connect(g).connect(ctx.destination);
      src.start(t);
      tone(220, t + 0.2, 1.8, 'sawtooth', 0.015, 160);
    },
  },
  // hakem düdüğü
  whistle: {
    gap: 500,
    play: (t) => {
      tone(2800, t, 0.18, 'sine', 0.08, 3000);
      tone(2800, t + 0.25, 0.45, 'sine', 0.08, 2900);
    },
  },
  // yeni teklif / olay
  bell: {
    gap: 800,
    play: (t) => {
      tone(880, t, 0.25, 'sine', 0.08);
      tone(1175, t + 0.12, 0.4, 'sine', 0.07);
    },
  },
  bad: {
    gap: 700,
    play: (t) => {
      tone(220, t, 0.18, 'square', 0.06, 160);
      tone(160, t + 0.18, 0.3, 'square', 0.06, 110);
    },
  },
  tap: {
    gap: 40,
    play: (t) => tone(660, t, 0.04, 'sine', 0.03),
  },
};

export function play(name: string) {
  if (muted || !ctx) return;
  if (ctx.state !== 'running') {
    void ctx.resume();
    return;
  }
  const s = SOUNDS[name];
  if (!s) return;
  const n = performance.now();
  if (n - (last[name] ?? 0) < s.gap) return;
  last[name] = n;
  s.play(ctx.currentTime + 0.01);
}
