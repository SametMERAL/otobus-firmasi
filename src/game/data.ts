// Static game data: cities, bus models, rival firms, map outline.

export interface City {
  id: string;
  name: string;
  plate: number;
  lon: number;
  lat: number;
  /** population in millions */
  pop: number;
}

export const CITIES: City[] = [
  { id: 'ist', name: 'İstanbul', plate: 34, lon: 28.98, lat: 41.01, pop: 15.7 },
  { id: 'ank', name: 'Ankara', plate: 6, lon: 32.85, lat: 39.93, pop: 5.8 },
  { id: 'izm', name: 'İzmir', plate: 35, lon: 27.14, lat: 38.42, pop: 4.5 },
  { id: 'bur', name: 'Bursa', plate: 16, lon: 29.06, lat: 40.19, pop: 3.2 },
  { id: 'ant', name: 'Antalya', plate: 7, lon: 30.71, lat: 36.89, pop: 2.7 },
  { id: 'kon', name: 'Konya', plate: 42, lon: 32.48, lat: 37.87, pop: 2.3 },
  { id: 'ada', name: 'Adana', plate: 1, lon: 35.32, lat: 37.0, pop: 2.3 },
  { id: 'gaz', name: 'Gaziantep', plate: 27, lon: 37.38, lat: 37.07, pop: 2.2 },
  { id: 'urf', name: 'Şanlıurfa', plate: 63, lon: 38.79, lat: 37.16, pop: 2.2 },
  { id: 'koc', name: 'Kocaeli', plate: 41, lon: 29.92, lat: 40.77, pop: 2.1 },
  { id: 'mer', name: 'Mersin', plate: 33, lon: 34.64, lat: 36.8, pop: 1.9 },
  { id: 'diy', name: 'Diyarbakır', plate: 21, lon: 40.23, lat: 37.91, pop: 1.8 },
  { id: 'hat', name: 'Hatay', plate: 31, lon: 36.16, lat: 36.2, pop: 1.5 },
  { id: 'kay', name: 'Kayseri', plate: 38, lon: 35.49, lat: 38.73, pop: 1.4 },
  { id: 'sam', name: 'Samsun', plate: 55, lon: 36.33, lat: 41.29, pop: 1.4 },
  { id: 'den', name: 'Denizli', plate: 20, lon: 29.09, lat: 37.78, pop: 1.1 },
  { id: 'van', name: 'Van', plate: 65, lon: 43.38, lat: 38.49, pop: 1.1 },
  { id: 'mug', name: 'Muğla', plate: 48, lon: 28.36, lat: 37.21, pop: 1.0 },
  { id: 'esk', name: 'Eskişehir', plate: 26, lon: 30.52, lat: 39.78, pop: 0.9 },
  { id: 'tra', name: 'Trabzon', plate: 61, lon: 39.72, lat: 41.0, pop: 0.8 },
  { id: 'mal', name: 'Malatya', plate: 44, lon: 38.31, lat: 38.35, pop: 0.8 },
  { id: 'erz', name: 'Erzurum', plate: 25, lon: 41.27, lat: 39.9, pop: 0.75 },
  { id: 'afy', name: 'Afyonkarahisar', plate: 3, lon: 30.54, lat: 38.76, pop: 0.75 },
  { id: 'siv', name: 'Sivas', plate: 58, lon: 37.02, lat: 39.75, pop: 0.64 },
  { id: 'can', name: 'Çanakkale', plate: 17, lon: 26.41, lat: 40.15, pop: 0.56 },
  { id: 'edi', name: 'Edirne', plate: 22, lon: 26.56, lat: 41.68, pop: 0.41 },
  { id: 'kas', name: 'Kastamonu', plate: 37, lon: 33.78, lat: 41.38, pop: 0.38 },
  { id: 'riz', name: 'Rize', plate: 53, lon: 40.52, lat: 41.02, pop: 0.35 },
  { id: 'nev', name: 'Nevşehir', plate: 50, lon: 34.71, lat: 38.62, pop: 0.31 },
];

export const CITY: Record<string, City> = Object.fromEntries(CITIES.map((c) => [c.id, c]));

export const START_CITIES = ['ist', 'ank', 'izm', 'bur', 'ant', 'kon', 'ada'];

export interface BusModel {
  id: string;
  name: string;
  layout: string;
  seats: number;
  /** 1..5 */
  comfort: number;
  price: number;
  /** litres of diesel per km */
  fuelPerKm: number;
  /** breakdown chance per trip when new */
  breakdown: number;
  /** average km/h */
  speed: number;
  blurb: string;
}

export const BUS_MODELS: BusModel[] = [
  {
    id: 'emektar',
    name: 'Emektar 46',
    layout: '2+2',
    seats: 46,
    comfort: 1,
    price: 1_800_000,
    fuelPerKm: 0.36,
    breakdown: 0.03,
    speed: 75,
    blurb: 'İkinci el, yorgun ama çalışkan. Sık arıza yapar.',
  },
  {
    id: 'yolcu',
    name: 'Yolcu Pro',
    layout: '2+2',
    seats: 46,
    comfort: 2,
    price: 6_000_000,
    fuelPerKm: 0.32,
    breakdown: 0.012,
    speed: 85,
    blurb: 'Klimalı, ekranlı, güvenilir. Filonun belkemiği.',
  },
  {
    id: 'konfor',
    name: 'Konfor 2+1',
    layout: '2+1',
    seats: 38,
    comfort: 3,
    price: 12_000_000,
    fuelPerKm: 0.31,
    breakdown: 0.008,
    speed: 90,
    blurb: 'Geniş koltuk, USB, Wi-Fi. Yolcu daha pahalı bileti kabul eder.',
  },
  {
    id: 'cift',
    name: 'Çift Katlı 72',
    layout: '2+2 · iki kat',
    seats: 72,
    comfort: 3,
    price: 24_000_000,
    fuelPerKm: 0.45,
    breakdown: 0.01,
    speed: 85,
    blurb: 'Yoğun hatların kralı. Dolarsa çok kazandırır, dolmazsa yakıt yakar.',
  },
  {
    id: 'vip',
    name: 'VIP Suit 1+1',
    layout: '1+1',
    seats: 26,
    comfort: 5,
    price: 19_000_000,
    fuelPerKm: 0.3,
    breakdown: 0.005,
    speed: 90,
    blurb: 'Yatar koltuk, kişisel ekran, hostes. Lüks yolcunun tercihi.',
  },
];

export const MODEL: Record<string, BusModel> = Object.fromEntries(BUS_MODELS.map((m) => [m.id, m]));

export const RIVAL_NAMES = [
  'Anadolu Ekspres',
  'Kervan Turizm',
  'Yıldız Seyahat',
  'Karadeniz Hatları',
  'Ege Yolcu',
  'Toros Seyahat',
  'Hilal Turizm',
  'Doğu Ekspres',
  'Marmara Tur',
  'Bozkır Seyahat',
];

export const IKRAM = [
  { name: 'Yok', costPerPax: 0, tolerance: 0, rep: 0, desc: 'Sadece yolculuk.' },
  { name: 'Su', costPerPax: 8, tolerance: 0.04, rep: 6, desc: 'Su ve kolonya.' },
  { name: 'Çay & kek', costPerPax: 30, tolerance: 0.1, rep: 14, desc: 'Muavin çay, kek ve kolonya dağıtır.' },
  { name: 'Tam ikram', costPerPax: 70, tolerance: 0.18, rep: 24, desc: 'Sıcak içecek, sandviç, kolonya, Wi-Fi.' },
];

/** Stylised Türkiye outline (lon, lat). Two shapes: Trakya and Anadolu. */
export const OUTLINE: [number, number][][] = [
  [
    [26.05, 40.6], [26.35, 41.25], [26.6, 41.6], [26.35, 41.75], [26.6, 41.97], [27.5, 42.05], [28.0, 41.98],
    [28.6, 41.45], [29.05, 41.24], [29.0, 41.02], [28.4, 40.98], [28.0, 41.02], [27.5, 40.96], [26.95, 40.62],
    [26.7, 40.42], [26.2, 40.05], [26.4, 40.5], [26.6, 40.62],
  ],
  [
    [29.1, 41.22], [30.0, 41.16], [31.2, 41.1], [31.8, 41.45], [32.3, 41.7], [33.3, 41.95], [33.8, 41.99],
    [35.1, 42.05], [35.8, 41.7], [36.3, 41.32], [37.0, 41.15], [37.9, 41.02], [38.4, 40.93], [39.7, 41.02],
    [40.5, 41.04], [41.4, 41.4], [41.55, 41.52], [42.5, 41.45], [43.4, 41.12], [43.6, 40.6], [43.65, 40.12],
    [44.6, 39.78], [44.8, 39.65], [44.4, 39.4], [44.1, 39.0], [44.3, 38.4], [44.3, 37.9], [44.8, 37.3],
    [43.5, 37.25], [42.3, 37.12], [41.0, 37.08], [40.0, 36.85], [38.8, 36.72], [37.9, 36.8], [36.7, 36.83],
    [36.6, 36.25], [36.4, 35.85], [35.85, 35.85], [35.95, 36.3], [36.15, 36.6], [35.6, 36.62], [35.0, 36.6],
    [34.6, 36.8], [34.0, 36.3], [33.6, 36.15], [32.8, 36.05], [32.0, 36.5], [31.4, 36.75], [30.7, 36.88],
    [30.55, 36.5], [30.15, 36.3], [29.6, 36.2], [29.1, 36.6], [28.8, 36.7], [28.25, 36.75], [27.4, 36.68],
    [27.9, 36.95], [27.4, 37.0], [27.25, 37.4], [27.25, 37.85], [26.8, 38.0], [26.3, 38.3], [26.6, 38.45],
    [26.8, 38.65], [26.7, 39.3], [26.1, 39.5], [26.2, 39.9], [26.4, 40.15], [26.7, 40.38], [27.5, 40.35],
    [28.0, 40.38], [28.6, 40.37], [29.0, 40.42], [29.9, 40.72], [29.3, 40.84], [29.05, 41.02],
  ],
];

// ---------- yan sektörler ----------

export const STATION_COST = 8_000_000;
export const STATION_UPGRADES = [
  { id: 'pompa', name: 'Pompa adası 2 → 4', cost: 3_000_000, mult: 0.4, flat: 0 },
  { id: 'market', name: 'Market', cost: 2_000_000, mult: 0, flat: 15_000 },
  { id: 'yikama', name: 'Oto yıkama', cost: 1_500_000, mult: 0, flat: 8_000 },
  { id: 'kafe', name: 'Kafe', cost: 2_500_000, mult: 0, flat: 12_000 },
  { id: 'sarj', name: 'Elektrikli şarj', cost: 4_000_000, mult: 0, flat: 20_000 },
];

export const KARGO_SETUP = 15_000_000;
export const KARGO_BRANCH = 1_500_000;
export const BANK_LICENSE = 250_000_000;
export const BANK_BRANCH = 10_000_000;
export const CLUB_COST = 120_000_000;
export const PARTY_COST = 5_000_000_000;

export const MANAGER = {
  istasyon: { title: 'Akaryakıt müdürü', salary: 15_000 },
  kargo: { title: 'Kargo müdürü', salary: 20_000 },
  banka: { title: 'Genel müdür', salary: 60_000 },
  kulup: { title: 'Sportif direktör', salary: 40_000 },
} as const;
export type SectorId = keyof typeof MANAGER;

export const MANAGER_NAMES = ['Kemal Arslan', 'Selin Kaya', 'Murat Demirci', 'Ayten Yücel', 'Hakan Öztürk', 'Derya Çınar', 'Okan Taşkın', 'Elif Bozkurt'];

export const LEAGUES = [
  { name: '3. Lig', rivalPower: 35, broadcast: 150_000, ticket: 120, crowd: 3_000 },
  { name: '2. Lig', rivalPower: 50, broadcast: 450_000, ticket: 200, crowd: 7_000 },
  { name: '1. Lig', rivalPower: 64, broadcast: 1_400_000, ticket: 350, crowd: 14_000 },
  { name: 'Süper Lig', rivalPower: 78, broadcast: 5_000_000, ticket: 700, crowd: 30_000 },
];

export const TRANSFERS = [
  { id: 'genc', name: 'Altyapıdan genç', power: 2, cost: 4_000_000 },
  { id: 'tecrube', name: 'Tecrübeli oyuncu', power: 5, cost: 15_000_000 },
  { id: 'yildiz', name: 'Yıldız transfer', power: 10, cost: 60_000_000 },
];

export const OPPONENTS = ['Kuzeyspor', 'Bozkır Gençlik', 'Ege Gücü', 'Toros FK', 'Liman Spor', 'Yayla SK', 'Demirspor Kulübü', 'Çınar Gençlik', 'Kartal Tepe SK', 'Sahil FK', 'Doğu Yıldızı', 'Ova Spor'];
