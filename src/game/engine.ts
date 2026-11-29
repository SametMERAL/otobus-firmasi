// Pure game simulation. No React, no DOM: easy to test and to reuse on any platform.
import { BUS_MODELS, CITY, IKRAM, MODEL, RIVAL_NAMES } from './data';

export const SAVE_VERSION = 1;
/** game hours per real second at 1x speed (1 game day = 60 s) */
export const HOURS_PER_SEC = 24 / 60;
export const DIESEL_PRICE = 52; // ₺ / litre
export const WAGE_PER_BUS = 6_500; // şoför + muavin, ₺ / day
export const OFFICE_RENT = 5_000; // ₺ / day / yazıhane
export const TESIS_COST = 2_500_000;
export const KARGO_COST = 8_000_000;
export const KARGO_UNLOCK = 30_000_000;
export const OFFLINE_CAP_SEC = 30 * 60;
export const OFFLINE_EFFICIENCY = 0.5;
export const START_MONEY = 3_000_000;

export interface Rival {
  name: string;
  priceMul: number;
  quality: number;
  cutDays: number;
}

export interface DayStat {
  day: number;
  revenue: number;
  cost: number;
  pax: number;
  trips: number;
}

export interface Route {
  id: string;
  a: string;
  b: string;
  dist: number;
  priceMul: number;
  ikram: number;
  rivals: Rival[];
  tesis: boolean;
  today: DayStat;
  yesterday: DayStat;
  lastOcc: number;
}

export interface Bus {
  id: string;
  plate: string;
  model: string;
  routeId: string | null;
  progress: number;
  /** 0: a→b, 1: b→a */
  dir: 0 | 1;
  trips: number;
  ageDays: number;
}

export interface LogItem {
  id: number;
  day: number;
  text: string;
  tone: 'good' | 'bad' | 'info';
}

export interface GameState {
  version: number;
  firm: string;
  startCity: string;
  money: number;
  day: number;
  hour: number;
  reputation: number;
  offices: string[];
  routes: Route[];
  buses: Bus[];
  log: LogItem[];
  history: DayStat[];
  today: DayStat;
  boostUntil: number;
  bonusReadyAt: number;
  festivalDays: number;
  kargo: boolean;
  claimedGoals: string[];
  busCounter: number;
  logCounter: number;
  lastSeen: number;
}

// ---------- helpers ----------

export function emptyDay(day: number): DayStat {
  return { day, revenue: 0, cost: 0, pax: 0, trips: 0 };
}

export function routeId(a: string, b: string) {
  return [a, b].sort().join('-');
}

/** Road distance in km (great-circle × road factor). */
export function roadDistance(a: string, b: string) {
  const A = CITY[a];
  const B = CITY[b];
  const R = 6371;
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(B.lat - A.lat);
  const dLon = toRad(B.lon - A.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(A.lat)) * Math.cos(toRad(B.lat)) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)) * 1.22);
}

/** Fair ticket price for a distance, ₺. */
export function fairPrice(dist: number) {
  return Math.round((120 + dist * 2.1) / 5) * 5;
}

export function ticketPrice(r: Route) {
  return Math.round((fairPrice(r.dist) * r.priceMul) / 5) * 5;
}

export function tripHours(dist: number, speed: number) {
  return dist / speed + 0.75; // +45 dk mola
}

export function officeCost(cityId: string) {
  return Math.round((300_000 + CITY[cityId].pop * 120_000) / 50_000) * 50_000;
}

export function licenseCost(dist: number) {
  return Math.round((dist * 900) / 10_000) * 10_000;
}

/** 0..1 how busy a city pair is */
export function popularity(a: string, b: string) {
  return Math.min(1, Math.sqrt(CITY[a].pop * CITY[b].pop) / 8);
}

function distFactor(dist: number) {
  if (dist < 150) return 0.7;
  if (dist <= 900) return 1;
  return Math.max(0.5, 1 - ((dist - 900) / 600) * 0.5);
}

/** passengers per day (both directions) the whole market would carry */
export function routePotential(r: Route, festival: boolean) {
  const p = popularity(r.a, r.b);
  return (2600 * Math.pow(p, 0.8) * distFactor(r.dist) + 150) * (festival ? 1.6 : 1);
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

function makeRivals(a: string, b: string): Rival[] {
  const id = routeId(a, b);
  const n = Math.min(3, Math.floor(popularity(a, b) * 3.2 + hash(id + 'n') * 0.9));
  const used = new Set<string>();
  const rivals: Rival[] = [];
  for (let i = 0; i < n; i++) {
    let idx = Math.floor(hash(id + i) * RIVAL_NAMES.length);
    while (used.has(RIVAL_NAMES[idx])) idx = (idx + 1) % RIVAL_NAMES.length;
    used.add(RIVAL_NAMES[idx]);
    rivals.push({
      name: RIVAL_NAMES[idx],
      priceMul: 0.88 + hash(id + 'p' + i) * 0.22,
      quality: 0.85 + hash(id + 'q' + i) * 0.3,
      cutDays: 0,
    });
  }
  return rivals;
}

export function busesOn(s: GameState, rid: string) {
  return s.buses.filter((b) => b.routeId === rid);
}

export interface RouteMarket {
  price: number;
  fair: number;
  potential: number;
  share: number;
  demand: number;
  seatsPerDay: number;
  occupancy: number;
}

export function routeMarket(s: GameState, r: Route): RouteMarket {
  const fair = fairPrice(r.dist);
  const price = ticketPrice(r);
  const buses = busesOn(s, r.id);
  let seatsPerDay = 0;
  let comfortSum = 0;
  for (const b of buses) {
    const m = MODEL[b.model];
    seatsPerDay += m.seats * (24 / tripHours(r.dist, m.speed));
    comfortSum += m.comfort;
  }
  const avgComfort = buses.length ? comfortSum / buses.length : 2;
  const tolerance = 1 + 0.05 * (avgComfort - 1) + IKRAM[r.ikram].tolerance;
  const yourAttr = Math.pow(tolerance / r.priceMul, 2.2) * (0.7 + s.reputation / 200);
  let rivalAttr = 0;
  for (const rv of r.rivals) {
    const p = rv.priceMul * (rv.cutDays > 0 ? 0.8 : 1);
    rivalAttr += Math.pow(1 / p, 2.2) * rv.quality;
  }
  const share = yourAttr / (yourAttr + rivalAttr);
  const potential = routePotential(r, s.festivalDays > 0);
  const demand = potential * share;
  const occupancy = seatsPerDay > 0 ? Math.min(0.98, demand / seatsPerDay) : 0;
  return { price, fair, potential, share, demand, seatsPerDay, occupancy };
}

export function busValue(b: Bus) {
  const m = MODEL[b.model];
  return Math.round(m.price * Math.max(0.35, 0.75 - b.ageDays / 1200));
}

export function firmValue(s: GameState) {
  let v = s.money;
  for (const b of s.buses) v += busValue(b);
  for (const o of s.offices) v += officeCost(o) * 0.6;
  for (const r of s.routes) {
    v += licenseCost(r.dist) * 0.5;
    if (r.tesis) v += TESIS_COST * 0.7;
  }
  return Math.round(v);
}

function pushLog(s: GameState, text: string, tone: LogItem['tone'] = 'info') {
  s.log.unshift({ id: ++s.logCounter, day: s.day, text, tone });
  if (s.log.length > 40) s.log.length = 40;
}

/** Capital spending: leaves the cash box but not the daily P&L. */
function spend(s: GameState, amount: number) {
  s.money -= amount;
}

function addMoney(s: GameState, amount: number, r?: Route) {
  s.money += amount;
  if (amount >= 0) {
    s.today.revenue += amount;
    if (r) r.today.revenue += amount;
  } else {
    s.today.cost -= amount;
    if (r) r.today.cost -= amount;
  }
}

// ---------- creation ----------

export function newGame(firm: string, startCity: string): GameState {
  const s: GameState = {
    version: SAVE_VERSION,
    firm: firm.trim() || 'Yıldırım Turizm',
    startCity,
    money: START_MONEY,
    day: 1,
    hour: 6,
    reputation: 50,
    offices: [startCity],
    routes: [],
    buses: [],
    log: [],
    history: [],
    today: emptyDay(1),
    boostUntil: 0,
    bonusReadyAt: 0,
    festivalDays: 0,
    kargo: false,
    claimedGoals: [],
    busCounter: 0,
    logCounter: 0,
    lastSeen: Date.now(),
  };
  addBus(s, 'emektar');
  pushLog(s, `${s.firm} kuruldu. ${CITY[startCity].name} yazıhanesi açıldı, ilk otobüs garajda.`, 'good');
  return s;
}

function addBus(s: GameState, model: string) {
  s.busCounter++;
  const initials = s.firm
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .toLocaleUpperCase('tr-TR')
    .replace(/[^A-ZÇĞİÖŞÜ]/g, '')
    .slice(0, 3)
    .padEnd(2, 'X');
  const plate = `${String(CITY[s.startCity].plate).padStart(2, '0')} ${initials} ${String(s.busCounter).padStart(3, '0')}`;
  const bus: Bus = { id: 'b' + s.busCounter, plate, model, routeId: null, progress: 0, dir: 0, trips: 0, ageDays: 0 };
  s.buses.push(bus);
  return bus;
}

// ---------- actions (mutate a draft; caller clones) ----------

export type ActionResult = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): ActionResult => ({ ok: false, reason });
const OK: ActionResult = { ok: true };

export function openOffice(s: GameState, city: string): ActionResult {
  if (s.offices.includes(city)) return fail('Bu şehirde zaten yazıhanen var.');
  const cost = officeCost(city);
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  s.offices.push(city);
  pushLog(s, `${CITY[city].name} terminalinde yazıhane açıldı.`, 'good');
  return OK;
}

export function openRoute(s: GameState, a: string, b: string): ActionResult {
  if (!s.offices.includes(a) || !s.offices.includes(b)) return fail('İki şehirde de yazıhanen olmalı.');
  const id = routeId(a, b);
  if (s.routes.some((r) => r.id === id)) return fail('Bu hat zaten senin.');
  const dist = roadDistance(a, b);
  const cost = licenseCost(dist);
  if (s.money < cost) return fail('Ruhsat için kasada yeterli para yok.');
  spend(s, cost);
  const [x, y] = [a, b].sort();
  s.routes.push({
    id,
    a: x,
    b: y,
    dist,
    priceMul: 1,
    ikram: 1,
    rivals: makeRivals(x, y),
    tesis: false,
    today: emptyDay(s.day),
    yesterday: emptyDay(s.day - 1),
    lastOcc: 0,
  });
  pushLog(s, `${CITY[a].name} ⇄ ${CITY[b].name} hat ruhsatı alındı.`, 'good');
  return OK;
}

export function buyBus(s: GameState, model: string): ActionResult {
  const m = MODEL[model];
  if (s.money < m.price) return fail('Kasada yeterli para yok.');
  spend(s, m.price);
  const b = addBus(s, model);
  pushLog(s, `Yeni otobüs: ${m.name} (${b.plate}).`, 'good');
  return OK;
}

export function sellBus(s: GameState, busId: string): ActionResult {
  const i = s.buses.findIndex((b) => b.id === busId);
  if (i < 0) return fail('Otobüs bulunamadı.');
  if (s.buses.length === 1) return fail('Son otobüsünü satamazsın.');
  const b = s.buses[i];
  const value = busValue(b);
  s.money += value;
  s.buses.splice(i, 1);
  pushLog(s, `${b.plate} satıldı: +${value.toLocaleString('tr-TR')} ₺`);
  return OK;
}

export function assignBus(s: GameState, busId: string, rid: string | null): ActionResult {
  const b = s.buses.find((x) => x.id === busId);
  if (!b) return fail('Otobüs bulunamadı.');
  b.routeId = rid;
  b.progress = 0;
  b.dir = 0;
  return OK;
}

export function assignIdleTo(s: GameState, rid: string): ActionResult {
  const idle = s.buses.find((b) => !b.routeId);
  if (!idle) return fail('Boşta otobüs yok. Filo sekmesinden yeni otobüs al.');
  return assignBus(s, idle.id, rid);
}

export function unassignFrom(s: GameState, rid: string): ActionResult {
  const on = busesOn(s, rid);
  if (!on.length) return fail('Bu hatta otobüs yok.');
  // pull the one with least progress back to garage
  on.sort((x, y) => x.progress - y.progress);
  return assignBus(s, on[0].id, null);
}

export function setPrice(s: GameState, rid: string, mul: number): ActionResult {
  const r = s.routes.find((x) => x.id === rid);
  if (!r) return fail('Hat bulunamadı.');
  r.priceMul = Math.min(1.6, Math.max(0.6, Math.round(mul * 100) / 100));
  return OK;
}

export function setIkram(s: GameState, rid: string, level: number): ActionResult {
  const r = s.routes.find((x) => x.id === rid);
  if (!r) return fail('Hat bulunamadı.');
  r.ikram = Math.max(0, Math.min(3, level));
  return OK;
}

export function buildTesis(s: GameState, rid: string): ActionResult {
  const r = s.routes.find((x) => x.id === rid);
  if (!r) return fail('Hat bulunamadı.');
  if (r.tesis) return fail('Bu hatta zaten mola tesisin var.');
  if (s.money < TESIS_COST) return fail('Kasada yeterli para yok.');
  spend(s, TESIS_COST);
  r.tesis = true;
  pushLog(s, `${CITY[r.a].name} ⇄ ${CITY[r.b].name} yolunda mola tesisi açıldı. Rakip otobüsler de sende mola verecek.`, 'good');
  return OK;
}

export function buyKargo(s: GameState): ActionResult {
  if (s.kargo) return fail('Kargo zaten açık.');
  if (firmValue(s) < KARGO_UNLOCK) return fail('Firma değerin henüz yetmiyor.');
  if (s.money < KARGO_COST) return fail('Kasada yeterli para yok.');
  spend(s, KARGO_COST);
  s.kargo = true;
  pushLog(s, 'Bagajda kargo hizmeti başladı. Her sefer artık kargo da taşıyor.', 'good');
  return OK;
}

export function claimBonus(s: GameState, now: number): ActionResult {
  if (now < s.bonusReadyAt) return fail('Bonus henüz hazır değil.');
  const amount = Math.max(250_000, Math.round(Math.max(0, lastNet(s)) * 0.5));
  s.money += amount;
  s.bonusReadyAt = now + 5 * 60 * 1000;
  pushLog(s, `Reklam bonusu: +${amount.toLocaleString('tr-TR')} ₺`, 'good');
  return OK;
}

export function startBoost(s: GameState, now: number, minutes: number) {
  s.boostUntil = Math.max(now, s.boostUntil) + minutes * 60 * 1000;
}

export function lastNet(s: GameState) {
  const d = s.history[s.history.length - 1];
  return d ? d.revenue - d.cost : 0;
}

// ---------- goals ----------

export interface Goal {
  id: string;
  title: string;
  reward: number;
  done: (s: GameState) => boolean;
}

export const GOALS: Goal[] = [
  { id: 'office2', title: 'İkinci bir şehirde yazıhane aç', reward: 300_000, done: (s) => s.offices.length >= 2 },
  { id: 'route1', title: 'İlk hat ruhsatını al', reward: 400_000, done: (s) => s.routes.length >= 1 },
  { id: 'assign', title: 'Bir otobüsü hatta çıkar', reward: 300_000, done: (s) => s.buses.some((b) => b.routeId) },
  { id: 'trips10', title: '10 sefer tamamla', reward: 500_000, done: (s) => s.buses.reduce((n, b) => n + b.trips, 0) >= 10 },
  { id: 'fleet3', title: 'Filonu 3 otobüse çıkar', reward: 600_000, done: (s) => s.buses.length >= 3 },
  { id: 'routes3', title: '3 hatta sefer yap', reward: 1_500_000, done: (s) => new Set(s.buses.map((b) => b.routeId).filter(Boolean)).size >= 3 },
  { id: 'tesis', title: 'Bir mola tesisi aç', reward: 1_500_000, done: (s) => s.routes.some((r) => r.tesis) },
  { id: 'value50', title: 'Firma değerini 50 M ₺ yap', reward: 5_000_000, done: (s) => firmValue(s) >= 50_000_000 },
  { id: 'fleet15', title: 'Filonu 15 otobüse çıkar', reward: 10_000_000, done: (s) => s.buses.length >= 15 },
];

export function claimGoal(s: GameState, id: string): ActionResult {
  const g = GOALS.find((x) => x.id === id);
  if (!g || s.claimedGoals.includes(id) || !g.done(s)) return fail('Hedef henüz tamamlanmadı.');
  s.claimedGoals.push(id);
  s.money += g.reward;
  pushLog(s, `Hedef tamamlandı: ${g.title} (+${g.reward.toLocaleString('tr-TR')} ₺)`, 'good');
  return OK;
}

// ---------- simulation ----------

export interface TickSummary {
  trips: number;
  pax: number;
  revenue: number;
  cost: number;
  days: number;
}

/** Advance the world by `hours` game hours. Mutates s. */
export function advance(s: GameState, hours: number, efficiency = 1, summary?: TickSummary) {
  const STEP = 0.25;
  let left = hours;
  while (left > 0) {
    const dt = Math.min(STEP, left);
    left -= dt;
    // cache market per step
    const markets = new Map<string, RouteMarket>();
    for (const r of s.routes) markets.set(r.id, routeMarket(s, r));
    for (const b of s.buses) {
      if (!b.routeId) continue;
      const r = s.routes.find((x) => x.id === b.routeId);
      if (!r) {
        b.routeId = null;
        continue;
      }
      const m = MODEL[b.model];
      const dur = tripHours(r.dist, m.speed);
      b.progress += dt;
      if (b.progress >= dur) {
        b.progress -= dur;
        completeTrip(s, b, r, markets.get(r.id)!, efficiency, summary);
        b.dir = b.dir === 0 ? 1 : 0;
      }
    }
    s.hour += dt;
    if (s.hour >= 24) {
      s.hour -= 24;
      endOfDay(s, summary);
    }
  }
}

function completeTrip(s: GameState, b: Bus, r: Route, mk: RouteMarket, eff: number, sum?: TickSummary) {
  const m = MODEL[b.model];
  const jitter = 0.92 + Math.random() * 0.13;
  const pax = Math.max(0, Math.min(m.seats, Math.round(m.seats * mk.occupancy * jitter)));
  let revenue = pax * mk.price;
  if (s.kargo) revenue += r.dist * 18;
  const fuel = r.dist * m.fuelPerKm * DIESEL_PRICE;
  const ikram = pax * IKRAM[r.ikram].costPerPax;
  let cost = fuel + ikram;
  const breakChance = m.breakdown * (1 + b.ageDays / 365);
  if (Math.random() < breakChance) {
    revenue *= 0.5;
    cost += 25_000;
    s.reputation = Math.max(0, s.reputation - 0.25);
    pushLog(s, `${b.plate} ${CITY[b.dir === 0 ? r.a : r.b].name} çıkışında arıza yaptı. Yolculara yarı iade.`, 'bad');
  }
  if (r.tesis) revenue += pax * 45; // own passengers spend at your rest stop
  revenue = Math.round(revenue * eff);
  cost = Math.round(cost);
  addMoney(s, revenue, r);
  addMoney(s, -cost, r);
  s.today.pax += pax;
  s.today.trips += 1;
  r.today.pax += pax;
  r.today.trips += 1;
  r.lastOcc = m.seats ? pax / m.seats : 0;
  b.trips += 1;
  if (sum) {
    sum.trips += 1;
    sum.pax += pax;
    sum.revenue += revenue;
    sum.cost += cost;
  }
}

function endOfDay(s: GameState, sum?: TickSummary) {
  // fixed costs
  for (const r of s.routes) {
    const n = busesOn(s, r.id).length;
    // wages charged per route for the buses on it
    if (n) addMoney(s, -n * WAGE_PER_BUS, r);
    // rest stop income from rival coaches
    if (r.tesis) addMoney(s, r.rivals.length * 4 * 32 * 45, r);
  }
  const idle = s.buses.filter((b) => !b.routeId).length;
  if (idle) addMoney(s, -idle * WAGE_PER_BUS * 0.5);
  addMoney(s, -s.offices.length * OFFICE_RENT);
  if (sum) sum.days += 1;

  // reputation drifts towards what the service deserves
  const active = s.buses.filter((b) => b.routeId);
  const avgComfort = active.length ? active.reduce((n, b) => n + MODEL[b.model].comfort, 0) / active.length : 1;
  const avgIkram = s.routes.length ? s.routes.reduce((n, r) => n + IKRAM[r.ikram].rep, 0) / s.routes.length : 0;
  const target = Math.min(100, 28 + avgIkram + avgComfort * 7);
  s.reputation += (target - s.reputation) * 0.08;

  // rivals & events
  for (const r of s.routes) for (const rv of r.rivals) if (rv.cutDays > 0) rv.cutDays--;
  if (s.festivalDays > 0) s.festivalDays--;
  const withRivals = s.routes.filter((r) => r.rivals.length && busesOn(s, r.id).length);
  if (withRivals.length && Math.random() < 0.2) {
    const r = withRivals[Math.floor(Math.random() * withRivals.length)];
    const rv = r.rivals[Math.floor(Math.random() * r.rivals.length)];
    if (rv.cutDays === 0) {
      rv.cutDays = 4;
      pushLog(s, `${rv.name}, ${CITY[r.a].name} ⇄ ${CITY[r.b].name} hattında biletlerde %20 indirim başlattı!`, 'bad');
    }
  }
  if (s.festivalDays === 0 && s.day > 5 && Math.random() < 0.035) {
    s.festivalDays = 3;
    pushLog(s, 'Bayram geldi! 3 gün boyunca tüm hatlarda talep +%60.', 'good');
  }

  for (const b of s.buses) b.ageDays += 1;

  // roll the books
  s.history.push(s.today);
  if (s.history.length > 30) s.history.shift();
  s.day += 1;
  s.today = emptyDay(s.day);
  for (const r of s.routes) {
    r.yesterday = r.today;
    r.today = emptyDay(s.day);
  }
}

// ---------- persistence ----------

export function serialize(s: GameState) {
  return JSON.stringify(s);
}

export function deserialize(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as GameState;
    if (s.version !== SAVE_VERSION || !Array.isArray(s.buses)) return null;
    return s;
  } catch {
    return null;
  }
}

export function allModels() {
  return BUS_MODELS;
}
