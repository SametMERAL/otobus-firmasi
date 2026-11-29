// Holds the live game state, runs the clock, saves to localStorage.
import { useSyncExternalStore } from 'react';
import {
  advance,
  deserialize,
  GameState,
  HOURS_PER_SEC,
  OFFLINE_CAP_SEC,
  OFFLINE_EFFICIENCY,
  serialize,
  TickSummary,
  ActionResult,
} from './engine';

const KEY = 'otobus-firmasi-save-v1';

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
  private version = 0;
  private listeners = new Set<Listener>();
  private timer: number | undefined;
  private lastTick = 0;
  private lastSave = 0;

  constructor() {
    let raw: string | null = null;
    try {
      raw = localStorage.getItem(KEY);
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

  /** Run an engine action against the live state. */
  act(fn: (s: GameState) => ActionResult | void, okText?: string) {
    if (!this.state) return;
    const res = fn(this.state);
    if (res && !res.ok) this.showToast(res.reason, 'bad');
    else if (okText) this.showToast(okText, 'good');
    this.save();
    this.emit();
  }

  showToast(text: string, tone: 'good' | 'bad') {
    const id = Date.now();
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
      /* storage unavailable */
    }
    this.emit();
  }

  private catchUp(awayMs: number) {
    if (!this.state) return;
    const awaySec = awayMs / 1000;
    if (awaySec < 60) return;
    const countedSec = Math.min(awaySec, OFFLINE_CAP_SEC);
    const before = this.state.money;
    const sum: TickSummary = { trips: 0, pax: 0, revenue: 0, cost: 0, days: 0 };
    advance(this.state, countedSec * HOURS_PER_SEC, OFFLINE_EFFICIENCY, sum);
    this.offline = { ...sum, awaySec, countedSec, moneyBefore: before, moneyAfter: this.state.money };
  }

  run() {
    if (this.timer) return;
    this.lastTick = performance.now();
    const onVis = () => {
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
    };
    document.addEventListener('visibilitychange', onVis);
    this.timer = window.setInterval(() => {
      const now = performance.now();
      const dt = Math.min(1, (now - this.lastTick) / 1000);
      this.lastTick = now;
      const s = this.state;
      if (!s || document.visibilityState === 'hidden') return;
      const speed = Date.now() < s.boostUntil ? 2 : 1;
      advance(s, dt * HOURS_PER_SEC * speed);
      s.lastSeen = Date.now();
      if (now - this.lastSave > 5000) this.save();
      this.emit();
    }, 100);
  }

  save() {
    if (!this.state) return;
    this.lastSave = performance.now();
    this.state.lastSeen = Date.now();
    try {
      localStorage.setItem(KEY, serialize(this.state));
    } catch {
      /* storage unavailable: game still runs this session */
    }
  }
}

export const store = new Store();

export function useGame() {
  useSyncExternalStore(store.subscribe, store.getVersion);
  return store;
}
