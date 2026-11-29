import { useEffect, useState } from 'react';
import { CITY, START_CITIES } from './game/data';
import { claimBonus, newGame, startBoost } from './game/engine';
import { clock, mmss, signed, tlShort, weekday } from './game/format';
import { store, useGame } from './game/store';
import { Icons } from './ui/common';
import { Fleet } from './ui/Fleet';
import { Home } from './ui/Home';
import { MapView } from './ui/MapView';
import { Routes } from './ui/Routes';
import { Sectors } from './ui/Sectors';
import { Shop } from './ui/Shop';

const TABS = [
  { id: 'home', label: 'Ana ekran', icon: Icons.home },
  { id: 'map', label: 'Harita', icon: Icons.map },
  { id: 'routes', label: 'Hatlar', icon: Icons.route },
  { id: 'fleet', label: 'Filo', icon: Icons.bus },
  { id: 'sectors', label: 'Yatırımlar', icon: Icons.sector },
  { id: 'shop', label: 'Mağaza', icon: Icons.shop },
];

export function App() {
  const g = useGame();
  useEffect(() => store.run(), []);
  if (!g.state) return <Setup />;
  return <Game />;
}

function Setup() {
  const [name, setName] = useState('Yıldırım Turizm');
  const [city, setCity] = useState('ist');
  return (
    <div className="setup">
      <div className="setup-card">
        <span className="eyebrow">Yazıhaneden holdinge</span>
        <h1>
          Otobüs <em>Firması</em>
        </h1>
        <p className="muted" style={{ margin: 0, fontSize: 17 }}>
          Tek otobüs ve bir otogar yazıhanesiyle başla. Hat ruhsatı al, bilet fiyatını sen belirle, rakip firmalarla aynı yolda yarış.
        </p>
        <div className="field">
          <label className="eyebrow" htmlFor="firm-name">
            Firma adı
          </label>
          <input id="firm-name" value={name} maxLength={28} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="field">
          <span className="eyebrow">Merkez otogar</span>
          <div className="seg" role="group" aria-label="Başlangıç şehri">
            {START_CITIES.map((c) => (
              <button key={c} aria-pressed={city === c} onClick={() => setCity(c)}>
                {CITY[c].name}
              </button>
            ))}
          </div>
        </div>
        <button className="btn primary block" style={{ padding: 14, fontSize: 17 }} onClick={() => store.start(newGame(name, city))}>
          Firmayı kur · 3 M ₺ sermaye
        </button>
      </div>
    </div>
  );
}

function Game() {
  const g = useGame();
  const s = g.state!;
  const [tab, setTab] = useState('home');
  const [ad, setAd] = useState<null | 'boost' | 'bonus'>(null);
  const [settings, setSettings] = useState(false);
  const now = Date.now();
  const boosted = now < s.boostUntil;

  return (
    <div className="app">
      <header className="top">
        <div className="brand">
          <span className="eyebrow">
            Gün {s.day} · {weekday(s.day)} · {clock(s.hour)}
          </span>
          <h1>{s.firm}</h1>
        </div>
        <button className={`chip ${boosted ? 'hot' : ''}`} onClick={() => !boosted && setAd('boost')}>
          {boosted ? `2x · ${mmss(s.boostUntil - now)}` : '1x hız'}
        </button>
        <div className="kasa">
          <span className="eyebrow">Kasa</span>
          <strong className={s.money < 0 ? 'bad' : ''}>{tlShort(s.money)}</strong>
        </div>
        <button className="icon-btn" aria-label="Ayarlar" onClick={() => setSettings(true)}>
          {Icons.gear}
        </button>
      </header>

      <main className="main">
        <div className="rotate-hint" role="note">
          ⟳ Otobüs Firması yatay oynanır. En iyi deneyim için telefonunu yan çevir.
        </div>
        {tab === 'home' && <Home go={setTab} onAd={setAd} />}
        {tab === 'map' && <MapView go={setTab} />}
        {tab === 'routes' && <Routes go={setTab} />}
        {tab === 'fleet' && <Fleet />}
        {tab === 'sectors' && <Sectors />}
        {tab === 'shop' && <Shop onAd={setAd} />}
      </main>

      <nav className="nav" aria-label="Bölümler">
        {TABS.map((t) => (
          <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => setTab(t.id)}>
            {t.icon}
            {t.label}
            {t.id === 'fleet' && s.buses.some((b) => !b.routeId) && s.routes.length > 0 && <span className="badge-dot" />}
          </button>
        ))}
      </nav>

      {g.toast && <div className={`toast ${g.toast.tone}`}>{g.toast.text}</div>}
      {g.offline && <OfflineModal />}
      {ad && <AdModal kind={ad} onClose={() => setAd(null)} />}
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </div>
  );
}

function OfflineModal() {
  const g = useGame();
  const o = g.offline!;
  const mins = Math.round(o.awaySec / 60);
  const counted = Math.round(o.countedSec / 60);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="off-title">
      <div className="modal">
        <span className="eyebrow">Sen yokken</span>
        <h2 id="off-title" style={{ fontSize: 30 }}>
          {mins >= 60 ? `${Math.floor(mins / 60)} sa ${mins % 60} dk` : `${mins} dk`} yoktun
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          Muavinler çalışmaya devam etti. Kapalıyken en fazla 30 dakika, %50 verimle işlenir
          {o.awaySec > o.countedSec ? ` (sayılan: ${counted} dk)` : ''}.
        </p>
        <div className="stats">
          <div className="stat">
            <span className="eyebrow">Kasa değişimi</span>
            <b className={o.moneyAfter - o.moneyBefore >= 0 ? 'good' : 'bad'}>{signed(o.moneyAfter - o.moneyBefore)}</b>
          </div>
          <div className="stat">
            <span className="eyebrow">Sefer</span>
            <b>{o.trips}</b>
          </div>
          <div className="stat">
            <span className="eyebrow">Yolcu</span>
            <b>{o.pax.toLocaleString('tr-TR')}</b>
          </div>
          <div className="stat">
            <span className="eyebrow">Geçen gün</span>
            <b>{o.days}</b>
          </div>
        </div>
        <button className="btn primary block" onClick={() => store.dismissOffline()}>
          Tamam
        </button>
        <small className="muted">Gece Seferi paketiyle 8 saatin tamamı tam verimle işlenir (mağaza sürümünde).</small>
      </div>
    </div>
  );
}

function AdModal({ kind, onClose }: { kind: 'boost' | 'bonus'; onClose: () => void }) {
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  const finish = () => {
    if (kind === 'boost') {
      store.act((s) => startBoost(s, Date.now(), 10), '2x hız 10 dakika açık');
    } else {
      store.act((s) => claimBonus(s, Date.now()), 'Bonus kasada');
    }
    onClose();
  };
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Reklam">
      <div className="modal">
        <span className="eyebrow">Ödüllü reklam · prototip</span>
        <div className="ad-fake">{left > 0 ? `Reklam ${left}…` : 'Reklam bitti'}</div>
        <p className="muted" style={{ margin: 0 }}>
          Gerçek sürümde burada reklam ağı videosu oynar. Ödül sadece reklam bitince verilir.
        </p>
        <div className="row">
          <button className="btn ghost" onClick={onClose}>
            Vazgeç
          </button>
          <button className="btn primary" style={{ flex: 1 }} disabled={left > 0} onClick={finish}>
            {kind === 'boost' ? '2x hızı al' : 'Bonusu al'}
          </button>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ onClose }: { onClose: () => void }) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="set-title">
      <div className="modal">
        <h2 id="set-title" style={{ fontSize: 26 }}>
          Ayarlar
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          Oyun bu cihazda kaydedilir. Prototip sürüm 0.2.
        </p>
        {!confirm ? (
          <button className="btn danger" onClick={() => setConfirm(true)}>
            Oyuna yeniden başla
          </button>
        ) : (
          <div className="stack">
            <p style={{ margin: 0 }}>Bütün ilerleme silinecek. Emin misin?</p>
            <div className="row">
              <button className="btn ghost" onClick={() => setConfirm(false)}>
                Vazgeç
              </button>
              <button
                className="btn danger"
                style={{ flex: 1 }}
                onClick={() => {
                  store.reset();
                  onClose();
                }}
              >
                Evet, sıfırla
              </button>
            </div>
          </div>
        )}
        <button className="btn primary" onClick={onClose}>
          Kapat
        </button>
      </div>
    </div>
  );
}
