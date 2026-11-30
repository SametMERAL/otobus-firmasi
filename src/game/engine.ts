// Saf oyun simülasyonu. React ve DOM yok: test edilebilir, her platformda çalışır.
import {
  BANK_BRANCH,
  BANK_LICENSE,
  BUS_MODELS,
  CHARTER_CLIENTS,
  CITY,
  CLUB_COST,
  COUNTRIES,
  COUNTRY,
  DISTRICT,
  AIR_SETUP,
  AIRPORTS,
  DESTINATIONS,
  DRIVER_NAMES,
  ELECTION_EVERY,
  FACTORY_COST,
  FACTORY_LEVEL_COST,
  FACULTIES,
  MARINA_SETUP,
  MARINAS,
  PARTY_COST,
  PLANES,
  PORT_SETUP,
  PORTS,
  RIVAL_PARTIES,
  SHIPS,
  UNI_CAMPUS,
  UNI_SETUP,
  YACHTS,
  FOREIGN_CITY,
  IKRAM,
  IST_OTOGAR_COST,
  KARGO_BRANCH,
  KARGO_SETUP,
  LEAGUES,
  LogoId,
  MANAGER,
  MANAGER_NAMES,
  MODEL,
  OPPONENTS,
  RIVAL_NAMES,
  SCHOOL_COST,
  SCHOOL_FEE,
  SCHOOL_SETUP,
  SCHOOL_UPGRADES,
  SectorId,
  STATION_COST,
  STATION_UPGRADES,
  STOCKS,
  Tier,
  TAXI_CAR,
  TAXI_MAX,
  TAXI_SETUP,
  TAXI_STAND,
  TIERS,
  TRANSFERS,
} from './data';

export const SAVE_VERSION = 6;
/** 1x hızda gerçek saniye başına oyun saati (1 oyun günü = 60 sn) */
export const HOURS_PER_SEC = 24 / 60;
export const DIESEL_PRICE = 52;
export const MUAVIN_PER_COACH = 2_000;
export const TESIS_COST = 5_000_000;
export const OFFLINE_CAP_SEC = 30 * 60;
export const OFFLINE_EFFICIENCY = 0.5;
export const START_MONEY = 1_500_000;
export const START_JETON = 20;
export const CITY_TURNOVER = 1.5; // şehir içinde yolcu iner biner: sefer başı koltuk × 1,5 bilet

// ---------- tipler ----------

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
  kind: 'ic' | 'yol';
  /** gelirin yazıldığı ülke kasası */
  country: string;
  /** İstanbul'dan yurt dışına gurbetçi hattı */
  intl: boolean;
  dist: number;
  priceMul: number;
  ikram: number;
  rivals: Rival[];
  tesis: boolean;
  today: DayStat;
  yesterday: DayStat;
}

export interface Bus {
  id: string;
  plate: string;
  model: string;
  routeId: string | null;
  progress: number;
  dir: 0 | 1;
  trips: number;
  ageDays: number;
  readyAt: number;
  delivered: boolean;
  charterId: string | null;
  returnRoute: string | null;
  country: string;
}

export interface Driver {
  id: string;
  name: string;
  stars: number;
  salary: number;
}

export interface Offer {
  id: string;
  client: string;
  text: string;
  buses: number;
  days: number;
  price: number;
  expiresAt: number;
  haggles: number;
  adBoost: boolean;
  firm: boolean;
}

export interface Charter {
  id: string;
  client: string;
  busIds: string[];
  endAt: number;
  price: number;
}

export interface Loan {
  id: string;
  principal: number;
  daily: number;
  daysLeft: number;
}

export interface Holding {
  id: string;
  price: number;
  shares: number;
  cost: number;
  hist: number[];
}

export interface PendingEvent {
  key: string;
  p: Record<string, string | number>;
}

export interface LogItem {
  id: number;
  day: number;
  text: string;
  tone: 'good' | 'bad' | 'info';
}

export interface Station {
  id: string;
  city: string;
  upgrades: string[];
}

export interface Club {
  name: string;
  city: string;
  tier: number;
  power: number;
  stadium: number;
  played: number;
  points: number;
  wins: number;
  draws: number;
  results: string[];
  season: number;
}

export interface TaxiStand {
  district: string;
  cars: number;
}

export interface School {
  id: string;
  district: string;
  cap: number;
  students: number;
  success: number;
  upgrades: string[];
}

export interface Ship {
  id: string;
  type: string;
  name: string;
  /** seferdeyse: hedef, dönüş saati, ödenecek € */
  voyage: { dest: string; endAt: number; eur: number } | null;
}

export interface Plane {
  id: string;
  type: string;
  reg: string;
  routeId: string | null;
}

export interface AirRoute {
  id: string;
  a: string;
  b: string;
  dist: number;
  yesterday: number;
}

export interface University {
  city: string;
  students: number;
  faculties: string[];
}

export interface Late {
  factory: { open: boolean; level: number; built: number };
  marina: { open: boolean; marinas: { id: string; yachts: Record<string, number> }[] };
  port: { open: boolean; ports: string[]; ships: Ship[] };
  air: { open: boolean; planes: Plane[]; routes: AirRoute[] };
  uni: { open: boolean; name: string; campuses: University[] };
  party: { open: boolean; name: string; color: string; support: Record<string, number>; mayors: string[]; nextElection: number; results: string[] };
}

export interface GameState {
  version: number;
  firm: string;
  color: string;
  logo: LogoId;
  startDistrict: string;
  money: number;
  jeton: number;
  day: number;
  hour: number;
  reputation: number;
  offices: string[];
  countries: string[];
  /** yurt dışı kasalar, yerel para birimiyle */
  wallets: Record<string, number>;
  /** canlı kurlar: 1 birim kaç ₺ */
  rates: Record<string, { rate: number; hist: number[] }>;
  routes: Route[];
  buses: Bus[];
  drivers: Driver[];
  candidates: Driver[];
  offers: Offer[];
  charters: Charter[];
  nextOfferAt: number;
  loans: Loan[];
  creditScore: number;
  negDays: number;
  gold: { price: number; grams: number; cost: number; hist: number[] };
  stocks: Holding[];
  event: PendingEvent | null;
  nextEventAt: number;
  mods: { fuelUp: number; viral: number; tip: string };
  log: LogItem[];
  history: DayStat[];
  today: DayStat;
  boostUntil: number;
  bonusReadyAt: number;
  festivalDays: number;
  kargo: boolean;
  kargoBranches: string[];
  stations: Station[];
  bank: { open: boolean; branches: string[]; taksit: boolean };
  club: Club | null;
  taxi: { open: boolean; stands: TaxiStand[] };
  edu: { open: boolean; schools: School[] };
  late: Late;
  managers: Partial<Record<SectorId, string>>;
  sectorDay: Record<string, number>;
  sectorPrev: Record<string, number>;
  sectorTotal: Record<string, number>;
  claimedGoals: string[];
  counter: number;
  busCounter: number;
  lastSeen: number;
  /** ses ve efekt kuyruğu (arayüz çalıp temizler) */
  fx: string[];
}

export type ActionResult = { ok: true } | { ok: false; reason: string };
const fail = (reason: string): ActionResult => ({ ok: false, reason });
const OK: ActionResult = { ok: true };

// ---------- düğümler: ilçe ve il ----------

export interface NodeInfo {
  id: string;
  name: string;
  kind: 'ilce' | 'il';
  lon: number;
  lat: number;
  /** milyon kişi */
  popM: number;
  tier: Tier;
  country: string;
}

export function node(id: string): NodeInfo {
  const d = DISTRICT[id];
  if (d) return { id, name: d.name, kind: 'ilce', lon: d.lon, lat: d.lat, popM: d.pop / 1000, tier: d.tier, country: 'tr' };
  const f = FOREIGN_CITY[id];
  if (f) return { id, name: f.name, kind: 'il', lon: f.lon, lat: f.lat, popM: f.pop, tier: 1, country: f.country };
  const c = CITY[id];
  return { id, name: id === 'ist' ? 'İstanbul Otogarı' : c.name, kind: 'il', lon: c.lon, lat: c.lat, popM: c.pop, tier: 1, country: 'tr' };
}

// ---------- para birimleri ve kasalar ----------

export function curOf(country: string) {
  return country === 'tr' ? '₺' : COUNTRY[country].cur;
}

/** Yerel fiyatlandırmada kullanılan sabit kur (1 birim kaç ₺). */
export function baseRate(country: string) {
  return country === 'tr' ? 1 : COUNTRY[country].base;
}

export function liveRate(s: GameState, country: string) {
  return country === 'tr' ? 1 : (s.rates[COUNTRY[country].code]?.rate ?? COUNTRY[country].base);
}

export function walletOf(s: GameState, country: string) {
  return country === 'tr' ? s.money : (s.wallets[country] ?? 0);
}

/** ₺ karşılığı bir tutar, o ülkenin kasasından ödenebilir mi? */
export function canPay(s: GameState, country: string, tl: number) {
  return walletOf(s, country) >= tl / baseRate(country) - 0.001;
}

/** ₺ karşılığı tutarı ülkenin yerel parasına çevir (gösterim ve ödeme). */
export function toLocal(country: string, tl: number) {
  return tl / baseRate(country);
}

function payIn(s: GameState, country: string, tl: number) {
  if (country === 'tr') s.money -= tl;
  else s.wallets[country] = (s.wallets[country] ?? 0) - tl / baseRate(country);
}

function gainIn(s: GameState, country: string, tl: number) {
  payIn(s, country, -tl);
}

export function nodeName(id: string) {
  return id === 'ist' ? 'İstanbul' : node(id).name;
}

function haversine(a: NodeInfo, b: NodeInfo) {
  const R = 6371;
  const r = (d: number) => (d * Math.PI) / 180;
  const dLat = r(b.lat - a.lat);
  const dLon = r(b.lon - a.lon);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export function roadDistance(a: string, b: string) {
  const A = node(a);
  const B = node(b);
  if (A.kind === 'ilce') return Math.max(4, Math.round(haversine(A, B) * 1.35));
  return Math.round(haversine(A, B) * 1.22);
}

export function routeId(a: string, b: string) {
  return [a, b].sort().join('~');
}

export function fairPrice(r: { a: string; b: string; kind: 'ic' | 'yol'; dist: number }) {
  if (r.kind === 'ic') {
    const f = (TIERS[node(r.a).tier].fare + TIERS[node(r.b).tier].fare) / 2;
    return Math.round((30 + r.dist * 1.3) * f);
  }
  const ca = node(r.a).country;
  const cb = node(r.b).country;
  const mul = ca === cb && ca !== 'tr' ? COUNTRY[ca].fareMul : 1;
  return Math.round(((120 + r.dist * 2.1) * mul) / 5) * 5;
}

export function ticketPrice(r: Route) {
  const p = fairPrice(r) * r.priceMul;
  return r.kind === 'ic' ? Math.round(p) : Math.round(p / 5) * 5;
}

export function tripHours(r: { kind: 'ic' | 'yol'; dist: number }, speed: number) {
  return r.dist / speed + (r.kind === 'ic' ? 0.15 : 0.75);
}

export function officeCost(id: string) {
  const d = DISTRICT[id];
  if (d) return TIERS[d.tier].terminal;
  if (id === 'ist') return IST_OTOGAR_COST;
  const f = FOREIGN_CITY[id];
  if (f) return Math.round(((1_000_000 + f.pop * 400_000) * Math.max(1, COUNTRY[f.country].fareMul * 0.7)) / 50_000) * 50_000;
  return Math.round((1_000_000 + CITY[id].pop * 400_000) / 50_000) * 50_000;
}

export function officeRent(id: string, s?: GameState) {
  if (s && isMayor(s, id)) return 0;
  if (DISTRICT[id]) return 2_000;
  return id === 'ist' ? 10_000 : 5_000;
}

export function licenseCost(kind: 'ic' | 'yol', dist: number) {
  if (kind === 'ic') return Math.round((50_000 + dist * 4_000) / 10_000) * 10_000;
  return Math.round((dist * 1_500) / 10_000) * 10_000;
}

/** 0..1 hat talebi */
export function popularity(a: string, b: string) {
  const A = node(a);
  const B = node(b);
  if (A.kind === 'ilce') return Math.min(1, Math.sqrt(A.popM * B.popM) / 0.8);
  return Math.min(1, Math.sqrt(A.popM * B.popM) / 8);
}

function distFactor(dist: number) {
  if (dist < 150) return 0.7;
  if (dist <= 900) return 1;
  return Math.max(0.5, 1 - ((dist - 900) / 600) * 0.5);
}

export function routePotential(s: GameState, r: Route) {
  const A = node(r.a);
  const B = node(r.b);
  let p: number;
  if (r.kind === 'ic') p = 9_000 * Math.sqrt(A.popM * B.popM) * (r.dist < 5 ? 0.75 : 1) * (0.9 + 0.1 * (A.tier + B.tier));
  else if (r.intl) {
    const far = node(r.a).country === 'tr' ? B : A;
    p = 700 * COUNTRY[far.country].gurbet * Math.sqrt(far.popM) + 100;
  } else p = 2600 * Math.pow(popularity(r.a, r.b), 0.8) * distFactor(r.dist) + 150;
  if (s.festivalDays > 0) p *= 1.6;
  if (s.mods.viral > 0) p *= 1.2;
  if (s.bank.open && s.bank.taksit) p *= 1.06;
  if (s.club && (s.club.city === r.a || s.club.city === r.b)) p *= 1.08 + 0.04 * s.club.tier;
  if (isMayor(s, r.a) || isMayor(s, r.b)) p *= 1.1;
  return p;
}

function hash(str: string) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

const FOREIGN_RIVALS: Record<string, string[]> = {
  de: ['Rhein Reisen', 'Nord Express', 'Gurbet Turizm'],
  bg: ['Balkan Tur', 'Trakya Hatları', 'Tuna Ekspres'],
  ge: ['Kafkas Yolu', 'Batum Lines', 'Mtkvari Tur'],
  az: ['Hazar Ekspres', 'Bakü Yolları', 'Kardeş Turizm'],
};

function makeRivals(kind: 'ic' | 'yol', a: string, b: string): Rival[] {
  const id = routeId(a, b);
  if (kind === 'ic') {
    const r: Rival[] = [{ name: 'Belediye Otobüsü', priceMul: 0.9, quality: 0.85, cutDays: 0 }];
    if (hash(id) > 0.45) r.push({ name: hash(id + 'x') > 0.5 ? 'Halk Otobüsü A.Ş.' : 'Boğaziçi Dolmuş', priceMul: 1, quality: 0.8, cutDays: 0 });
    return r;
  }
  const ca = node(a).country;
  const cb = node(b).country;
  if (ca !== 'tr' || cb !== 'tr') {
    const foreign = ca !== 'tr' ? ca : cb;
    const names = FOREIGN_RIVALS[foreign];
    const k = ca !== cb ? 2 : 1 + Math.floor(hash(id) * 2);
    return names.slice(0, k).map((name, i) => ({ name, priceMul: 0.9 + hash(id + i) * 0.2, quality: 0.85 + hash(id + 'q' + i) * 0.3, cutDays: 0 }));
  }
  const n = Math.min(3, Math.floor(popularity(a, b) * 3.2 + hash(id + 'n') * 0.9));
  const used = new Set<string>();
  const rivals: Rival[] = [];
  for (let i = 0; i < n; i++) {
    let idx = Math.floor(hash(id + i) * RIVAL_NAMES.length);
    while (used.has(RIVAL_NAMES[idx])) idx = (idx + 1) % RIVAL_NAMES.length;
    used.add(RIVAL_NAMES[idx]);
    rivals.push({ name: RIVAL_NAMES[idx], priceMul: 0.88 + hash(id + 'p' + i) * 0.22, quality: 0.85 + hash(id + 'q' + i) * 0.3, cutDays: 0 });
  }
  return rivals;
}

// ---------- zaman ve yardımcılar ----------

export function now(s: GameState) {
  return (s.day - 1) * 24 + s.hour;
}

function uid(s: GameState, p: string) {
  return p + ++s.counter;
}

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function emptyDay(day: number): DayStat {
  return { day, revenue: 0, cost: 0, pax: 0, trips: 0 };
}

function pushLog(s: GameState, text: string, tone: LogItem['tone'] = 'info') {
  s.log.unshift({ id: ++s.counter, day: s.day, text, tone });
  if (s.log.length > 50) s.log.length = 50;
}

function fx(s: GameState, sound: string) {
  if (s.fx.length < 12) s.fx.push(sound);
}

/** Yatırım harcaması: kasadan çıkar, günlük kâr tablosuna girmez. */
function spend(s: GameState, amount: number) {
  s.money -= amount;
}

function addMoney(s: GameState, amount: number, r?: { country: string; today?: DayStat }) {
  gainIn(s, r?.country ?? 'tr', amount);
  if (amount >= 0) {
    s.today.revenue += amount;
    if (r?.today) r.today.revenue += amount;
  } else {
    s.today.cost -= amount;
    if (r?.today) r.today.cost -= amount;
  }
}

function sectorIncome(s: GameState, key: string, amount: number) {
  addMoney(s, amount);
  s.sectorDay[key] = (s.sectorDay[key] ?? 0) + amount;
  s.sectorTotal[key] = (s.sectorTotal[key] ?? 0) + amount;
}

export function busesOn(s: GameState, rid: string) {
  return s.buses.filter((b) => b.routeId === rid && !b.charterId);
}

export function idleBuses(s: GameState) {
  return s.buses.filter((b) => b.delivered && !b.routeId && !b.charterId);
}

/** Şoförü olan ve hatta çalışan otobüsler. Kiralamadakiler önce şoför alır. */
export function runningIds(s: GameState) {
  const chartered = s.buses.filter((b) => b.charterId).length;
  let free = Math.max(0, s.drivers.length - chartered);
  const set = new Set<string>();
  for (const b of s.buses) {
    if (!b.delivered || !b.routeId || b.charterId) continue;
    if (free <= 0) break;
    set.add(b.id);
    free--;
  }
  return set;
}

export function driverShortage(s: GameState) {
  const need = s.buses.filter((b) => b.delivered && (b.routeId || b.charterId)).length;
  return Math.max(0, need - s.drivers.length);
}

function avgStars(s: GameState) {
  return s.drivers.length ? s.drivers.reduce((n, d) => n + d.stars, 0) / s.drivers.length : 2;
}

export function fuelDiscount(s: GameState) {
  return Math.min(0.15, s.stations.length * 0.015);
}

// ---------- pazar ----------

export interface RouteMarket {
  price: number;
  fair: number;
  potential: number;
  share: number;
  demand: number;
  seatsPerDay: number;
  occupancy: number;
}

export function routeMarket(s: GameState, r: Route, running?: Set<string>): RouteMarket {
  const fair = fairPrice(r);
  const price = ticketPrice(r);
  const run = running ?? runningIds(s);
  const buses = busesOn(s, r.id).filter((b) => run.has(b.id));
  const turn = r.kind === 'ic' ? CITY_TURNOVER : 1;
  let seatsPerDay = 0;
  let comfortSum = 0;
  for (const b of buses) {
    const m = MODEL[b.model];
    seatsPerDay += m.seats * turn * (24 / tripHours(r, m.speed));
    comfortSum += m.comfort;
  }
  const avgComfort = buses.length ? comfortSum / buses.length : 2;
  const tolerance = 1 + 0.05 * (avgComfort - 1) + (r.kind === 'yol' ? IKRAM[r.ikram].tolerance : 0);
  const yourAttr = Math.pow(tolerance / r.priceMul, 2.2) * (0.7 + s.reputation / 200);
  let rivalAttr = 0;
  for (const rv of r.rivals) rivalAttr += Math.pow(1 / (rv.priceMul * (rv.cutDays > 0 ? 0.8 : 1)), 2.2) * rv.quality;
  const share = yourAttr / (yourAttr + rivalAttr);
  const potential = routePotential(s, r);
  const demand = potential * share;
  const occupancy = seatsPerDay > 0 ? Math.min(0.98, demand / seatsPerDay) : 0;
  return { price, fair, potential, share, demand, seatsPerDay, occupancy };
}

// ---------- değer ----------

export function busValue(b: Bus) {
  const m = MODEL[b.model];
  return Math.round(m.price * Math.max(0.35, 0.75 - b.ageDays / 1200));
}

export function portfolioValue(s: GameState) {
  return s.gold.grams * s.gold.price + s.stocks.reduce((n, h) => n + h.shares * h.price, 0);
}

export function debt(s: GameState) {
  return s.loans.reduce((n, l) => n + l.daily * l.daysLeft, 0);
}

export function firmValue(s: GameState) {
  let v = s.money + portfolioValue(s) - debt(s);
  for (const c of s.countries) v += walletOf(s, c) * liveRate(s, c);
  for (const b of s.buses) v += busValue(b);
  for (const o of s.offices) v += officeCost(o) * 0.6;
  for (const r of s.routes) {
    v += licenseCost(r.kind, r.dist) * 0.5;
    if (r.tesis) v += TESIS_COST * 0.7;
  }
  v += s.stations.length * STATION_COST * 0.7;
  if (s.kargo) v += KARGO_SETUP * 0.5 + s.kargoBranches.length * KARGO_BRANCH * 0.6;
  if (s.bank.open) v += BANK_LICENSE * 0.7 + s.bank.branches.length * BANK_BRANCH * 0.8;
  if (s.club) v += CLUB_COST * (0.6 + s.club.tier * 0.4);
  for (const st of s.taxi.stands) v += st.cars * TAXI_CAR * 0.8;
  for (const sc of s.edu.schools) v += SCHOOL_COST[DISTRICT[sc.district].tier] * 0.8;
  v += lateValue(s);
  return Math.round(v);
}

// ---------- kuruluş ----------

function makeDriver(s: GameState, stars?: number): Driver {
  const st = stars ?? 1 + Math.floor(Math.random() * 5);
  return { id: uid(s, 'dr'), name: pick(DRIVER_NAMES), stars: st, salary: Math.round((2_500 + st * 900) / 100) * 100 };
}

function refreshCandidates(s: GameState) {
  s.candidates = [makeDriver(s), makeDriver(s), makeDriver(s)];
}

export function newGame(firm: string, color: string, logo: LogoId, startDistrict: string): GameState {
  const s: GameState = {
    version: SAVE_VERSION,
    firm: firm.trim() || 'Yıldırım Turizm',
    color,
    logo,
    startDistrict,
    money: START_MONEY,
    jeton: START_JETON,
    day: 1,
    hour: 6,
    reputation: 50,
    offices: [startDistrict],
    countries: [],
    wallets: {},
    rates: initRates(),
    routes: [],
    buses: [],
    drivers: [],
    candidates: [],
    offers: [],
    charters: [],
    nextOfferAt: 10,
    loans: [],
    creditScore: 600,
    negDays: 0,
    gold: { price: 5_900, grams: 0, cost: 0, hist: [5_900] },
    stocks: STOCKS.map((x) => ({ id: x.id, price: x.price, shares: 0, cost: 0, hist: [x.price] })),
    event: null,
    nextEventAt: 40,
    mods: { fuelUp: 0, viral: 0, tip: '' },
    log: [],
    history: [],
    today: emptyDay(1),
    boostUntil: 0,
    bonusReadyAt: 0,
    festivalDays: 0,
    kargo: false,
    kargoBranches: [],
    stations: [],
    bank: { open: false, branches: [], taksit: false },
    club: null,
    taxi: { open: false, stands: [] },
    edu: { open: false, schools: [] },
    late: newLate(),
    managers: {},
    sectorDay: {},
    sectorPrev: {},
    sectorTotal: {},
    claimedGoals: [],
    counter: 0,
    busCounter: 0,
    lastSeen: Date.now(),
    fx: [],
  };
  const b = addBus(s, 'midi');
  b.delivered = true;
  b.readyAt = 0;
  s.drivers.push({ ...makeDriver(s, 3), name: 'Mehmet Usta' });
  refreshCandidates(s);
  pushLog(s, `${s.firm} kuruldu. ${node(startDistrict).name} terminali açıldı, ilk midibüs ve Mehmet Usta hazır.`, 'good');
  return s;
}

function initRates() {
  const r: Record<string, { rate: number; hist: number[] }> = {};
  for (const c of COUNTRIES) if (!r[c.code]) r[c.code] = { rate: c.base, hist: [c.base] };
  return r;
}

const PLATE_PREFIX: Record<string, string> = { tr: '34', de: 'D', bg: 'BG', ge: 'GE', az: 'AZ' };

function addBus(s: GameState, model: string, country = 'tr') {
  s.busCounter++;
  const initials = s.firm
    .split(/\s+/)
    .map((w) => w[0] ?? '')
    .join('')
    .toLocaleUpperCase('tr-TR')
    .replace(/[^A-ZÇĞİÖŞÜ]/g, '')
    .slice(0, 3)
    .padEnd(2, 'X');
  const m = MODEL[model];
  const bus: Bus = {
    id: 'b' + s.busCounter,
    plate: `${PLATE_PREFIX[country] ?? '34'} ${initials} ${String(s.busCounter).padStart(3, '0')}`,
    model,
    routeId: null,
    progress: 0,
    dir: 0,
    trips: 0,
    ageDays: 0,
    readyAt: now(s) + m.delivery * 24,
    delivered: false,
    charterId: null,
    returnRoute: null,
    country,
  };
  s.buses.push(bus);
  return bus;
}

// ---------- eylemler ----------

export function openOffice(s: GameState, id: string): ActionResult {
  if (s.offices.includes(id)) return fail('Burada zaten terminalin var.');
  if (CITY[id] && id !== 'ist' && !s.offices.includes('ist')) return fail('Önce İstanbul Otogarı\'nı aç; şehirlerarası seferler oradan başlar.');
  const country = node(id).country;
  if (country !== 'tr' && !s.countries.includes(country)) return fail(`Önce ${COUNTRY[country].name} ülke ofisini kur.`);
  const cost = officeCost(id);
  if (!canPay(s, country, cost)) return fail(country === 'tr' ? 'Kasada yeterli para yok.' : `${COUNTRY[country].name} kasasında yeterli ${COUNTRY[country].cur} yok. Döviz ofisinden para aktar.`);
  payIn(s, country, cost);
  s.offices.push(id);
  fx(s, 'cash');
  if (id === 'ist') pushLog(s, 'İstanbul Otogarı\'nda yazıhane açıldı. Şehirlerarası seferler başlayabilir!', 'good');
  else pushLog(s, `${node(id).name} ${DISTRICT[id] ? 'terminali' : 'yazıhanesi'} açıldı.`, 'good');
  return OK;
}

export function openRoute(s: GameState, a: string, b: string): ActionResult {
  if (!s.offices.includes(a) || !s.offices.includes(b)) return fail('İki uçta da terminalin olmalı.');
  const A = node(a);
  const B = node(b);
  if (A.kind !== B.kind) return fail('İlçe hatları ilçeler arasında, şehirlerarası hatlar şehirler arasında açılır.');
  const intl = A.country !== B.country;
  if (intl && !(a === 'ist' || b === 'ist')) return fail('Yurt dışı hatları İstanbul Otogarı\'ndan kalkar.');
  const country = A.country !== 'tr' ? A.country : B.country;
  const id = routeId(a, b);
  if (s.routes.some((r) => r.id === id)) return fail('Bu hat zaten senin.');
  const kind = A.kind === 'ilce' ? 'ic' : 'yol';
  const dist = roadDistance(a, b);
  const cost = licenseCost(kind, dist) * (isMayor(s, a) || isMayor(s, b) ? 0.5 : 1);
  if (!canPay(s, country, cost)) return fail(country === 'tr' ? 'Ruhsat için kasada yeterli para yok.' : `Ruhsat ${COUNTRY[country].name} kasasından ödenir; yeterli ${COUNTRY[country].cur} yok.`);
  payIn(s, country, cost);
  const [x, y] = [a, b].sort();
  s.routes.push({ id, a: x, b: y, kind, country, intl, dist, priceMul: 1, ikram: kind === 'yol' ? 1 : 0, rivals: makeRivals(kind, x, y), tesis: false, today: emptyDay(s.day), yesterday: emptyDay(s.day - 1) });
  fx(s, 'cash');
  pushLog(s, `${nodeName(a)} ⇄ ${nodeName(b)} hat ruhsatı alındı.`, 'good');
  return OK;
}

export function busPrice(model: string, discount: boolean) {
  return Math.round(MODEL[model].price * (discount ? 0.9 : 1));
}

export function factoryDiscount(s: GameState) {
  return s.late.factory.open ? Math.min(0.45, 0.15 + 0.075 * (s.late.factory.level - 1)) : 0;
}

export function buyBus(s: GameState, model: string, discount = false, country = 'tr'): ActionResult {
  const price = Math.round(busPrice(model, discount) * (1 - factoryDiscount(s)));
  if (!canPay(s, country, price)) return fail(country === 'tr' ? 'Kasada yeterli para yok.' : `${COUNTRY[country].name} kasasında yeterli ${COUNTRY[country].cur} yok.`);
  payIn(s, country, price);
  const b = addBus(s, model, country);
  if (s.late.factory.open) {
    b.readyAt = now(s);
    s.late.factory.built += 1;
  }
  fx(s, 'cash');
  pushLog(s, `${MODEL[model].name} sipariş edildi (${b.plate}). Teslimat ${MODEL[model].delivery} gün.`, 'info');
  return OK;
}

export function rushCost(b: Bus) {
  return MODEL[b.model].cat === 'sehir' ? 3 : 8;
}

export function rushBus(s: GameState, busId: string, viaAd = false): ActionResult {
  const b = s.buses.find((x) => x.id === busId);
  if (!b || b.delivered) return fail('Bu otobüs zaten teslim edildi.');
  if (viaAd) {
    b.readyAt = Math.max(now(s), b.readyAt - 24);
    return OK;
  }
  const c = rushCost(b);
  if (s.jeton < c) return fail('Yeterli jetonun yok.');
  s.jeton -= c;
  b.readyAt = now(s);
  return OK;
}

export function sellBus(s: GameState, busId: string): ActionResult {
  const i = s.buses.findIndex((b) => b.id === busId);
  if (i < 0) return fail('Otobüs bulunamadı.');
  const b = s.buses[i];
  if (b.charterId) return fail('Kiradaki otobüs satılamaz.');
  if (s.buses.length === 1) return fail('Son otobüsünü satamazsın.');
  const value = b.delivered ? busValue(b) : Math.round(MODEL[b.model].price * 0.9);
  gainIn(s, b.country, value);
  s.buses.splice(i, 1);
  fx(s, 'cash');
  pushLog(s, `${b.plate} satıldı: +${value.toLocaleString('tr-TR')} ₺`);
  return OK;
}

function compatible(b: Bus, r: Route) {
  return (MODEL[b.model].cat === 'sehir') === (r.kind === 'ic') && b.country === r.country;
}

export function assignBus(s: GameState, busId: string, rid: string | null): ActionResult {
  const b = s.buses.find((x) => x.id === busId);
  if (!b) return fail('Otobüs bulunamadı.');
  if (b.charterId) return fail('Otobüs şu an kirada.');
  if (rid) {
    const r = s.routes.find((x) => x.id === rid);
    if (!r) return fail('Hat bulunamadı.');
    if (b.country !== r.country) return fail(`Bu hat ${r.country === 'tr' ? 'Türkiye' : COUNTRY[r.country].name} filosundan otobüs ister.`);
    if (!compatible(b, r)) return fail(r.kind === 'ic' ? 'İlçe hattına şehir otobüsü gerekir.' : 'Şehirlerarası hatta yolcu otobüsü gerekir.');
  }
  b.routeId = rid;
  b.progress = 0;
  b.dir = 0;
  if (rid && b.delivered) fx(s, 'horn');
  return OK;
}

export function assignIdleTo(s: GameState, rid: string): ActionResult {
  const r = s.routes.find((x) => x.id === rid);
  if (!r) return fail('Hat bulunamadı.');
  const idle = s.buses.find((b) => !b.routeId && !b.charterId && compatible(b, r) && b.delivered) ?? s.buses.find((b) => !b.routeId && !b.charterId && compatible(b, r));
  if (!idle)
    return fail(
      r.country !== 'tr'
        ? `${COUNTRY[r.country].name} garajında boşta yolcu otobüsü yok. Filo ekranında teslimat yerini ${COUNTRY[r.country].name} seç.`
        : r.kind === 'ic'
          ? 'Garajda boşta şehir otobüsü yok. Filo ekranından al.'
          : 'Garajda boşta yolcu otobüsü yok. Filo ekranından al.',
    );
  return assignBus(s, idle.id, rid);
}

export function unassignFrom(s: GameState, rid: string): ActionResult {
  const on = busesOn(s, rid);
  if (!on.length) return fail('Bu hatta otobüs yok.');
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
  if (r.kind !== 'yol') return fail('Mola tesisi şehirlerarası yollara kurulur.');
  if (r.tesis) return fail('Bu hatta zaten mola tesisin var.');
  if (s.money < TESIS_COST) return fail('Kasada yeterli para yok.');
  spend(s, TESIS_COST);
  r.tesis = true;
  fx(s, 'cash');
  pushLog(s, `${nodeName(r.a)} ⇄ ${nodeName(r.b)} yolunda mola tesisi açıldı.`, 'good');
  return OK;
}

// ---------- şoförler ----------

export function hireDriver(s: GameState, id: string): ActionResult {
  const i = s.candidates.findIndex((d) => d.id === id);
  if (i < 0) return fail('Aday bulunamadı.');
  const d = s.candidates[i];
  const fee = d.salary * 3;
  if (s.money < fee) return fail('İşe alım için kasada 3 günlük maaş olmalı.');
  spend(s, fee);
  s.drivers.push(d);
  s.candidates.splice(i, 1);
  s.candidates.push(makeDriver(s));
  fx(s, 'horn');
  pushLog(s, `${d.name} (${d.stars}★) direksiyona geçti.`, 'good');
  return OK;
}

export function fireDriver(s: GameState, id: string): ActionResult {
  const i = s.drivers.findIndex((d) => d.id === id);
  if (i < 0) return fail('Şoför bulunamadı.');
  const d = s.drivers[i];
  s.drivers.splice(i, 1);
  pushLog(s, `${d.name} işten ayrıldı.`);
  return OK;
}

// ---------- kiralama ve pazarlık ----------

function makeOffer(s: GameState, first = false): Offer {
  const t = pick(CHARTER_CLIENTS);
  const fleet = s.buses.length;
  const n = first ? 1 : Math.max(1, Math.min(3, Math.floor(Math.random() * (1 + fleet / 4)) + 1));
  const days = first ? 1 : 1 + Math.floor(Math.random() * 2);
  const avgVal = s.buses.reduce((x, b) => x + MODEL[b.model].price, 0) / Math.max(1, fleet);
  const perBusDay = 20_000 + Math.random() * 25_000 + avgVal * 0.01;
  return {
    id: uid(s, 'of'),
    client: t.client,
    text: t.text.replace('{n}', String(n)),
    buses: n,
    days,
    price: Math.round((n * days * perBusDay) / 1_000) * 1_000,
    expiresAt: now(s) + 36,
    haggles: 0,
    adBoost: false,
    firm: false,
  };
}

export function acceptOffer(s: GameState, id: string): ActionResult {
  const o = s.offers.find((x) => x.id === id);
  if (!o) return fail('Teklif artık yok.');
  const pool = s.buses.filter((b) => b.delivered && !b.charterId && b.country === 'tr');
  pool.sort((a, b) => (a.routeId ? 1 : 0) - (b.routeId ? 1 : 0));
  if (pool.length < o.buses) return fail(`Bu iş için ${o.buses} otobüs gerekiyor; teslim edilmiş ${pool.length} otobüsün var.`);
  const ch: Charter = { id: uid(s, 'ch'), client: o.client, busIds: [], endAt: now(s) + o.days * 24, price: o.price };
  for (const b of pool.slice(0, o.buses)) {
    b.returnRoute = b.routeId;
    b.routeId = null;
    b.charterId = ch.id;
    ch.busIds.push(b.id);
  }
  s.charters.push(ch);
  s.offers = s.offers.filter((x) => x.id !== id);
  fx(s, 'horn');
  pushLog(s, `${o.client} işi başladı: ${o.buses} otobüs ${o.days} gün yolda. Bitince ${o.price.toLocaleString('tr-TR')} ₺.`, 'good');
  return OK;
}

export function haggle(s: GameState, id: string, pct: number): ActionResult & { outcome?: 'yes' | 'final' | 'left' } {
  const o = s.offers.find((x) => x.id === id);
  if (!o) return fail('Teklif artık yok.');
  if (o.firm) return fail('Müşteri son teklifini verdi.');
  const chance = (pct <= 0.1 ? 0.72 : 0.4) - o.haggles * 0.15;
  if (Math.random() < chance) {
    o.price = Math.round((o.price * (1 + pct)) / 1_000) * 1_000;
    o.haggles += 1;
    fx(s, 'coin');
    return { ok: true, outcome: 'yes' };
  }
  if (Math.random() < 0.5) {
    s.offers = s.offers.filter((x) => x.id !== id);
    pushLog(s, `${o.client} pazarlıktan hoşlanmadı, başka firmaya gitti.`, 'bad');
    fx(s, 'bad');
    return { ok: true, outcome: 'left' };
  }
  o.firm = true;
  return { ok: true, outcome: 'final' };
}

export function adBoostOffer(s: GameState, id: string): ActionResult {
  const o = s.offers.find((x) => x.id === id);
  if (!o || o.adBoost) return fail('Bu teklife reklam bonusu zaten eklendi.');
  o.adBoost = true;
  o.price = Math.round((o.price * 1.1) / 1_000) * 1_000;
  return OK;
}

export function rejectOffer(s: GameState, id: string): ActionResult {
  s.offers = s.offers.filter((x) => x.id !== id);
  return OK;
}

// ---------- kredi ----------

export function creditLimit(s: GameState) {
  const base = 1_000_000 + Math.max(0, firmValue(s)) * 0.4 * (s.creditScore / 800);
  return Math.max(0, Math.round((base - debt(s)) / 50_000) * 50_000);
}

export function loanRate(s: GameState) {
  const r = 0.05 - ((s.creditScore - 300) / 700) * 0.03;
  return Math.max(0.01, r - (s.bank.open ? 0.01 : 0));
}

export function takeLoan(s: GameState, amount: number): ActionResult {
  if (amount <= 0) return fail('Tutar geçersiz.');
  if (amount > creditLimit(s)) return fail('Kredi limitin yetmiyor.');
  const total = amount * (1 + loanRate(s));
  s.loans.push({ id: uid(s, 'ln'), principal: amount, daily: Math.round(total / 30), daysLeft: 30 });
  s.money += amount;
  fx(s, 'cash');
  pushLog(s, `${amount.toLocaleString('tr-TR')} ₺ kredi çekildi. 30 gün taksitle ödenecek.`, 'info');
  return OK;
}

export function payoffLoan(s: GameState, id: string): ActionResult {
  const l = s.loans.find((x) => x.id === id);
  if (!l) return fail('Kredi bulunamadı.');
  const amount = Math.round(l.daily * l.daysLeft * 0.97);
  if (s.money < amount) return fail('Kapatmak için kasada yeterli para yok.');
  spend(s, amount);
  s.loans = s.loans.filter((x) => x.id !== id);
  s.creditScore = Math.min(1000, s.creditScore + 15);
  pushLog(s, 'Kredi erken kapatıldı. Kredi notun yükseldi.', 'good');
  return OK;
}

export function overdraftLimit(s: GameState) {
  return Math.round(300_000 + Math.max(0, firmValue(s)) * 0.1);
}

// ---------- ülkeler ve döviz ----------

export function openCountry(s: GameState, id: string): ActionResult {
  const c = COUNTRY[id];
  if (!c) return fail('Ülke bulunamadı.');
  if (s.countries.includes(id)) return fail('Bu ülkede zaten ofisin var.');
  if (!s.offices.includes('ist')) return fail('Yurt dışına açılmak için önce İstanbul Otogarı\'nı aç.');
  if (s.money < c.openCost) return fail('Kasada yeterli para yok.');
  spend(s, c.openCost);
  s.countries.push(id);
  s.wallets[id] = 0;
  s.offices.push(c.cities[0].id);
  fx(s, 'cash');
  pushLog(s, `${c.name} ofisi açıldı! ${c.cities[0].name}'de yazıhanen hazır. Döviz ofisinden ${c.cur} aktar, filo kur.`, 'good');
  return OK;
}

export const FX_SPREAD = 0.005;

/** `from` kasasından `amount` (yerel para) çıkar, `to` kasasına günün kuruyla çevirip yatır. */
export function exchange(s: GameState, from: string, to: string, amount: number): ActionResult {
  if (from === to) return fail('Aynı kasaya aktarılamaz.');
  if (amount <= 0 || walletOf(s, from) < amount - 0.001) return fail('Kaynak kasada yeterli para yok.');
  const tl = amount * liveRate(s, from);
  const got = (tl * (1 - FX_SPREAD)) / liveRate(s, to);
  if (from === 'tr') s.money -= amount;
  else s.wallets[from] -= amount;
  if (to === 'tr') s.money += got;
  else s.wallets[to] = (s.wallets[to] ?? 0) + got;
  fx(s, 'coin');
  return OK;
}

export function exchangeQuote(s: GameState, from: string, to: string, amount: number) {
  return (amount * liveRate(s, from) * (1 - FX_SPREAD)) / liveRate(s, to);
}

// ---------- altın ve borsa ----------

export function buyGold(s: GameState, grams: number): ActionResult {
  const cost = Math.round(grams * s.gold.price * 1.01);
  if (grams <= 0 || s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  s.gold.grams += grams;
  s.gold.cost += cost;
  fx(s, 'coin');
  return OK;
}

export function sellGold(s: GameState, grams: number): ActionResult {
  const g = Math.min(grams, s.gold.grams);
  if (g <= 0) return fail('Satacak altının yok.');
  const value = Math.round(g * s.gold.price * 0.99);
  s.gold.cost = s.gold.grams ? s.gold.cost * (1 - g / s.gold.grams) : 0;
  s.gold.grams -= g;
  s.money += value;
  fx(s, 'cash');
  return OK;
}

export function buyStock(s: GameState, id: string, amount: number): ActionResult {
  const h = s.stocks.find((x) => x.id === id);
  if (!h) return fail('Hisse bulunamadı.');
  const shares = Math.floor(Math.min(amount, s.money) / (h.price * 1.002));
  if (shares <= 0) return fail('Kasada yeterli para yok.');
  const cost = Math.round(shares * h.price * 1.002);
  spend(s, cost);
  h.shares += shares;
  h.cost += cost;
  fx(s, 'coin');
  return OK;
}

export function sellStock(s: GameState, id: string, fraction: number): ActionResult {
  const h = s.stocks.find((x) => x.id === id);
  if (!h || h.shares <= 0) return fail('Bu hisseden elinde yok.');
  const shares = Math.max(1, Math.floor(h.shares * fraction));
  const value = Math.round(shares * h.price * 0.998);
  h.cost = h.cost * (1 - shares / h.shares);
  h.shares -= shares;
  s.money += value;
  fx(s, 'cash');
  return OK;
}

function gauss() {
  return Math.sqrt(-2 * Math.log(Math.random() || 1e-9)) * Math.cos(2 * Math.PI * Math.random());
}

function marketDay(s: GameState) {
  for (const code of Object.keys(s.rates)) {
    const x = s.rates[code];
    x.rate = Math.round(x.rate * (1 + 0.0007 + gauss() * 0.007) * 100) / 100;
    x.hist.push(x.rate);
    if (x.hist.length > 30) x.hist.shift();
  }
  s.gold.price = Math.round(s.gold.price * (1 + 0.0006 + gauss() * 0.012));
  s.gold.hist.push(s.gold.price);
  if (s.gold.hist.length > 30) s.gold.hist.shift();
  for (const h of s.stocks) {
    const def = STOCKS.find((x) => x.id === h.id)!;
    let ret = 0.0005 + gauss() * def.vol;
    if (s.mods.tip) {
      const [tid, dir] = s.mods.tip.split(':');
      if (tid === h.id) ret += dir === 'up' ? 0.15 : -0.12;
    }
    h.price = Math.max(1, Math.round(h.price * (1 + ret) * 100) / 100);
    h.hist.push(h.price);
    if (h.hist.length > 30) h.hist.shift();
  }
  if (s.mods.tip) {
    const [tid, dir] = s.mods.tip.split(':');
    pushLog(s, dir === 'up' ? `Fısıltı doğru çıktı: ${tid} hissesi uçtu!` : `Fısıltı boş çıktı: ${tid} hissesi düştü.`, dir === 'up' ? 'good' : 'bad');
    s.mods.tip = '';
  }
}

// ---------- olaylar (seçimli hikâye) ----------

export interface EventView {
  title: string;
  text: string;
  options: { label: string; ad?: boolean; disabled?: boolean }[];
}

function randomEvent(s: GameState): PendingEvent | null {
  const bus = s.buses.filter((b) => b.delivered).length ? pick(s.buses.filter((b) => b.delivered)) : null;
  const driver = s.drivers.length ? pick(s.drivers) : null;
  const pool: PendingEvent[] = [];
  if (bus) pool.push({ key: 'muayene', p: { bus: bus.id, plate: bus.plate } });
  if (driver) pool.push({ key: 'zam', p: { driver: driver.id, name: driver.name } });
  pool.push({ key: 'cuzdan', p: {} });
  pool.push({ key: 'ceza', p: { plate: bus?.plate ?? '34 XX 001' } });
  pool.push({ key: 'viral', p: { name: driver?.name ?? 'Muavin' } });
  pool.push({ key: 'yakit', p: {} });
  pool.push({ key: 'fisilti', p: { stock: pick(STOCKS).id } });
  if (s.day > 6) pool.push({ key: 'belediye', p: {} });
  if (s.day > 10) pool.push({ key: 'sponsor', p: {} });
  return pick(pool);
}

export function describeEvent(s: GameState, e: PendingEvent): EventView {
  const p = e.p;
  switch (e.key) {
    case 'muayene':
      return {
        title: 'Muayene günü',
        text: `${p.plate} plakalı otobüsün araç muayenesi geldi. Muayenesiz yakalanırsa ceza ağır.`,
        options: [{ label: 'Muayeneye sok · 18.000 ₺', disabled: s.money < 18_000 }, { label: 'Reklam izle, ücretsiz', ad: true }, { label: 'Riske gir' }],
      };
    case 'zam':
      return {
        title: 'Şoför zam istiyor',
        text: `${p.name} maaşına %15 zam istiyor. "Bu trafikte bu parayla olmaz abi" diyor.`,
        options: [{ label: 'Zammı ver' }, { label: 'Vermiyorum' }],
      };
    case 'cuzdan':
      return {
        title: 'Unutulan cüzdan',
        text: 'Muavin arka koltukta içi dolu bir cüzdan buldu. Kimlikte bir telefon numarası var.',
        options: [{ label: 'Sahibine ulaştır' }, { label: 'Kayıp eşyaya bırak' }],
      };
    case 'ceza':
      return {
        title: 'Trafik cezası',
        text: `${p.plate} durak dışında yolcu indirdiği için 4.500 ₺ ceza yedi.`,
        options: [{ label: 'Öde · 4.500 ₺' }, { label: 'İtiraz et (yüzde elli)' }],
      };
    case 'viral':
      return {
        title: 'Sosyal medyada viral oldun!',
        text: `${p.name}'in kolonya şovu milyonlarca kez izlendi. Herkes senin otobüsüne binmek istiyor.`,
        options: [{ label: 'Harika! (2 gün talep +%20)' }],
      };
    case 'yakit':
      return {
        title: 'Akaryakıta zam',
        text: 'Motorine gece yarısı zam geldi. 3 gün boyunca yakıt %8 pahalı.',
        options: [{ label: 'Anlaşıldı' }],
      };
    case 'fisilti':
      return {
        title: 'Borsa fısıltısı',
        text: `Takım elbiseli bir yolcu telefonda "${p.stock} yarın uçacak" dedi. Doğru mu, bilinmez.`,
        options: [{ label: `${p.stock} hissesine 25% kasa yatır`, disabled: s.money <= 0 }, { label: 'Kulak asma' }],
      };
    case 'belediye':
      return {
        title: 'Belediyeden rica',
        text: 'Belediye bayramda yaşlılar için ücretsiz sefer istiyor. Bir günlük hasılat kaybı, ama mahallede adın duyulur.',
        options: [{ label: 'Kabul et · itibar +6' }, { label: 'Reddet' }],
      };
    case 'sponsor':
      return {
        title: 'Mahalle takımı forma sponsoru arıyor',
        text: 'Amatör küme takımı forma göğsü için 250.000 ₺ istiyor. Mahallede seni herkes tanır.',
        options: [{ label: 'Sponsor ol · 250.000 ₺', disabled: s.money < 250_000 }, { label: 'Şimdilik hayır' }],
      };
  }
  return { title: 'Olay', text: '', options: [{ label: 'Tamam' }] };
}

export function resolveEvent(s: GameState, idx: number): ActionResult {
  const e = s.event;
  if (!e) return fail('Olay yok.');
  const view = describeEvent(s, e);
  if (view.options[idx]?.disabled) return fail('Bunun için kasada yeterli para yok.');
  const p = e.p;
  const lastNetAmt = Math.max(0, lastNet(s));
  switch (e.key) {
    case 'muayene':
      if (idx === 0) addMoney(s, -18_000);
      else if (idx === 2 && Math.random() < 0.45) {
        addMoney(s, -90_000);
        pushLog(s, `${p.plate} muayenesiz yakalandı: 90.000 ₺ ceza!`, 'bad');
        fx(s, 'bad');
      }
      break;
    case 'zam': {
      const d = s.drivers.find((x) => x.id === p.driver);
      if (d && idx === 0) {
        d.salary = Math.round((d.salary * 1.15) / 100) * 100;
        s.reputation = Math.min(100, s.reputation + 1);
      } else if (d && Math.random() < 0.4) {
        s.drivers = s.drivers.filter((x) => x.id !== d.id);
        pushLog(s, `${d.name} küstü ve rakip firmaya geçti!`, 'bad');
        fx(s, 'bad');
      }
      break;
    }
    case 'cuzdan':
      if (idx === 0) {
        s.reputation = Math.min(100, s.reputation + 3);
        pushLog(s, 'Cüzdanın sahibi teşekkür için firmanı sosyal medyada övdü.', 'good');
      }
      break;
    case 'ceza':
      if (idx === 0) addMoney(s, -4_500);
      else if (Math.random() < 0.5) pushLog(s, 'İtiraz kabul edildi, ceza iptal!', 'good');
      else {
        addMoney(s, -9_000);
        pushLog(s, 'İtiraz reddedildi, ceza ikiye katlandı.', 'bad');
      }
      break;
    case 'viral':
      s.mods.viral = 2;
      break;
    case 'yakit':
      s.mods.fuelUp = 3;
      break;
    case 'fisilti':
      if (idx === 0) {
        buyStock(s, String(p.stock), Math.max(0, s.money * 0.25));
        s.mods.tip = `${p.stock}:${Math.random() < 0.6 ? 'up' : 'down'}`;
      }
      break;
    case 'belediye':
      if (idx === 0) {
        addMoney(s, -Math.round(lastNetAmt * 0.6));
        s.reputation = Math.min(100, s.reputation + 6);
      } else s.reputation = Math.max(0, s.reputation - 2);
      break;
    case 'sponsor':
      if (idx === 0) {
        addMoney(s, -250_000);
        s.reputation = Math.min(100, s.reputation + 4);
        s.mods.viral = Math.max(s.mods.viral, 1);
      }
      break;
  }
  s.event = null;
  return OK;
}

/** Reklamla çözülen seçenek (muayene). */
export function resolveEventByAd(s: GameState): ActionResult {
  s.event = null;
  pushLog(s, 'Muayene sponsor desteğiyle ücretsiz yapıldı.', 'good');
  return OK;
}

// ---------- yan sektörler ----------

function mgr(s: GameState, key: SectorId) {
  return s.managers[key] ? 1.25 : 1;
}

export function stationDaily(s: GameState, st: Station) {
  let mult = 1;
  let flat = 0;
  for (const u of STATION_UPGRADES) {
    if (st.upgrades.includes(u.id)) {
      mult += u.mult;
      flat += u.flat;
    }
  }
  return Math.round(((20_000 + node(st.city).popM * 8_000) * mult + flat) * mgr(s, 'istasyon'));
}

export function bankBranchDaily(s: GameState, id: string) {
  return Math.round((8_000 + node(id).popM * 6_000) * mgr(s, 'banka'));
}

export function kargoBranchDaily(s: GameState, id: string) {
  return Math.round(node(id).popM * 3_000 * mgr(s, 'kargo') + 2_000);
}

export function buyStation(s: GameState, id: string): ActionResult {
  if (!s.offices.includes(id) || node(id).country !== 'tr') return fail('İstasyon sadece Türkiye\'deki terminallerine kurulur.');
  if (s.stations.some((x) => x.city === id)) return fail('Burada zaten istasyonun var.');
  if (s.money < STATION_COST) return fail('Kasada yeterli para yok.');
  spend(s, STATION_COST);
  s.stations.push({ id: 'st-' + id, city: id, upgrades: [] });
  fx(s, 'cash');
  pushLog(s, `${nodeName(id)} akaryakıt istasyonu açıldı. Otobüslerin artık daha ucuza yakıt alıyor.`, 'good');
  return OK;
}

export function upgradeStation(s: GameState, stationId: string, upId: string): ActionResult {
  const st = s.stations.find((x) => x.id === stationId);
  const up = STATION_UPGRADES.find((u) => u.id === upId);
  if (!st || !up) return fail('Geliştirme bulunamadı.');
  if (st.upgrades.includes(upId)) return fail('Bu geliştirme zaten var.');
  if (s.money < up.cost) return fail('Kasada yeterli para yok.');
  spend(s, up.cost);
  st.upgrades.push(upId);
  fx(s, 'cash');
  return OK;
}

export function openKargo(s: GameState): ActionResult {
  if (s.kargo) return fail('Kargo şirketin zaten var.');
  if (s.money < KARGO_SETUP) return fail('Kasada yeterli para yok.');
  spend(s, KARGO_SETUP);
  s.kargo = true;
  fx(s, 'cash');
  pushLog(s, `${s.firm} Kargo kuruldu. Şimdi terminallerine kargo şubesi aç.`, 'good');
  return OK;
}

export function openKargoBranch(s: GameState, id: string): ActionResult {
  if (!s.kargo) return fail('Önce kargo şirketini kur.');
  if (!s.offices.includes(id) || node(id).country !== 'tr') return fail('Şube sadece Türkiye\'deki terminallerine açılır.');
  if (s.kargoBranches.includes(id)) return fail('Burada şuben var.');
  if (s.money < KARGO_BRANCH) return fail('Kasada yeterli para yok.');
  spend(s, KARGO_BRANCH);
  s.kargoBranches.push(id);
  fx(s, 'cash');
  return OK;
}

export function openBank(s: GameState): ActionResult {
  if (s.bank.open) return fail('Bankan zaten var.');
  if (s.money < BANK_LICENSE) return fail('Banka lisansı için kasada yeterli para yok.');
  spend(s, BANK_LICENSE);
  s.bank.open = true;
  fx(s, 'cash');
  pushLog(s, `${s.firm} Bank lisansını aldı. Kredi faizlerin %1 düştü.`, 'good');
  return OK;
}

export function openBankBranch(s: GameState, id: string): ActionResult {
  if (!s.bank.open) return fail('Önce banka lisansı al.');
  if (s.bank.branches.includes(id)) return fail('Burada şuben var.');
  if (s.money < BANK_BRANCH) return fail('Kasada yeterli para yok.');
  spend(s, BANK_BRANCH);
  s.bank.branches.push(id);
  fx(s, 'cash');
  return OK;
}

export function toggleTaksit(s: GameState): ActionResult {
  if (!s.bank.open) return fail('Önce banka lisansı al.');
  s.bank.taksit = !s.bank.taksit;
  return OK;
}

export function hireManager(s: GameState, key: SectorId): ActionResult {
  const open = {
    istasyon: s.stations.length > 0,
    kargo: s.kargo,
    banka: s.bank.open,
    kulup: !!s.club,
    taksi: s.taxi.open,
    okul: s.edu.open,
    fabrika: s.late.factory.open,
    marina: s.late.marina.open,
    liman: s.late.port.open,
    hava: s.late.air.open,
    uni: s.late.uni.open,
  }[key];
  if (!open) return fail('Önce bu sektöre gir.');
  if (s.managers[key]) return fail('Zaten bir müdürün var.');
  const name = pick(MANAGER_NAMES);
  s.managers[key] = name;
  pushLog(s, `${name} ${MANAGER[key].title} olarak işe başladı.`, 'good');
  return OK;
}

export function fireManager(s: GameState, key: SectorId): ActionResult {
  if (!s.managers[key]) return fail('Müdür yok.');
  pushLog(s, `${s.managers[key]} görevden alındı.`);
  delete s.managers[key];
  return OK;
}

export function clubName(s: GameState) {
  return `${s.firm.split(/\s+/)[0] || 'Yıldırım'}spor`;
}

export function buyClub(s: GameState, id: string): ActionResult {
  if (s.club) return fail('Zaten bir kulübün var.');
  if (!s.offices.includes(id)) return fail('Kulüp, terminalin olan bir yerde kurulur.');
  if (s.money < CLUB_COST) return fail('Kasada yeterli para yok.');
  spend(s, CLUB_COST);
  s.club = { name: clubName(s), city: id, tier: 0, power: 32, stadium: 1, played: 0, points: 0, wins: 0, draws: 0, results: [], season: 1 };
  fx(s, 'whistle');
  pushLog(s, `${s.club.name} 3. Lig'de yola çıktı! Forma göğsünde ${s.firm} yazıyor.`, 'good');
  return OK;
}

export function powerCap(c: Club) {
  return 50 + 15 * c.tier;
}

export function transferCost(s: GameState, id: string) {
  const t = TRANSFERS.find((x) => x.id === id)!;
  return Math.round(t.cost * (1 + (s.club?.tier ?? 0) * 0.6));
}

export function clubTransfer(s: GameState, id: string): ActionResult {
  const c = s.club;
  const t = TRANSFERS.find((x) => x.id === id);
  if (!c || !t) return fail('Kulüp yok.');
  if (c.power >= powerCap(c)) return fail(`${LEAGUES[c.tier].name} bütçe tavanı: kadro gücü en fazla ${powerCap(c)}. Lig atla, tavan yükselsin.`);
  const cost = transferCost(s, id);
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  c.power = Math.min(powerCap(c), c.power + t.power);
  fx(s, 'whistle');
  return OK;
}

export function stadiumCost(c: Club) {
  return 20_000_000 * c.stadium * c.stadium;
}

export function upgradeStadium(s: GameState): ActionResult {
  const c = s.club;
  if (!c) return fail('Kulüp yok.');
  if (c.stadium >= 5) return fail('Stadyum en üst seviyede.');
  const cost = stadiumCost(c);
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  c.stadium += 1;
  fx(s, 'cash');
  return OK;
}

export function clubDailyCost(c: Club) {
  return Math.round(20_000 + c.power * 1_500 * (c.tier + 1));
}

function playMatch(s: GameState, c: Club) {
  const L = LEAGUES[c.tier];
  const opp = pick(OPPONENTS);
  const rival = L.rivalPower + (Math.random() * 12 - 6);
  const pWin = (1 / (1 + Math.exp(-(c.power - rival) / 9))) * 0.8;
  const roll = Math.random();
  const home = c.played % 2 === 0;
  let res: string;
  let tone: LogItem['tone'] = 'info';
  if (roll < pWin) {
    c.points += 3;
    c.wins += 1;
    const g = 1 + Math.floor(Math.random() * 3);
    res = `${c.name} ${g}-${Math.floor(Math.random() * g)} ${opp}`;
    tone = 'good';
  } else if (roll < pWin + 0.22) {
    c.points += 1;
    c.draws += 1;
    const g = Math.floor(Math.random() * 3);
    res = `${c.name} ${g}-${g} ${opp}`;
  } else {
    const g = 1 + Math.floor(Math.random() * 3);
    res = `${c.name} ${Math.floor(Math.random() * g)}-${g} ${opp}`;
    tone = 'bad';
  }
  c.played += 1;
  c.results.unshift(res);
  if (c.results.length > 8) c.results.length = 8;
  let income = L.broadcast;
  if (home) income += L.crowd * (0.6 + c.stadium * 0.2) * L.ticket;
  sectorIncome(s, 'kulup', Math.round(income * mgr(s, 'kulup')));
  fx(s, 'whistle');
  pushLog(s, `Maç sonucu: ${res}`, tone);
  if (c.played >= 8) {
    const prev = LEAGUES[c.tier].name;
    if (c.points >= 16 && c.tier < LEAGUES.length - 1) {
      c.tier += 1;
      s.reputation = Math.min(100, s.reputation + 4);
      pushLog(s, `ŞAMPİYON! ${c.name} ${prev}'den ${LEAGUES[c.tier].name}'e yükseldi. Otobüslerle konvoy var!`, 'good');
    } else if (c.points <= 5 && c.tier > 0) {
      c.tier -= 1;
      pushLog(s, `${c.name} küme düştü: artık ${LEAGUES[c.tier].name}.`, 'bad');
    } else pushLog(s, `Sezon bitti: ${c.name} ${c.points} puanla ${prev}'de kaldı.`);
    c.season += 1;
    c.played = 0;
    c.points = 0;
    c.wins = 0;
    c.draws = 0;
    c.power = Math.max(20, c.power - 2);
  }
}

// ---------- taksi ----------

export function taxiCarDaily(s: GameState, district: string) {
  const d = DISTRICT[district];
  return Math.round(((14_000 + (d.pop / 1000) * 14_000) * TIERS[d.tier].fare - 3_500) * mgr(s, 'taksi'));
}

export function openTaxi(s: GameState): ActionResult {
  if (s.taxi.open) return fail('Taksi şirketin zaten var.');
  if (s.money < TAXI_SETUP) return fail('Kasada yeterli para yok.');
  spend(s, TAXI_SETUP);
  s.taxi.open = true;
  fx(s, 'horn');
  pushLog(s, `${s.firm} Taksi kuruldu. Terminalin olan ilçelere durak aç, sarı plakaları al.`, 'good');
  return OK;
}

export function openTaxiStand(s: GameState, district: string): ActionResult {
  if (!s.taxi.open) return fail('Önce taksi şirketini kur.');
  if (!DISTRICT[district] || !s.offices.includes(district)) return fail('Durak, terminalin olan ilçelere açılır.');
  if (s.taxi.stands.some((x) => x.district === district)) return fail('Bu ilçede durağın var.');
  const cost = TAXI_STAND[DISTRICT[district].tier];
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  s.taxi.stands.push({ district, cars: 3 });
  fx(s, 'horn');
  pushLog(s, `${DISTRICT[district].name} taksi durağı açıldı, 3 sarı taksi yolda.`, 'good');
  return OK;
}

export function addTaxi(s: GameState, district: string): ActionResult {
  const st = s.taxi.stands.find((x) => x.district === district);
  if (!st) return fail('Durak bulunamadı.');
  if (st.cars >= TAXI_MAX) return fail(`Bir durakta en fazla ${TAXI_MAX} taksi olur.`);
  if (s.money < TAXI_CAR) return fail('Kasada yeterli para yok.');
  spend(s, TAXI_CAR);
  st.cars += 1;
  fx(s, 'horn');
  return OK;
}

// ---------- özel okul ----------

export function schoolDaily(s: GameState, sc: School) {
  const fee = SCHOOL_FEE[DISTRICT[sc.district].tier];
  return Math.round(((sc.students * fee * 0.5) / 120) * mgr(s, "okul"));
}

export function openEdu(s: GameState): ActionResult {
  if (s.edu.open) return fail('Eğitim şirketin zaten var.');
  if (s.money < SCHOOL_SETUP) return fail('Kasada yeterli para yok.');
  spend(s, SCHOOL_SETUP);
  s.edu.open = true;
  fx(s, 'cash');
  pushLog(s, `${s.firm} Koleji kuruldu. İlçelere kampüs aç; okul servislerini kendi otobüslerin taşır.`, 'good');
  return OK;
}

export function openSchool(s: GameState, district: string): ActionResult {
  if (!s.edu.open) return fail('Önce eğitim şirketini kur.');
  if (!DISTRICT[district] || !s.offices.includes(district)) return fail('Kampüs, terminalin olan ilçelere açılır.');
  if (s.edu.schools.some((x) => x.district === district)) return fail('Bu ilçede kampüsün var.');
  const cost = SCHOOL_COST[DISTRICT[district].tier];
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  s.edu.schools.push({ id: uid(s, 'sc'), district, cap: 600, students: 60, success: 70, upgrades: [] });
  fx(s, 'bell');
  pushLog(s, `${DISTRICT[district].name} kampüsü açıldı. Kayıtlar başladı!`, 'good');
  return OK;
}

export function upgradeSchool(s: GameState, id: string, up: string): ActionResult {
  const sc = s.edu.schools.find((x) => x.id === id);
  const u = SCHOOL_UPGRADES.find((x) => x.id === up);
  if (!sc || !u) return fail('Bulunamadı.');
  if (sc.upgrades.includes(up)) return fail('Bu yatırım zaten yapıldı.');
  if (s.money < u.cost) return fail('Kasada yeterli para yok.');
  spend(s, u.cost);
  sc.upgrades.push(up);
  sc.success = Math.min(99, sc.success + u.success);
  fx(s, 'bell');
  return OK;
}

export function schoolGrowCost(sc: School) {
  return 10_000_000 + sc.cap * 15_000;
}

export function growSchool(s: GameState, id: string): ActionResult {
  const sc = s.edu.schools.find((x) => x.id === id);
  if (!sc) return fail('Bulunamadı.');
  if (sc.cap >= 4_000) return fail('Kampüs en fazla 4.000 öğrenci alır.');
  const cost = schoolGrowCost(sc);
  if (s.money < cost) return fail('Kasada yeterli para yok.');
  spend(s, cost);
  sc.cap += 500;
  fx(s, 'cash');
  return OK;
}

function eduDay(s: GameState) {
  for (const sc of s.edu.schools) {
    // başarı ve ilçe kalabalığı kaydı belirler
    const pull = (sc.success - 55) / 400 + (DISTRICT[sc.district].pop / 1000) * 0.01;
    sc.students = Math.min(sc.cap, Math.max(20, Math.round(sc.students + sc.cap * Math.max(-0.01, pull))));
    sc.success = Math.max(40, Math.min(99, sc.success + (Math.random() - 0.5) * 0.8));
    sectorIncome(s, 'okul', schoolDaily(s, sc));
    // okul servisi: kendi şehir otobüslerin taşır
    if (s.buses.some((b) => b.country === 'tr' && MODEL[b.model].cat === 'sehir' && b.delivered)) sectorIncome(s, 'kiralama', Math.round(sc.students * 25));
  }
}

// ---------- geç oyun: fabrika, marina, liman, havayolu, üniversite, parti ----------

const DEST_NAME: Record<string, string> = Object.fromEntries(DESTINATIONS.map((d) => [d.id, d.name]));
const AP: Record<string, (typeof AIRPORTS)[number]> = Object.fromEntries(AIRPORTS.map((a) => [a.id, a]));

function newLate(): Late {
  return {
    factory: { open: false, level: 1, built: 0 },
    marina: { open: false, marinas: [] },
    port: { open: false, ports: [], ships: [] },
    air: { open: false, planes: [], routes: [] },
    uni: { open: false, name: '', campuses: [] },
    party: { open: false, name: '', color: '#e8a33d', support: {}, mayors: [], nextElection: 0, results: [] },
  };
}

function buyIn(s: GameState, cost: number, what: string): ActionResult | null {
  if (s.money < cost) return fail(`${what} için kasada ${(cost - s.money).toLocaleString('tr-TR')} ₺ eksik.`);
  spend(s, cost);
  fx(s, 'cash');
  return null;
}

// fabrika
export function openFactory(s: GameState): ActionResult {
  if (s.late.factory.open) return fail('Fabrikan zaten var.');
  const e = buyIn(s, FACTORY_COST, 'Fabrika');
  if (e) return e;
  s.late.factory.open = true;
  pushLog(s, `${s.firm} Otobüs Fabrikası Bursa'da açıldı! Otobüslerin artık %15 ucuz ve bekleme yok.`, 'good');
  return OK;
}
export function factoryDaily(s: GameState) {
  return s.late.factory.open ? Math.round(18_000_000 * s.late.factory.level * mgr(s, 'fabrika')) : 0;
}
export function upgradeFactory(s: GameState): ActionResult {
  const f = s.late.factory;
  if (!f.open) return fail('Önce fabrikayı kur.');
  if (f.level >= 5) return fail('Fabrika en üst seviyede.');
  const e = buyIn(s, FACTORY_LEVEL_COST(f.level), 'Yeni üretim hattı');
  if (e) return e;
  f.level += 1;
  pushLog(s, `Fabrikaya ${f.level}. üretim hattı eklendi.`, 'good');
  return OK;
}

// marina
export function season(s: GameState) {
  const m = Math.floor(((s.day - 1) % 360) / 30); // 0 = Ocak
  const mul = [0.25, 0.25, 0.4, 0.6, 0.9, 1.5, 2.2, 2.3, 1.4, 0.7, 0.35, 0.25][m];
  const names = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  return { month: names[m], mul };
}
export function openMarinaCo(s: GameState): ActionResult {
  if (s.late.marina.open) return fail('Marina şirketin zaten var.');
  const e = buyIn(s, MARINA_SETUP, 'Marina şirketi');
  if (e) return e;
  s.late.marina.open = true;
  pushLog(s, `${s.firm} Yachting kuruldu. Ege ve Akdeniz'de marina aç, yatlarını kiraya ver.`, 'good');
  return OK;
}
export function openMarina(s: GameState, id: string): ActionResult {
  if (!s.late.marina.open) return fail('Önce marina şirketini kur.');
  if (s.late.marina.marinas.some((m) => m.id === id)) return fail('Bu marina zaten senin.');
  const m = MARINAS.find((x) => x.id === id)!;
  const e = buyIn(s, m.cost, 'Marina');
  if (e) return e;
  s.late.marina.marinas.push({ id, yachts: {} });
  pushLog(s, `${m.name} marinası açıldı.`, 'good');
  return OK;
}
export function buyYacht(s: GameState, marina: string, type: string): ActionResult {
  const mr = s.late.marina.marinas.find((m) => m.id === marina);
  const y = YACHTS.find((x) => x.id === type)!;
  if (!mr) return fail('Marina bulunamadı.');
  if ((mr.yachts[type] ?? 0) >= y.cap) return fail(`Bu marinada en fazla ${y.cap} ${y.name.toLocaleLowerCase('tr-TR')} olur.`);
  const e = buyIn(s, y.cost, y.name);
  if (e) return e;
  mr.yachts[type] = (mr.yachts[type] ?? 0) + 1;
  fx(s, 'horn');
  return OK;
}
export function marinaDaily(s: GameState, id: string) {
  const mr = s.late.marina.marinas.find((m) => m.id === id);
  if (!mr) return 0;
  const dem = MARINAS.find((x) => x.id === id)!.demand;
  let v = 0;
  for (const y of YACHTS) v += (mr.yachts[y.id] ?? 0) * y.daily;
  return Math.round(v * dem * season(s).mul * mgr(s, 'marina'));
}

// liman
export function openPortCo(s: GameState): ActionResult {
  if (s.late.port.open) return fail('Denizcilik şirketin zaten var.');
  const e = buyIn(s, PORT_SETUP, 'Denizcilik şirketi');
  if (e) return e;
  s.late.port.open = true;
  pushLog(s, `${s.firm} Denizcilik kuruldu. Liman al, gemi al, ihracat seferine çık. Navlun € ile ödenir.`, 'good');
  return OK;
}
export function buyPort(s: GameState, id: string): ActionResult {
  if (!s.late.port.open) return fail('Önce denizcilik şirketini kur.');
  if (s.late.port.ports.includes(id)) return fail('Bu liman zaten senin.');
  const p = PORTS.find((x) => x.id === id)!;
  const e = buyIn(s, p.cost, 'Liman');
  if (e) return e;
  s.late.port.ports.push(id);
  pushLog(s, `${p.name} limanında terminal senin. Her limanın navlunları %10 artırır.`, 'good');
  return OK;
}
const SHIP_NAMES = ['Anadolu', 'Barbaros', 'Piri Reis', 'Mavi Yıldız', 'Kaptan Cemil', 'Ege Rüzgarı', 'Karadeniz', 'Toros', 'Akdeniz İncisi', 'Boğaziçi'];
export function buyShip(s: GameState, type: string): ActionResult {
  if (!s.late.port.ports.length) return fail('Gemi için önce bir liman al.');
  const sh = SHIPS.find((x) => x.id === type)!;
  const e = buyIn(s, sh.cost, sh.name);
  if (e) return e;
  const n = s.late.port.ships.length;
  s.late.port.ships.push({ id: uid(s, 'sh'), type, name: `M/V ${SHIP_NAMES[n % SHIP_NAMES.length]}${n >= SHIP_NAMES.length ? ' ' + (Math.floor(n / SHIP_NAMES.length) + 1) : ''}`, voyage: null });
  fx(s, 'horn');
  return OK;
}
export function voyagePay(s: GameState, shipType: string, dest: string) {
  const d = DESTINATIONS.find((x) => x.id === dest)!;
  const cargo = SHIPS.find((x) => x.id === shipType)!.cargo;
  return Math.round(d.eur * cargo * (1 + 0.1 * s.late.port.ports.length) * mgr(s, 'liman'));
}
export function sendShip(s: GameState, shipId: string, dest: string): ActionResult {
  const sh = s.late.port.ships.find((x) => x.id === shipId);
  const d = DESTINATIONS.find((x) => x.id === dest);
  if (!sh || !d) return fail('Bulunamadı.');
  if (sh.voyage) return fail('Gemi zaten seferde.');
  const fuel = Math.round(d.days * 4_000_000 * SHIPS.find((x) => x.id === sh.type)!.cargo);
  if (s.money < fuel) return fail('Yakıt ve liman masrafı için kasada yeterli para yok.');
  addMoney(s, -fuel);
  sh.voyage = { dest, endAt: now(s) + d.days * 24, eur: voyagePay(s, sh.type, dest) };
  fx(s, 'horn');
  pushLog(s, `${sh.name} ${d.name} yolunda. ${d.days} gün sonra ${sh.voyage.eur.toLocaleString('tr-TR')} € navlun.`, 'info');
  return OK;
}

// havayolu
export function airportName(id: string) {
  return AP[id]?.name ?? id;
}
function airDist(a: string, b: string) {
  const A = AP[a];
  const B = AP[b];
  return Math.round(haversine({ lon: A.lon, lat: A.lat } as NodeInfo, { lon: B.lon, lat: B.lat } as NodeInfo));
}
export function openAirline(s: GameState): ActionResult {
  if (s.late.air.open) return fail('Havayolun zaten var.');
  const e = buyIn(s, AIR_SETUP, 'Havayolu');
  if (e) return e;
  s.late.air.open = true;
  fx(s, 'plane');
  pushLog(s, `${s.firm} Hava Yolları kuruldu! Uçak al, hat aç. Otobüsle başlayan hikâye gökyüzünde.`, 'good');
  return OK;
}
export function airRouteCost(dist: number) {
  return Math.round((200_000_000 + dist * 120_000) / 10_000_000) * 10_000_000;
}
export function openAirRoute(s: GameState, a: string, b: string): ActionResult {
  if (!s.late.air.open) return fail('Önce havayolunu kur.');
  if (a === b) return fail('Aynı havalimanı seçildi.');
  if (AP[a].intl && AP[b].intl) return fail('Dış hatlar Türkiye\'den kalkar.');
  const id = [a, b].sort().join('>');
  if (s.late.air.routes.some((r) => r.id === id)) return fail('Bu hat zaten senin.');
  const dist = airDist(a, b);
  const e = buyIn(s, airRouteCost(dist), 'Hat izni ve slot');
  if (e) return e;
  s.late.air.routes.push({ id, a, b, dist, yesterday: 0 });
  pushLog(s, `${AP[a].name} ✈ ${AP[b].name} hattı açıldı (${dist} km).`, 'good');
  return OK;
}
export function buyPlane(s: GameState, type: string): ActionResult {
  if (!s.late.air.open) return fail('Önce havayolunu kur.');
  const p = PLANES.find((x) => x.id === type)!;
  const e = buyIn(s, p.cost, p.name);
  if (e) return e;
  const initials = s.firm.toLocaleUpperCase('tr-TR').replace(/[^A-ZÇĞİÖŞÜ]/g, '').slice(0, 3).padEnd(3, 'X');
  s.late.air.planes.push({ id: uid(s, 'pl'), type, reg: `TC-${initials}${s.late.air.planes.length + 1}`, routeId: null });
  fx(s, 'plane');
  return OK;
}
export function assignPlane(s: GameState, planeId: string, routeId: string | null): ActionResult {
  const p = s.late.air.planes.find((x) => x.id === planeId);
  if (!p) return fail('Uçak bulunamadı.');
  if (routeId) {
    const r = s.late.air.routes.find((x) => x.id === routeId)!;
    const m = PLANES.find((x) => x.id === p.type)!;
    if (r.dist > m.range) return fail(`${m.name} menzili ${m.range} km; bu hat ${r.dist} km.`);
  }
  p.routeId = routeId;
  if (routeId) fx(s, 'plane');
  return OK;
}
export function planeDaily(s: GameState, p: Plane) {
  if (!p.routeId) return 0;
  const r = s.late.air.routes.find((x) => x.id === p.routeId);
  if (!r) return 0;
  const m = PLANES.find((x) => x.id === p.type)!;
  const flights = Math.max(1, Math.floor(16 / (r.dist / m.speed + 1.2)));
  const others = s.late.air.planes.filter((x) => x.routeId === r.id).length;
  const demand = (Math.sqrt(AP[r.a].pop * AP[r.b].pop) * 900 + 400) / others;
  const occ = Math.min(0.95, demand / (flights * m.seats));
  const fare = (AP[r.a].intl || AP[r.b].intl ? 8_000 : 5_000) + r.dist * 15;
  const cost = flights * (r.dist * m.seats * 1.1 + 180_000);
  return Math.round((flights * m.seats * occ * fare - cost) * mgr(s, 'hava'));
}

// üniversite
export function openUni(s: GameState, name: string): ActionResult {
  if (s.late.uni.open) return fail('Üniversiten zaten var.');
  const e = buyIn(s, UNI_SETUP, 'Vakıf üniversitesi');
  if (e) return e;
  s.late.uni.open = true;
  s.late.uni.name = name.trim() || `${s.firm.split(/\s+/)[0]} Üniversitesi`;
  pushLog(s, `${s.late.uni.name} YÖK onayını aldı! Şehirlere kampüs aç.`, 'good');
  return OK;
}
export function openCampus(s: GameState, city: string): ActionResult {
  if (!s.late.uni.open) return fail('Önce üniversiteyi kur.');
  if (!s.offices.includes(city) || !CITY[city]) return fail('Kampüs, yazıhanen olan bir şehre açılır.');
  if (s.late.uni.campuses.some((c) => c.city === city)) return fail('Bu şehirde kampüsün var.');
  const e = buyIn(s, UNI_CAMPUS, 'Kampüs');
  if (e) return e;
  s.late.uni.campuses.push({ city, students: 0, faculties: ['iktisat'] });
  pushLog(s, `${nodeName(city)} kampüsü açıldı, İktisat Fakültesi ilk öğrencilerini bekliyor.`, 'good');
  return OK;
}
export function addFaculty(s: GameState, city: string, fac: string): ActionResult {
  const c = s.late.uni.campuses.find((x) => x.city === city);
  const f = FACULTIES.find((x) => x.id === fac);
  if (!c || !f) return fail('Bulunamadı.');
  if (c.faculties.includes(fac)) return fail('Bu fakülte zaten var.');
  const e = buyIn(s, f.cost, f.name + ' Fakültesi');
  if (e) return e;
  c.faculties.push(fac);
  return OK;
}
export function campusCap(c: University) {
  return c.faculties.reduce((n, f) => n + FACULTIES.find((x) => x.id === f)!.cap, 0);
}
export function campusDaily(s: GameState, c: University) {
  const feeMul = c.faculties.includes('tip') ? 1.15 : 1;
  return Math.round(((c.students * 700_000 * feeMul) / 360) * mgr(s, 'uni'));
}

// parti ve seçim
export function foundParty(s: GameState, name: string, color: string): ActionResult {
  if (s.late.party.open) return fail('Partin zaten kurulu.');
  const e = buyIn(s, PARTY_COST, 'Parti kuruluşu');
  if (e) return e;
  const P = s.late.party;
  P.open = true;
  P.name = name.trim() || `${s.firm.split(/\s+/)[0]} Kalkınma Partisi`;
  P.color = color;
  P.nextElection = s.day + ELECTION_EVERY;
  for (const o of s.offices) if (!DISTRICT[o] && node(o).country === 'tr') P.support[o] = 5 + Math.round(s.reputation / 10);
  pushLog(s, `${P.name} kuruldu! Mitinglerle destek topla; ${ELECTION_EVERY} gün sonra yerel seçim var.`, 'good');
  return OK;
}
export function rallyCost(city: string) {
  return Math.round((60_000_000 + node(city).popM * 40_000_000) / 10_000_000) * 10_000_000;
}
export function rally(s: GameState, city: string): ActionResult {
  const P = s.late.party;
  if (!P.open) return fail('Önce partini kur.');
  if (!s.offices.includes(city) || DISTRICT[city] || node(city).country !== 'tr') return fail('Miting, yazıhanen olan bir şehirde yapılır.');
  const buses = s.buses.filter((b) => b.delivered && b.country === 'tr').length;
  const e = buyIn(s, rallyCost(city), 'Miting');
  if (e) return e;
  const gain = 7 + Math.random() * 5 + Math.min(5, buses / 20) + s.reputation / 30;
  P.support[city] = Math.min(65, (P.support[city] ?? 0) + gain);
  fx(s, 'whistle');
  pushLog(s, `${nodeName(city)} mitingi: meydan doldu! ${Math.min(buses, 40)} otobüsün konvoyla geldi. Destek %${Math.round(P.support[city])}.`, 'good');
  return OK;
}
export function isMayor(s: GameState, id: string) {
  const m = s.late?.party.mayors ?? [];
  if (!m.length) return false;
  if (DISTRICT[id]) return m.includes('ist');
  return m.includes(id);
}
function election(s: GameState) {
  const P = s.late.party;
  const won: string[] = [];
  const lost: string[] = [];
  for (const [city, sup] of Object.entries(P.support)) {
    const rival = 30 + Math.random() * 14;
    if (sup >= rival) {
      if (!P.mayors.includes(city)) P.mayors.push(city);
      won.push(nodeName(city));
    } else {
      P.mayors = P.mayors.filter((x) => x !== city);
      lost.push(`${nodeName(city)} (${pick(RIVAL_PARTIES)})`);
    }
  }
  P.results.unshift(`G${s.day}: kazanılan ${won.length ? won.join(', ') : '—'} · kaybedilen ${lost.length ? lost.join(', ') : '—'}`);
  if (P.results.length > 5) P.results.length = 5;
  fx(s, won.length ? 'cash' : 'bad');
  pushLog(s, won.length ? `SEÇİM ZAFERİ! ${P.name} ${won.join(', ')} belediyesini kazandı.` : `Seçim sonuçları: ${P.name} bu sefer belediye kazanamadı.`, won.length ? 'good' : 'bad');
  P.nextElection = s.day + ELECTION_EVERY;
}
export function mayorDaily(s: GameState, city: string) {
  return Math.round(node(city).popM * 6_000_000);
}

function lateDay(s: GameState) {
  const L = s.late;
  if (L.factory.open) sectorIncome(s, 'fabrika', factoryDaily(s));
  for (const m of L.marina.marinas) sectorIncome(s, 'marina', marinaDaily(s, m.id));
  for (const r of L.air.routes) r.yesterday = 0;
  for (const p of L.air.planes) {
    const v = planeDaily(s, p);
    if (!v) continue;
    sectorIncome(s, 'hava', v);
    const r = L.air.routes.find((x) => x.id === p.routeId);
    if (r) r.yesterday += v;
  }
  for (const c of L.uni.campuses) {
    const cap = campusCap(c);
    c.students = Math.min(cap, Math.round(c.students + cap * 0.04 + node(c.city).popM * 30));
    sectorIncome(s, 'uni', campusDaily(s, c));
  }
  const P = L.party;
  if (P.open) {
    for (const k of Object.keys(P.support)) P.support[k] = Math.max(2, P.support[k] - 0.15);
    for (const o of s.offices) if (!DISTRICT[o] && node(o).country === 'tr' && P.support[o] === undefined) P.support[o] = 3;
    for (const c of P.mayors) sectorIncome(s, 'parti', mayorDaily(s, c));
    if (s.day >= P.nextElection) election(s);
  }
}

function lateValue(s: GameState) {
  const L = s.late;
  let v = 0;
  if (L.factory.open) v += FACTORY_COST * 0.7 + (L.factory.level - 1) * 400_000_000;
  for (const m of L.marina.marinas) {
    v += MARINAS.find((x) => x.id === m.id)!.cost * 0.7;
    for (const y of YACHTS) v += (m.yachts[y.id] ?? 0) * y.cost * 0.75;
  }
  for (const p of L.port.ports) v += PORTS.find((x) => x.id === p)!.cost * 0.8;
  for (const sh of L.port.ships) v += SHIPS.find((x) => x.id === sh.type)!.cost * 0.75;
  for (const p of L.air.planes) v += PLANES.find((x) => x.id === p.type)!.cost * 0.75;
  v += L.uni.campuses.length * UNI_CAMPUS * 0.8;
  return v;
}

// ---------- reklam ve hız ----------

export function lastNet(s: GameState) {
  const d = s.history[s.history.length - 1];
  return d ? d.revenue - d.cost : 0;
}

export function claimBonus(s: GameState, nowMs: number): ActionResult {
  if (nowMs < s.bonusReadyAt) return fail('Bonus henüz hazır değil.');
  const amount = Math.max(100_000, Math.round(Math.max(0, lastNet(s)) * 0.5));
  s.money += amount;
  s.bonusReadyAt = nowMs + 5 * 60 * 1000;
  fx(s, 'cash');
  pushLog(s, `Reklam bonusu: +${amount.toLocaleString('tr-TR')} ₺`, 'good');
  return OK;
}

export function startBoost(s: GameState, nowMs: number, minutes: number) {
  s.boostUntil = Math.max(nowMs, s.boostUntil) + minutes * 60 * 1000;
}

// ---------- hedefler ----------

export interface Goal {
  id: string;
  title: string;
  reward: number;
  jeton?: number;
  done: (s: GameState) => boolean;
}

const cityRoutes = (s: GameState) => s.routes.filter((r) => r.kind === 'yol').length;

export const GOALS: Goal[] = [
  { id: 'term2', title: 'İkinci bir ilçede terminal aç', reward: 100_000, done: (s) => s.offices.length >= 2 },
  { id: 'route1', title: 'İlk hat ruhsatını al', reward: 100_000, done: (s) => s.routes.length >= 1 },
  { id: 'assign', title: 'Otobüsü hatta çıkar', reward: 100_000, jeton: 5, done: (s) => s.buses.some((b) => b.routeId) },
  { id: 'charter', title: 'Bir kiralama işini tamamla', reward: 150_000, done: (s) => (s.sectorTotal.kiralama ?? 0) > 0 },
  { id: 'fleet3', title: 'Filonu 3 otobüse çıkar', reward: 250_000, done: (s) => s.buses.length >= 3 },
  { id: 'driver2', title: '2 şoför çalıştır', reward: 100_000, done: (s) => s.drivers.length >= 2 },
  { id: 'gold', title: 'Kenara 10 gram altın koy', reward: 50_000, done: (s) => s.gold.grams >= 10 },
  { id: 'routes4', title: '4 ilçe hattı işlet', reward: 500_000, done: (s) => s.routes.filter((r) => r.kind === 'ic' && busesOn(s, r.id).length).length >= 4 },
  { id: 'otogar', title: 'İstanbul Otogarı\'nda yazıhane aç', reward: 1_000_000, jeton: 10, done: (s) => s.offices.includes('ist') },
  { id: 'intercity', title: 'İlk şehirlerarası hattını aç', reward: 1_000_000, done: (s) => cityRoutes(s) >= 1 },
  { id: 'abroad', title: 'Yurt dışında ofis aç', reward: 5_000_000, jeton: 15, done: (s) => s.countries.length > 0 },
  { id: 'gurbet', title: 'İlk gurbetçi hattını aç', reward: 5_000_000, done: (s) => s.routes.some((r) => r.intl) },
  { id: 'station', title: 'Akaryakıt istasyonu aç', reward: 2_000_000, done: (s) => s.stations.length > 0 },
  { id: 'taxi', title: 'İlk taksi durağını aç', reward: 3_000_000, done: (s) => s.taxi.stands.length > 0 },
  { id: 'school', title: 'İlk kampüsünü aç', reward: 8_000_000, jeton: 10, done: (s) => s.edu.schools.length > 0 },
  { id: 'factory', title: 'Otobüs fabrikası kur', reward: 100_000_000, jeton: 20, done: (s) => s.late.factory.open },
  { id: 'yacht', title: 'İlk yatını denize indir', reward: 150_000_000, done: (s) => s.late.marina.marinas.some((m) => Object.values(m.yachts).some((n) => n > 0)) },
  { id: 'ship', title: 'İlk ihracat seferini tamamla', reward: 400_000_000, done: (s) => (s.sectorTotal.liman ?? 0) > 0 },
  { id: 'air', title: 'İlk uçağın havalansın', reward: 1_000_000_000, jeton: 30, done: (s) => s.late.air.planes.some((p) => p.routeId) },
  { id: 'mayor', title: 'Bir belediye başkanlığı kazan', reward: 2_000_000_000, jeton: 50, done: (s) => s.late.party.mayors.length > 0 },
  { id: 'fleet15', title: 'Filonu 15 otobüse çıkar', reward: 5_000_000, jeton: 10, done: (s) => s.buses.length >= 15 },
  { id: 'kargo', title: 'Kargo şirketini kur', reward: 4_000_000, done: (s) => s.kargo },
  { id: 'club', title: 'Futbol kulübü satın al', reward: 15_000_000, done: (s) => !!s.club },
  { id: 'bank', title: 'Banka lisansı al', reward: 25_000_000, done: (s) => s.bank.open },
];

export function claimGoal(s: GameState, id: string): ActionResult {
  const g = GOALS.find((x) => x.id === id);
  if (!g || s.claimedGoals.includes(id) || !g.done(s)) return fail('Hedef henüz tamamlanmadı.');
  s.claimedGoals.push(id);
  s.money += g.reward;
  if (g.jeton) s.jeton += g.jeton;
  fx(s, 'cash');
  pushLog(s, `Hedef tamam: ${g.title} (+${g.reward.toLocaleString('tr-TR')} ₺${g.jeton ? ` +${g.jeton} jeton` : ''})`, 'good');
  return OK;
}

// ---------- simülasyon ----------

export interface TickSummary {
  trips: number;
  pax: number;
  revenue: number;
  cost: number;
  days: number;
}

/** Dünyayı `hours` oyun saati ilerlet. s'yi değiştirir. */
export function advance(s: GameState, hours: number, efficiency = 1, summary?: TickSummary) {
  const STEP = 0.1;
  let left = hours;
  while (left > 0) {
    const dt = Math.min(STEP, left);
    left -= dt;
    const t = now(s);
    // teslimatlar
    for (const b of s.buses) {
      if (!b.delivered && t >= b.readyAt) {
        b.delivered = true;
        fx(s, 'engine');
        pushLog(s, `${MODEL[b.model].name} (${b.plate}) teslim alındı${b.routeId ? ' ve hatta çıktı' : ', garajda bekliyor'}.`, 'good');
      }
    }
    // kiralamalar
    for (const ch of [...s.charters]) {
      if (t >= ch.endAt) {
        for (const id of ch.busIds) {
          const b = s.buses.find((x) => x.id === id);
          if (b) {
            b.charterId = null;
            b.routeId = b.returnRoute && s.routes.some((r) => r.id === b.returnRoute) ? b.returnRoute : null;
            b.returnRoute = null;
            b.progress = 0;
          }
        }
        const pay = Math.round(ch.price * efficiency);
        sectorIncome(s, 'kiralama', pay);
        s.charters = s.charters.filter((x) => x.id !== ch.id);
        fx(s, 'cash');
        pushLog(s, `${ch.client} işi bitti, tahsilat: +${pay.toLocaleString('tr-TR')} ₺`, 'good');
      }
    }
    // gemiler
    for (const sh of s.late.port.ships) {
      if (sh.voyage && t >= sh.voyage.endAt) {
        const pay = Math.round(sh.voyage.eur * liveRate(s, 'de') * efficiency);
        sectorIncome(s, 'liman', pay);
        pushLog(s, `${sh.name} ${DEST_NAME[sh.voyage.dest]} seferini tamamladı: +${sh.voyage.eur.toLocaleString('tr-TR')} € (${pay.toLocaleString('tr-TR')} ₺)`, 'good');
        fx(s, 'horn');
        sh.voyage = null;
      }
    }
    // teklifler
    s.offers = s.offers.filter((o) => o.expiresAt > t);
    if (t >= s.nextOfferAt && s.offers.length < 3) {
      s.offers.push(makeOffer(s, s.claimedGoals.length < 3 && s.offers.length === 0 && (s.sectorTotal.kiralama ?? 0) === 0));
      s.nextOfferAt = t + 18 + Math.random() * 30;
      fx(s, 'bell');
    }
    // olaylar
    if (!s.event && t >= s.nextEventAt) {
      s.event = randomEvent(s);
      s.nextEventAt = t + 48 + Math.random() * 60;
      fx(s, 'bell');
    }
    // seferler
    const running = runningIds(s);
    const markets = new Map<string, RouteMarket>();
    for (const r of s.routes) markets.set(r.id, routeMarket(s, r, running));
    for (const b of s.buses) {
      if (!running.has(b.id)) continue;
      const r = s.routes.find((x) => x.id === b.routeId);
      if (!r) {
        b.routeId = null;
        continue;
      }
      const m = MODEL[b.model];
      const dur = tripHours(r, m.speed);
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
  const cap = Math.round(m.seats * (r.kind === 'ic' ? CITY_TURNOVER : 1));
  const jitter = 0.92 + Math.random() * 0.13;
  const pax = Math.max(0, Math.min(cap, Math.round(cap * mk.occupancy * jitter)));
  let revenue = pax * mk.price;
  if (r.kind === 'yol' && s.kargo) {
    const ends = (s.kargoBranches.includes(r.a) ? 1 : 0) + (s.kargoBranches.includes(r.b) ? 1 : 0);
    const k = Math.round(r.dist * (ends === 2 ? 25 : ends === 1 ? 8 : 0) * mgr(s, 'kargo') * eff);
    if (k) sectorIncome(s, 'kargo', k);
  }
  if (s.bank.open && s.bank.taksit) sectorIncome(s, 'banka', Math.round(pax * mk.price * 0.02 * eff));
  const fuel =
    r.dist * m.fuelPerKm * DIESEL_PRICE * (s.mods.fuelUp > 0 ? 1.08 : 1) * (1 - fuelDiscount(s)) + r.dist * (m.energyPerKm ?? 0);
  let cost = fuel + (r.kind === 'yol' ? pax * IKRAM[r.ikram].costPerPax : 0);
  const breakChance = m.breakdown * (1 + b.ageDays / 365) * (1.3 - avgStars(s) * 0.1);
  if (Math.random() < breakChance) {
    revenue *= 0.5;
    cost += r.kind === 'ic' ? 8_000 : 25_000;
    s.reputation = Math.max(0, s.reputation - 0.25);
    fx(s, 'bad');
    pushLog(s, `${b.plate} ${nodeName(b.dir === 0 ? r.a : r.b)} çıkışında arıza yaptı.`, 'bad');
  }
  if (r.tesis) revenue += pax * 45;
  revenue = Math.round(revenue * eff);
  cost = Math.round(cost);
  addMoney(s, revenue, r);
  addMoney(s, -cost, r);
  s.today.pax += pax;
  s.today.trips += 1;
  r.today.pax += pax;
  r.today.trips += 1;
  b.trips += 1;
  fx(s, 'trip');
  if (sum) {
    sum.trips += 1;
    sum.pax += pax;
    sum.revenue += revenue;
    sum.cost += cost;
  }
}

function endOfDay(s: GameState, sum?: TickSummary) {
  // maaşlar ve sabit giderler
  for (const d of s.drivers) addMoney(s, -d.salary);
  for (const b of s.buses) if (b.routeId && MODEL[b.model].cat === 'yol') addMoney(s, -MUAVIN_PER_COACH, { country: b.country });
  for (const o of s.offices) addMoney(s, -officeRent(o, s), { country: node(o).country });
  for (const st of s.stations) sectorIncome(s, 'istasyon', stationDaily(s, st));
  if (s.kargo) for (const c of s.kargoBranches) sectorIncome(s, 'kargo', kargoBranchDaily(s, c));
  if (s.bank.open) for (const c of s.bank.branches) sectorIncome(s, 'banka', bankBranchDaily(s, c));
  for (const r of s.routes) if (r.tesis) addMoney(s, r.rivals.length * 4 * 32 * 45, r);
  for (const st of s.taxi.stands) sectorIncome(s, 'taksi', st.cars * taxiCarDaily(s, st.district));
  eduDay(s);
  lateDay(s);
  for (const k of Object.keys(s.managers) as SectorId[]) sectorIncome(s, k, -MANAGER[k].salary);
  if (s.club) {
    sectorIncome(s, 'kulup', -clubDailyCost(s.club));
    if (s.day % 7 === 0) playMatch(s, s.club);
  }
  // kredi taksitleri
  let paid = 0;
  for (const l of s.loans) {
    spend(s, l.daily);
    paid += l.daily;
    l.daysLeft -= 1;
  }
  if (s.loans.some((l) => l.daysLeft <= 0)) pushLog(s, 'Bir kredinin son taksiti ödendi. Kredi kapandı.', 'good');
  s.loans = s.loans.filter((l) => l.daysLeft > 0);
  // eksi bakiye
  if (s.money < 0) {
    spend(s, Math.round(-s.money * 0.003));
    s.creditScore = Math.max(300, s.creditScore - 8);
    if (s.money < -overdraftLimit(s)) s.negDays += 1;
    if (s.negDays >= 3) {
      const victim = [...s.buses].filter((b) => !b.charterId).sort((a, b) => busValue(a) - busValue(b))[0];
      if (victim && s.buses.length > 1) {
        const v = Math.round(busValue(victim) * 0.5);
        s.buses = s.buses.filter((b) => b.id !== victim.id);
        s.money += v;
        pushLog(s, `HACİZ! Banka ${victim.plate} plakalı otobüsü yarı fiyatına sattı (+${v.toLocaleString('tr-TR')} ₺).`, 'bad');
        fx(s, 'bad');
      }
      s.negDays = 0;
    }
  } else {
    s.negDays = 0;
    if (paid > 0) s.creditScore = Math.min(1000, s.creditScore + 2);
  }
  // itibar
  const active = s.buses.filter((b) => b.routeId);
  const avgComfort = active.length ? active.reduce((n, b) => n + MODEL[b.model].comfort, 0) / active.length : 1;
  const yol = s.routes.filter((r) => r.kind === 'yol');
  const avgIkram = yol.length ? yol.reduce((n, r) => n + IKRAM[r.ikram].rep, 0) / yol.length : 8;
  const target = Math.min(100, 28 + avgIkram + avgComfort * 7 + (avgStars(s) - 3) * 3);
  s.reputation += (target - s.reputation) * 0.08;
  // rakipler ve olaylar
  for (const r of s.routes) for (const rv of r.rivals) if (rv.cutDays > 0) rv.cutDays--;
  if (s.festivalDays > 0) s.festivalDays--;
  if (s.mods.viral > 0) s.mods.viral--;
  if (s.mods.fuelUp > 0) s.mods.fuelUp--;
  const withRivals = s.routes.filter((r) => r.kind === 'yol' && r.rivals.length && busesOn(s, r.id).length);
  if (withRivals.length && Math.random() < 0.2) {
    const r = pick(withRivals);
    const rv = pick(r.rivals);
    if (rv.cutDays === 0) {
      rv.cutDays = 4;
      pushLog(s, `${rv.name}, ${nodeName(r.a)} ⇄ ${nodeName(r.b)} hattında biletlerde %20 indirim başlattı!`, 'bad');
    }
  }
  if (s.festivalDays === 0 && s.day > 5 && Math.random() < 0.035) {
    s.festivalDays = 3;
    pushLog(s, 'Bayram geldi! 3 gün boyunca tüm hatlarda talep +%60.', 'good');
  }
  marketDay(s);
  if (s.day % 2 === 0) refreshCandidates(s);
  for (const b of s.buses) if (b.delivered) b.ageDays += 1;
  s.sectorPrev = s.sectorDay;
  s.sectorDay = {};
  if (sum) sum.days += 1;
  s.history.push(s.today);
  if (s.history.length > 30) s.history.shift();
  s.day += 1;
  s.today = emptyDay(s.day);
  for (const r of s.routes) {
    r.yesterday = r.today;
    r.today = emptyDay(s.day);
  }
}

// ---------- kayıt ----------

export function serialize(s: GameState) {
  return JSON.stringify({ ...s, fx: [] });
}

export function deserialize(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const s = JSON.parse(raw) as GameState;
    if (!Array.isArray(s.buses)) return null;
    if (s.version === 3) {
      s.countries = [];
      s.wallets = {};
      s.rates = initRates();
      for (const b of s.buses) b.country = 'tr';
      for (const r of s.routes) {
        r.country = 'tr';
        r.intl = false;
      }
      s.version = 4;
    }
    if (s.version === 4) {
      s.taxi = { open: false, stands: [] };
      s.edu = { open: false, schools: [] };
      s.version = 5;
    }
    if (s.version === 5) {
      s.late = newLate();
      s.version = 6;
    }
    if (s.version !== SAVE_VERSION) return null;
    s.fx = [];
    return s;
  } catch {
    return null;
  }
}

export function allModels() {
  return BUS_MODELS;
}
