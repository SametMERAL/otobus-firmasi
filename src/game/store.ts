// Canlı oyun durumu: saati çalıştırır, sesleri çalar, localStorage'a kaydeder.
import { useSyncExternalStore } from 'react';
import {
  ActionResult,
  advance,
  deserialize,
  GameState,
  HOURS_PER_SEC,
  OFFLINE_CAP_SEC,
  OFFLINE_EFFICIENCY,
  serialize,
  TickSummary,
} from './engine';
import { play } from './sfx';

const KEY = 'otobus-firmasi-save';

export interface OfflineReport extends TickSummary {
  awaySec: number;
  countedSec: number;
  moneyBefore: number;
  moneyAfter: number;
}

type Listener = () => void;

class Store {
  state: GameState | null = null;
  offline: OfflineReport | null = null;
  toast: { text: string; tone: 'good' | 'bad'; id: number } | null = null;
  /** son saniyede kasaya giren para (üst bardaki uçan rakam) */
  flow = { amount: 0, id: 0 };
  oldSave = false;
  private version = 0;
  private listeners = new Set<Listener>();
  private timer: number | undefined;
  private lastTick = 0;
  private lastSave = 0;
  private flowAcc = 0;
  private flowAt = 0;

  constructor() {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
      this.oldSave = !raw && !!localStorage.getItem('otobus-firmasi-save-v1');
    } catch {
      raw = null;
    }
    const s = deserialize(raw);
    if (s) {
      this.state = s;
      this.catchUp(Date.now() - s.lastSeen);
    }
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getVersion = () => this.version;

  emit() {
    this.version++;
    for (const l of this.listeners) l();
  }

  start(s: GameState) {
    this.state = s;
    this.save();
    this.emit();
  }

  /** Motor eylemini canlı duruma uygula. */
  act<R extends ActionResult>(fn: (s: GameState) => R | void, okText?: string): R | void {
    if (!this.state) return;
    const res = fn(this.state);
    if (res && !res.ok) {
      this.showToast(res.reason, 'bad');
      play('bad');
    } else if (okText) this.showToast(okText, 'good');
    this.drainFx();
    this.save();
    this.emit();
    return res;
  }

  showToast(text: string, tone: 'good' | 'bad') {
    const id = Date.now() + Math.random();
    this.toast = { text, tone, id };
    this.emit();
    window.setTimeout(() => {
      if (this.toast?.id === id) {
        this.toast = null;
        this.emit();
      }
    }, 2600);
  }

  dismissOffline() {
    this.offline = null;
    this.emit();
  }

  reset() {
    this.state = null;
    this.offline = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* depolama yok */
    }
    this.emit();
  }

  private drainFx() {
    const s = this.state;
    if (!s || !s.fx.length) return;
    for (const f of s.fx) play(f);
    s.fx.length = 0;
  }

  private catchUp(awayMs: number) {
    if (!this.state) return;
    const awaySec = awayMs / 1000;
    if (awaySec < 60) return;
    const countedSec = Math.min(awaySec, OFFLINE_CAP_SEC);
    const before = this.state.money;
    const sum: TickSummary = { trips: 0, pax: 0, revenue: 0, cost: 0, days: 0 };
    advance(this.state, countedSec * HOURS_PER_SEC, OFFLINE_EFFICIENCY, sum);
    this.state.fx.length = 0;
    this.offline = { ...sum, awaySec, countedSec, moneyBefore: before, moneyAfter: this.state.money };
  }

  run() {
    if (this.timer) return;
    this.lastTick = performance.now();
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'hidden') this.save();
      else if (this.state) {
        const away = Date.now() - this.state.lastSeen;
        if (away > 60_000) {
          this.catchUp(away);
          this.save();
          this.emit();
        }
        this.lastTick = performance.now();
      }
    });
    this.timer = window.setInterval(() => {
      const t = performance.now();
      const dt = Math.min(1, (t - this.lastTick) / 1000);
      this.lastTick = t;
      const s = this.state;
      if (!s || document.visibilityState === 'hidden') return;
      const speed = Date.now() < s.boostUntil ? 2 : 1;
      const before = s.today.revenue;
      const beforeDay = s.day;
      advance(s, dt * HOURS_PER_SEC * speed);
      if (s.day === beforeDay) this.flowAcc += Math.max(0, s.today.revenue - before);
      if (t - this.flowAt > 1000) {
        if (this.flowAcc > 0) this.flow = { amount: this.flowAcc, id: this.flow.id + 1 };
        this.flowAcc = 0;
        this.flowAt = t;
      }
      s.lastSeen = Date.now();
      this.drainFx();
      if (t - this.lastSave > 5000) this.save();
      this.emit();
    }, 100);
  }

  /** Kaydı taşınabilir bir koda çevir (başka cihaza aktarmak için). */
  exportCode() {
    if (!this.state) return '';
    const bytes = new TextEncoder().encode(serialize(this.state));
    let bin = '';
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return 'OF1:' + btoa(bin);
  }

  /** Kodu çöz ve oyunu o kayıttan sürdür. Başarılıysa true. */
  importCode(code: string) {
    try {
      const raw = code.trim().replace(/^OF1:/, '');
      const bin = atob(raw);
      const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
      const s = deserialize(new TextDecoder().decode(bytes));
      if (!s) return false;
      s.lastSeen = Date.now();
      this.offline = null;
      this.start(s);
      return true;
    } catch {
      return false;
    }
  }

  save() {
    if (!this.state) return;
    this.lastSave = performance.now();
    this.state.lastSeen = Date.now();
    try {
      localStorage.setItem(KEY, serialize(this.state));
    } catch {
      /* depolama yok: oyun bu oturumda yine çalışır */
    }
  }
}

export const store = new Store();

export function useGame() {
  useSyncExternalStore(store.subscribe, store.getVersion);
  return store;
}
