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
  { id: 'p02', name: 'Adıyaman', plate: 2, lon: 38.28, lat: 37.79, pop: 0.61 },
  { id: 'p04', name: 'Ağrı', plate: 4, lon: 43.26, lat: 39.55, pop: 0.5 },
  { id: 'p05', name: 'Amasya', plate: 5, lon: 35.71, lat: 40.71, pop: 0.34 },
  { id: 'p08', name: 'Artvin', plate: 8, lon: 41.82, lat: 41.13, pop: 0.17 },
  { id: 'p09', name: 'Aydın', plate: 9, lon: 28.00, lat: 37.74, pop: 1.17 },
  { id: 'p10', name: 'Balıkesir', plate: 10, lon: 27.88, lat: 39.67, pop: 1.28 },
  { id: 'p11', name: 'Bilecik', plate: 11, lon: 30.10, lat: 40.11, pop: 0.23 },
  { id: 'p12', name: 'Bingöl', plate: 12, lon: 40.64, lat: 39.03, pop: 0.28 },
  { id: 'p13', name: 'Bitlis', plate: 13, lon: 42.38, lat: 38.53, pop: 0.36 },
  { id: 'p14', name: 'Bolu', plate: 14, lon: 31.61, lat: 40.60, pop: 0.32 },
  { id: 'p15', name: 'Burdur', plate: 15, lon: 30.08, lat: 37.41, pop: 0.27 },
  { id: 'p18', name: 'Çankırı', plate: 18, lon: 33.45, lat: 40.68, pop: 0.2 },
  { id: 'p19', name: 'Çorum', plate: 19, lon: 34.67, lat: 40.57, pop: 0.53 },
  { id: 'p23', name: 'Elazığ', plate: 23, lon: 39.40, lat: 38.66, pop: 0.6 },
  { id: 'p24', name: 'Erzincan', plate: 24, lon: 39.30, lat: 39.66, pop: 0.24 },
  { id: 'p28', name: 'Giresun', plate: 28, lon: 38.57, lat: 40.58, pop: 0.45 },
  { id: 'p29', name: 'Gümüşhane', plate: 29, lon: 39.39, lat: 40.33, pop: 0.14 },
  { id: 'p30', name: 'Hakkâri', plate: 30, lon: 44.06, lat: 37.46, pop: 0.28 },
  { id: 'p32', name: 'Isparta', plate: 32, lon: 30.94, lat: 37.93, pop: 0.45 },
  { id: 'p36', name: 'Kars', plate: 36, lon: 43.06, lat: 40.45, pop: 0.27 },
  { id: 'p39', name: 'Kırklareli', plate: 39, lon: 27.44, lat: 41.68, pop: 0.37 },
  { id: 'p40', name: 'Kırşehir', plate: 40, lon: 34.11, lat: 39.31, pop: 0.24 },
  { id: 'p43', name: 'Kütahya', plate: 43, lon: 29.58, lat: 39.30, pop: 0.58 },
  { id: 'p45', name: 'Manisa', plate: 45, lon: 28.13, lat: 38.76, pop: 1.47 },
  { id: 'p46', name: 'Kahramanmaraş', plate: 46, lon: 36.95, lat: 37.89, pop: 1.12 },
  { id: 'p47', name: 'Mardin', plate: 47, lon: 40.84, lat: 37.34, pop: 0.89 },
  { id: 'p49', name: 'Muş', plate: 49, lon: 41.84, lat: 39.00, pop: 0.4 },
  { id: 'p51', name: 'Niğde', plate: 51, lon: 34.68, lat: 37.90, pop: 0.37 },
  { id: 'p52', name: 'Ordu', plate: 52, lon: 37.50, lat: 40.80, pop: 0.76 },
  { id: 'p54', name: 'Sakarya', plate: 54, lon: 30.50, lat: 40.75, pop: 1.1 },
  { id: 'p56', name: 'Siirt', plate: 56, lon: 42.13, lat: 37.91, pop: 0.33 },
  { id: 'p57', name: 'Sinop', plate: 57, lon: 34.88, lat: 41.63, pop: 0.22 },
  { id: 'p59', name: 'Tekirdağ', plate: 59, lon: 27.39, lat: 41.08, pop: 1.17 },
  { id: 'p60', name: 'Tokat', plate: 60, lon: 36.56, lat: 40.37, pop: 0.6 },
  { id: 'p62', name: 'Tunceli', plate: 62, lon: 39.47, lat: 39.19, pop: 0.09 },
  { id: 'p64', name: 'Uşak', plate: 64, lon: 29.37, lat: 38.57, pop: 0.37 },
  { id: 'p66', name: 'Yozgat', plate: 66, lon: 35.23, lat: 39.66, pop: 0.42 },
  { id: 'p67', name: 'Zonguldak', plate: 67, lon: 31.83, lat: 41.27, pop: 0.59 },
  { id: 'p68', name: 'Aksaray', plate: 68, lon: 33.84, lat: 38.45, pop: 0.43 },
  { id: 'p69', name: 'Bayburt', plate: 69, lon: 40.19, lat: 40.25, pop: 0.09 },
  { id: 'p70', name: 'Karaman', plate: 70, lon: 33.27, lat: 37.09, pop: 0.26 },
  { id: 'p71', name: 'Kırıkkale', plate: 71, lon: 33.70, lat: 39.86, pop: 0.28 },
  { id: 'p72', name: 'Batman', plate: 72, lon: 41.38, lat: 37.96, pop: 0.65 },
  { id: 'p73', name: 'Şırnak', plate: 73, lon: 42.52, lat: 37.46, pop: 0.57 },
  { id: 'p74', name: 'Bartın', plate: 74, lon: 32.52, lat: 41.58, pop: 0.2 },
  { id: 'p75', name: 'Ardahan', plate: 75, lon: 42.80, lat: 41.12, pop: 0.09 },
  { id: 'p76', name: 'Iğdır', plate: 76, lon: 43.98, lat: 39.90, pop: 0.21 },
  { id: 'p77', name: 'Yalova', plate: 77, lon: 29.21, lat: 40.60, pop: 0.3 },
  { id: 'p78', name: 'Karabük', plate: 78, lon: 32.65, lat: 41.19, pop: 0.25 },
  { id: 'p79', name: 'Kilis', plate: 79, lon: 37.14, lat: 36.80, pop: 0.15 },
  { id: 'p80', name: 'Osmaniye', plate: 80, lon: 36.26, lat: 37.28, pop: 0.56 },
  { id: 'p81', name: 'Düzce', plate: 81, lon: 31.23, lat: 40.87, pop: 0.41 },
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
  /** sehir: ilçeler arası, yol: şehirlerarası */
  cat: 'sehir' | 'yol';
  /** fabrikadan teslim süresi (oyun günü) */
  delivery: number;
  /** ₺ / km enerji (elektrikli için) */
  energyPerKm?: number;
}

export const BUS_MODELS: BusModel[] = [
  {
    id: 'midi',
    name: 'Midibüs 27',
    layout: 'şehir içi',
    seats: 27,
    comfort: 1,
    price: 650_000,
    fuelPerKm: 0.22,
    breakdown: 0.006,
    speed: 26,
    blurb: 'Dar sokakların kralı. Ucuz, çevik, az yakar.',
    cat: 'sehir',
    delivery: 1,
  },
  {
    id: 'solo',
    name: 'Şehir Otobüsü 12 m',
    layout: 'şehir içi',
    seats: 80,
    comfort: 2,
    price: 2_400_000,
    fuelPerKm: 0.38,
    breakdown: 0.005,
    speed: 24,
    blurb: 'Ayakta yolcuyla 80 kişi. Kalabalık ilçelerde para basar.',
    cat: 'sehir',
    delivery: 1,
  },
  {
    id: 'elektrik',
    name: 'Elektrikli 12 m',
    layout: 'şehir içi',
    seats: 80,
    comfort: 3,
    price: 4_200_000,
    fuelPerKm: 0,
    energyPerKm: 4,
    breakdown: 0.003,
    speed: 25,
    blurb: 'Sessiz, yakıt yok. Lüks ilçelerin yolcusu bayılır.',
    cat: 'sehir',
    delivery: 2,
  },
  {
    id: 'koruklu',
    name: 'Körüklü 18 m',
    layout: 'şehir içi',
    seats: 140,
    comfort: 2,
    price: 5_600_000,
    fuelPerKm: 0.52,
    breakdown: 0.006,
    speed: 22,
    blurb: 'Metrobüs gibi: dolu giderse en kârlısı.',
    cat: 'sehir',
    delivery: 2,
  },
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
    cat: 'yol',
    delivery: 1,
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
    cat: 'yol',
    delivery: 2,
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
    cat: 'yol',
    delivery: 2,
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
    cat: 'yol',
    delivery: 3,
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
    cat: 'yol',
    delivery: 3,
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
  taksi: { title: 'Taksi filo şefi', salary: 25_000 },
  okul: { title: 'Eğitim koordinatörü', salary: 30_000 },
  fabrika: { title: 'Fabrika müdürü', salary: 400_000 },
  marina: { title: 'Marina müdürü', salary: 300_000 },
  liman: { title: 'Liman işletme müdürü', salary: 800_000 },
  hava: { title: 'Havayolu genel müdürü', salary: 1_500_000 },
  uni: { title: 'Rektör', salary: 600_000 },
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

// ---------- İstanbul ilçeleri ----------

export type Tier = 0 | 1 | 2 | 3;
export const TIERS = [
  { name: 'Ekonomik', fare: 0.85, terminal: 150_000, color: '#7d8597' },
  { name: 'Orta', fare: 1, terminal: 250_000, color: '#3f9e74' },
  { name: 'Premium', fare: 1.2, terminal: 400_000, color: '#4f7fd9' },
  { name: 'Lüks', fare: 1.45, terminal: 650_000, color: '#b07de0' },
];

export interface District {
  id: string;
  name: string;
  side: 'Avrupa' | 'Anadolu';
  lon: number;
  lat: number;
  /** nüfus, bin kişi */
  pop: number;
  tier: Tier;
}

const D = (name: string, side: District['side'], lon: number, lat: number, pop: number, tier: Tier): District => ({
  id: 'd-' + name.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, ''),
  name,
  side,
  lon,
  lat,
  pop,
  tier,
});

export const DISTRICTS: District[] = [
  D('Esenyurt', 'Avrupa', 28.67, 41.03, 980, 0),
  D('Beylikdüzü', 'Avrupa', 28.64, 40.99, 400, 1),
  D('Küçükçekmece', 'Avrupa', 28.78, 41.0, 790, 1),
  D('Başakşehir', 'Avrupa', 28.8, 41.09, 500, 1),
  D('Bağcılar', 'Avrupa', 28.84, 41.04, 730, 0),
  D('Bahçelievler', 'Avrupa', 28.86, 41.0, 580, 1),
  D('Bakırköy', 'Avrupa', 28.87, 40.98, 220, 2),
  D('Gaziosmanpaşa', 'Avrupa', 28.91, 41.07, 480, 0),
  D('Eyüpsultan', 'Avrupa', 28.93, 41.05, 400, 1),
  D('Fatih', 'Avrupa', 28.95, 41.01, 370, 1),
  D('Beyoğlu', 'Avrupa', 28.98, 41.03, 220, 2),
  D('Şişli', 'Avrupa', 28.99, 41.06, 270, 2),
  D('Beşiktaş', 'Avrupa', 29.01, 41.045, 170, 3),
  D('Sarıyer', 'Avrupa', 29.05, 41.17, 340, 3),
  D('Arnavutköy', 'Avrupa', 28.74, 41.18, 330, 0),
  D('Silivri', 'Avrupa', 28.25, 41.07, 220, 0),
  D('Üsküdar', 'Anadolu', 29.02, 41.02, 520, 2),
  D('Kadıköy', 'Anadolu', 29.03, 40.985, 480, 3),
  D('Ataşehir', 'Anadolu', 29.12, 40.99, 420, 2),
  D('Ümraniye', 'Anadolu', 29.12, 41.03, 720, 1),
  D('Beykoz', 'Anadolu', 29.1, 41.13, 250, 2),
  D('Maltepe', 'Anadolu', 29.13, 40.93, 520, 1),
  D('Kartal', 'Anadolu', 29.19, 40.89, 480, 1),
  D('Sancaktepe', 'Anadolu', 29.23, 41.0, 480, 0),
  D('Pendik', 'Anadolu', 29.23, 40.875, 740, 0),
  D('Sultanbeyli', 'Anadolu', 29.27, 40.96, 360, 0),
  D('Tuzla', 'Anadolu', 29.3, 40.82, 290, 0),
  D('Şile', 'Anadolu', 29.61, 41.17, 40, 1),
  D('Avcılar', 'Avrupa', 28.72, 41.02, 450, 1),
  D('Bayrampaşa', 'Avrupa', 28.9, 41.05, 270, 1),
  D('Büyükçekmece', 'Avrupa', 28.54, 41.05, 270, 1),
  D('Çatalca', 'Avrupa', 28.36, 41.33, 75, 0),
  D('Çekmeköy', 'Anadolu', 29.28, 41.07, 290, 1),
  D('Esenler', 'Avrupa', 28.87, 41.06, 440, 0),
  D('Güngören', 'Avrupa', 28.88, 41.02, 280, 0),
  D('Kağıthane', 'Avrupa', 28.98, 41.08, 460, 1),
  D('Sultangazi', 'Avrupa', 28.87, 41.12, 540, 0),
  D('Zeytinburnu', 'Avrupa', 28.91, 41.01, 290, 1),
];
export const DISTRICT: Record<string, District> = Object.fromEntries(DISTRICTS.map((d) => [d.id, d]));

/** Kaba İstanbul kara şekli (lon, lat): Avrupa ve Anadolu yakaları. */
export const IST_OUTLINE: [number, number][][] = [
  [[28.0, 41.08], [28.25, 41.07], [28.58, 41.02], [28.8, 40.97], [28.98, 41.0], [29.0, 41.04], [29.05, 41.1], [29.06, 41.17], [29.1, 41.23], [29.0, 41.26], [28.68, 41.35], [28.3, 41.5], [28.0, 41.55]],
  [[29.02, 41.0], [29.04, 40.98], [29.06, 40.95], [29.13, 40.91], [29.22, 40.87], [29.3, 40.81], [29.38, 40.84], [29.55, 40.93], [29.95, 41.0], [29.95, 41.15], [29.6, 41.19], [29.25, 41.23], [29.13, 41.22], [29.08, 41.14], [29.05, 41.06]],
];

export const IST_OTOGAR_COST = 3_000_000;

// ---------- marka ----------

export const BRAND_COLORS = ['#e63946', '#ff6a3d', '#f2b632', '#2a9d6f', '#2f6fde', '#7b4fd6', '#1d3557'];
export const LOGOS = ['yildiz', 'simsek', 'kanat', 'dag', 'dalga', 'ok'] as const;
export type LogoId = (typeof LOGOS)[number];

// ---------- personel, müşteriler, piyasa ----------

export const DRIVER_NAMES = ['Mehmet Usta', 'Ali Rıza', 'Hasan Kaptan', 'Cemil Abi', 'Yusuf Demir', 'Ramazan Kılıç', 'Erkan Usta', 'Sevgi Yıldız', 'Bülent Kara', 'Nuri Bey', 'Gökhan Aydın', 'Ayşe Toprak', 'Recep Yılmaz', 'Kadir Şahin', 'Zeynep Er', 'Osman Çelik'];

export const CHARTER_CLIENTS = [
  { client: 'Düğün konvoyu', text: 'Gelin alma için {n} otobüs, davul zurna dahil.' },
  { client: 'Okul gezisi', text: '{n} otobüs öğrenci müze gezisine gidecek.' },
  { client: 'Fabrika servisi', text: 'Vardiya servisi için {n} otobüs lazım.' },
  { client: 'Taraftar grubu', text: 'Deplasman maçı için {n} otobüs, bayraklar asılacak.' },
  { client: 'Tur şirketi', text: 'Turist kafilesi için {n} otobüs, rehber sizde.' },
  { client: 'Dizi seti', text: 'Çekimler için {n} otobüs figüran taşıyacak.' },
  { client: 'Kurumsal etkinlik', text: 'Şirket pikniği için {n} otobüs.' },
  { client: 'Konser organizasyonu', text: 'Konser çıkışı için {n} otobüs ring yapacak.' },
];

export const STOCKS = [
  { id: 'OTOGR', name: 'Otogar Yatırım', price: 42, vol: 0.03 },
  { id: 'YAKIT', name: 'Anadolu Enerji', price: 118, vol: 0.025 },
  { id: 'TEKNO', name: 'Boğaziçi Teknoloji', price: 260, vol: 0.04 },
  { id: 'GIDA', name: 'Ova Gıda', price: 64, vol: 0.018 },
  { id: 'MRBNK', name: 'Marmara Bank', price: 31, vol: 0.022 },
];


// ---------- ülkeler ----------

export interface ForeignCity {
  id: string;
  name: string;
  lon: number;
  lat: number;
  pop: number;
}

export interface Country {
  id: string;
  name: string;
  /** para birimi sembolü ve kodu */
  cur: string;
  code: string;
  /** başlangıç kuru: 1 birim kaç ₺ */
  base: number;
  /** ülke ofisi kuruluş bedeli (₺, Türkiye kasasından) */
  openCost: number;
  /** yurt içi bilet çarpanı (alım gücü) */
  fareMul: number;
  /** İstanbul'dan gurbetçi hattı talep çarpanı */
  gurbet: number;
  blurb: string;
  cities: ForeignCity[];
  outline: [number, number][][];
}

const FC = (cc: string, name: string, lon: number, lat: number, pop: number): ForeignCity => ({
  id: `${cc}-${name.toLocaleLowerCase('tr-TR').replace(/[^a-zçğıöşü]/g, '')}`,
  name,
  lon,
  lat,
  pop,
});

export const COUNTRIES: Country[] = [
  {
    id: 'bg',
    name: 'Bulgaristan',
    cur: '€',
    code: 'EUR',
    base: 55.6,
    openCost: 20_000_000,
    fareMul: 1.3,
    gurbet: 1.4,
    blurb: 'Kapıkule\'nin hemen ötesi. Sofya ve Karadeniz kıyısı, euro ile.',
    cities: [FC('bg', 'Sofya', 23.32, 42.7, 1.3), FC('bg', 'Filibe', 24.75, 42.14, 0.35), FC('bg', 'Varna', 27.91, 43.21, 0.34), FC('bg', 'Burgaz', 27.47, 42.5, 0.2)],
    outline: [[[22.4, 44.0], [22.9, 43.8], [24.4, 43.7], [25.6, 43.6], [27.0, 44.1], [28.6, 43.7], [27.9, 43.0], [27.6, 42.4], [28.0, 42.0], [27.0, 42.1], [26.1, 41.7], [25.3, 41.2], [24.0, 41.5], [22.9, 41.3], [22.4, 42.3], [23.0, 43.1]]],
  },
  {
    id: 'ge',
    name: 'Gürcistan',
    cur: '₾',
    code: 'GEL',
    base: 18.6,
    openCost: 12_000_000,
    fareMul: 0.8,
    gurbet: 1.1,
    blurb: 'Sarp\'tan Batum\'a, Tiflis\'e. Karadeniz turizmi ve ticaret yolu.',
    cities: [FC('ge', 'Tiflis', 44.79, 41.72, 1.2), FC('ge', 'Batum', 41.64, 41.65, 0.17), FC('ge', 'Kutaisi', 42.7, 42.27, 0.13), FC('ge', 'Rustavi', 45.0, 41.55, 0.13)],
    outline: [[[40.0, 43.4], [42.5, 43.2], [44.0, 42.7], [45.7, 42.5], [46.6, 41.8], [46.0, 41.2], [45.0, 41.3], [43.4, 41.1], [42.5, 41.5], [41.5, 41.5], [41.7, 42.0], [41.5, 42.6]]],
  },
  {
    id: 'az',
    name: 'Azerbaycan',
    cur: '₼',
    code: 'AZN',
    base: 29.8,
    openCost: 18_000_000,
    fareMul: 0.9,
    gurbet: 1.2,
    blurb: 'İki devlet, tek millet. Bakü\'de petrol parası, Nahçıvan\'da kardeş hattı.',
    cities: [FC('az', 'Bakü', 49.87, 40.41, 2.3), FC('az', 'Gence', 46.36, 40.68, 0.34), FC('az', 'Sumgayıt', 49.67, 40.59, 0.35), FC('az', 'Şeki', 47.17, 41.19, 0.07), FC('az', 'Nahçıvan', 45.41, 39.21, 0.1)],
    outline: [
      [[45.0, 41.3], [46.5, 41.9], [47.8, 41.2], [48.6, 41.8], [49.5, 40.9], [50.4, 40.3], [49.5, 40.0], [49.0, 39.2], [48.3, 38.4], [48.0, 39.0], [46.5, 38.9], [46.5, 39.6], [45.6, 40.2], [45.5, 41.0]],
      [[44.8, 39.7], [45.9, 39.3], [46.1, 38.85], [45.4, 38.9], [44.8, 39.4]],
    ],
  },
  {
    id: 'de',
    name: 'Almanya',
    cur: '€',
    code: 'EUR',
    base: 55.6,
    openCost: 60_000_000,
    fareMul: 2.2,
    gurbet: 3,
    blurb: '3 milyon gurbetçi! İstanbul–Köln hattı yazın taşar. Bilet euro ile.',
    cities: [
      FC('de', 'Berlin', 13.4, 52.52, 3.7),
      FC('de', 'Hamburg', 9.99, 53.55, 1.9),
      FC('de', 'Münih', 11.58, 48.14, 1.5),
      FC('de', 'Köln', 6.96, 50.94, 1.1),
      FC('de', 'Frankfurt', 8.68, 50.11, 0.77),
      FC('de', 'Stuttgart', 9.18, 48.78, 0.63),
      FC('de', 'Düsseldorf', 6.77, 51.23, 0.62),
      FC('de', 'Dortmund', 7.47, 51.51, 0.59),
    ],
    outline: [[[6.1, 50.1], [6.0, 51.8], [7.0, 52.3], [7.0, 53.3], [8.6, 53.9], [8.9, 54.9], [9.9, 54.8], [11.0, 54.0], [13.0, 54.5], [14.2, 53.9], [14.6, 52.6], [14.9, 51.0], [14.3, 50.9], [12.5, 50.4], [12.1, 50.3], [13.8, 48.8], [13.0, 47.6], [10.5, 47.5], [9.6, 47.6], [7.6, 47.6], [7.6, 48.1], [8.2, 49.0], [6.4, 49.2]]],
  },
];
export const COUNTRY: Record<string, Country> = Object.fromEntries(COUNTRIES.map((c) => [c.id, c]));
export const FOREIGN_CITY: Record<string, ForeignCity & { country: string }> = Object.fromEntries(
  COUNTRIES.flatMap((c) => c.cities.map((x) => [x.id, { ...x, country: c.id }])),
);

// ---------- taksi ve okul ----------

export const TAXI_SETUP = 25_000_000;
/** ilçe sınıfına göre durak + 3 plaka bedeli */
export const TAXI_STAND = [3_000_000, 5_000_000, 8_000_000, 12_000_000];
export const TAXI_CAR = 900_000;
export const TAXI_MAX = 12;

export const SCHOOL_SETUP = 60_000_000;
/** ilçe sınıfına göre kampüs bedeli ve yıllık ücret (öğrenci başı) */
export const SCHOOL_COST = [20_000_000, 30_000_000, 45_000_000, 65_000_000];
export const SCHOOL_FEE = [90_000, 150_000, 260_000, 450_000];
export const SCHOOL_UPGRADES = [
  { id: 'lab', name: 'Fen laboratuvarı', cost: 5_000_000, success: 5 },
  { id: 'spor', name: 'Spor salonu', cost: 8_000_000, success: 3 },
  { id: 'kutup', name: 'Kütüphane', cost: 4_000_000, success: 3 },
  { id: 'robot', name: 'Robotik atölyesi', cost: 12_000_000, success: 6 },
];

// ---------- geç oyun ----------

export const FACTORY_COST = 1_500_000_000;
export const FACTORY_LEVEL_COST = (lvl: number) => 600_000_000 * lvl;

export const MARINA_SETUP = 1_000_000_000;
export const MARINAS = [
  { id: 'bodrum', name: 'Bodrum', cost: 600_000_000, demand: 1.3 },
  { id: 'gocek', name: 'Göcek', cost: 450_000_000, demand: 1.1 },
  { id: 'marmaris', name: 'Marmaris', cost: 400_000_000, demand: 1 },
  { id: 'cesme', name: 'Çeşme', cost: 500_000_000, demand: 1.15 },
  { id: 'kas', name: 'Kaş', cost: 300_000_000, demand: 0.85 },
  { id: 'fethiye', name: 'Fethiye', cost: 350_000_000, demand: 0.95 },
];
export const YACHTS = [
  { id: 'gulet', name: 'Ahşap gulet', cost: 60_000_000, daily: 3_500_000, cap: 12 },
  { id: 'motor', name: 'Motoryat', cost: 220_000_000, daily: 13_000_000, cap: 10 },
  { id: 'mega', name: 'Mega yat', cost: 900_000_000, daily: 52_000_000, cap: 4 },
];

export const PORT_SETUP = 3_000_000_000;
export const PORTS = [
  { id: 'ambarli', name: 'Ambarlı (İstanbul)', cost: 2_500_000_000 },
  { id: 'mersin', name: 'Mersin', cost: 2_000_000_000 },
  { id: 'izmir', name: 'Alsancak (İzmir)', cost: 1_600_000_000 },
  { id: 'samsun', name: 'Samsun', cost: 1_000_000_000 },
];
export const SHIPS = [
  { id: 'roro', name: 'Ro-Ro gemisi', cost: 1_200_000_000, cargo: 1 },
  { id: 'konteyner', name: 'Konteyner gemisi', cost: 3_000_000_000, cargo: 2.8 },
  { id: 'tanker', name: 'Tanker', cost: 5_000_000_000, cargo: 5 },
];
/** ihracat hedefleri: sefer günü ve konteyner başı € ücret */
export const DESTINATIONS = [
  { id: 'hayfa', name: 'Hayfa', days: 3, eur: 900_000 },
  { id: 'iskenderiye', name: 'İskenderiye', days: 4, eur: 1_150_000 },
  { id: 'pire', name: 'Pire', days: 3, eur: 950_000 },
  { id: 'koper', name: 'Koper', days: 6, eur: 1_700_000 },
  { id: 'rotterdam', name: 'Rotterdam', days: 11, eur: 3_300_000 },
  { id: 'hamburg', name: 'Hamburg', days: 12, eur: 3_600_000 },
  { id: 'sangay', name: 'Şanghay (Süveyş)', days: 24, eur: 8_000_000 },
];

export const AIR_SETUP = 6_000_000_000;
export const PLANES = [
  { id: 'turbo', name: 'Turboprop 72', cost: 450_000_000, seats: 72, speed: 500, range: 1500 },
  { id: 'dar', name: 'Dar gövde 186', cost: 1_300_000_000, seats: 186, speed: 820, range: 5500 },
  { id: 'genis', name: 'Geniş gövde 330', cost: 3_800_000_000, seats: 330, speed: 900, range: 12000 },
];
/** havalimanı olan şehirler (yurt içi + dış hatlar) */
export const AIRPORTS = [
  { id: 'ist', name: 'İstanbul', lon: 28.75, lat: 41.26, pop: 15.7 },
  { id: 'ank', name: 'Ankara', lon: 32.99, lat: 40.13, pop: 5.8 },
  { id: 'izm', name: 'İzmir', lon: 27.16, lat: 38.29, pop: 4.5 },
  { id: 'ant', name: 'Antalya', lon: 30.8, lat: 36.9, pop: 2.7 },
  { id: 'ada', name: 'Adana', lon: 35.29, lat: 36.98, pop: 2.3 },
  { id: 'tra', name: 'Trabzon', lon: 39.79, lat: 40.99, pop: 0.8 },
  { id: 'diy', name: 'Diyarbakır', lon: 40.2, lat: 37.89, pop: 1.8 },
  { id: 'van', name: 'Van', lon: 43.33, lat: 38.47, pop: 1.1 },
  { id: 'mug', name: 'Bodrum', lon: 27.66, lat: 37.25, pop: 1.0 },
  { id: 'erz', name: 'Erzurum', lon: 41.17, lat: 39.96, pop: 0.75 },
  { id: 'x-ber', name: 'Berlin', lon: 13.5, lat: 52.36, pop: 3.7, intl: true },
  { id: 'x-col', name: 'Köln', lon: 7.14, lat: 50.87, pop: 1.1, intl: true },
  { id: 'x-lon', name: 'Londra', lon: -0.45, lat: 51.47, pop: 9, intl: true },
  { id: 'x-dxb', name: 'Dubai', lon: 55.36, lat: 25.25, pop: 3.5, intl: true },
  { id: 'x-bak', name: 'Bakü', lon: 50.05, lat: 40.47, pop: 2.3, intl: true },
  { id: 'x-nyc', name: 'New York', lon: -73.78, lat: 40.64, pop: 8.3, intl: true },
];

export const UNI_SETUP = 1_000_000_000;
export const UNI_CAMPUS = 300_000_000;
export const FACULTIES = [
  { id: 'muh', name: 'Mühendislik', cost: 150_000_000, cap: 4000 },
  { id: 'tip', name: 'Tıp', cost: 400_000_000, cap: 2500, fee: 1.6 },
  { id: 'hukuk', name: 'Hukuk', cost: 120_000_000, cap: 3000 },
  { id: 'iktisat', name: 'İktisat', cost: 90_000_000, cap: 3500 },
  { id: 'turizm', name: 'Turizm ve Ulaştırma', cost: 70_000_000, cap: 3000 },
];

export const PARTY_COLORS = ['#e8a33d', '#3da5e8', '#9b5de5', '#2ec4b6', '#f15bb5'];
export const RIVAL_PARTIES = ['Yeni Yol Partisi', 'Bereket Hareketi', 'Halkın Sesi', 'Yarın Birliği'];
export const ELECTION_EVERY = 30;
