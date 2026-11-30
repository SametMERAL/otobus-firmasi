import { useEffect, useState } from 'react';
import { BRAND_COLORS, DISTRICTS, LogoId, LOGOS, TIERS } from './game/data';
import { claimBonus, describeEvent, newGame, resolveEvent, resolveEventByAd, startBoost } from './game/engine';
import { clock, mmss, signed, tlShort, weekday } from './game/format';
import { audioState, isMuted, play, setMuted, unlockAudio } from './game/sfx';
import { store, useGame } from './game/store';
import { adsOff, nativeAds, showRewarded } from './monetize';
import { BusArt, Icons, Jeton, Logo } from './ui/common';
import { Fleet } from './ui/Fleet';
import { Home } from './ui/Home';
import { MapView } from './ui/MapView';
import { Market } from './ui/Market';
import { Routes } from './ui/Routes';
import { Sectors } from './ui/Sectors';
import { Shop } from './ui/Shop';

const TABS = [
  { id: 'home', label: 'Ana ekran', icon: Icons.home },
  { id: 'map', label: 'Harita', icon: Icons.map },
  { id: 'routes', label: 'Hatlar', icon: Icons.route },
  { id: 'fleet', label: 'Filo', icon: Icons.bus },
  { id: 'market', label: 'Piyasa', icon: Icons.market },
  { id: 'sectors', label: 'Yatırımlar', icon: Icons.sector },
];

export function App() {
  const g = useGame();
  useEffect(() => {
    store.run();
    const unlock = () => unlockAudio();
    const evs = ['touchend', 'click', 'pointerup', 'keydown'];
    for (const e of evs) window.addEventListener(e, unlock, { passive: true });
    return () => {
      for (const e of evs) window.removeEventListener(e, unlock);
    };
  }, []);
  if (!g.state) return <Setup />;
  return <Game />;
}

function Setup() {
  const [name, setName] = useState('Yıldırım Turizm');
  const [color, setColor] = useState(BRAND_COLORS[0]);
  const [logo, setLogo] = useState<LogoId>('yildiz');
  const [district, setDistrict] = useState('d-bağcılar');
  const g = useGame();
  const byTier = [3, 2, 1, 0].map((t) => ({ tier: t, list: DISTRICTS.filter((d) => d.tier === t) }));
  return (
    <div className="setup" style={{ ['--brand' as string]: color }}>
      <div className="setup-grid">
        <div className="stack">
          <span className="eyebrow">Yazıhaneden holdinge</span>
          <h1>
            Otobüs <em style={{ color }}>Firması</em>
          </h1>
          <p className="muted" style={{ margin: 0, fontSize: 16 }}>
            İstanbul'un bir ilçesinde ilk terminalini aç. İlçeler arası hatlarla büyü, otogara geç, Türkiye'ye yayıl.
          </p>
          {g.oldSave && <small className="bad">Bu sürümde oyun baştan tasarlandı; eski kaydın taşınamadı. Yeni firmanı kur!</small>}
          <div className="brand-preview" style={{ borderColor: color }}>
            <Logo logo={logo} color={color} size={48} />
            <div>
              <b style={{ fontFamily: 'var(--display)', fontSize: 24 }}>{name || 'Firma adı'}</b>
              <small className="muted" style={{ display: 'block' }}>
                Merkez: {DISTRICTS.find((d) => d.id === district)?.name} terminali
              </small>
            </div>
          </div>
          <BusArt model="midi" color={color} />
        </div>
        <div className="stack">
          <div className="field">
            <label className="eyebrow" htmlFor="firm-name">
              Firma adı
            </label>
            <input id="firm-name" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field">
            <span className="eyebrow">Firma rengi</span>
            <div className="row wrap" style={{ gap: 8 }}>
              {BRAND_COLORS.map((c) => (
                <button key={c} className="swatch" aria-label={`Renk ${c}`} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />
              ))}
            </div>
          </div>
          <div className="field">
            <span className="eyebrow">Logo</span>
            <div className="row wrap" style={{ gap: 8 }}>
              {LOGOS.map((l) => (
                <button key={l} className="logo-pick" aria-label={`Logo ${l}`} aria-pressed={l === logo} onClick={() => setLogo(l)}>
                  <Logo logo={l} color={color} size={36} />
                </button>
              ))}
            </div>
          </div>
          <div className="field">
            <span className="eyebrow">İlk terminalin (ücretsiz)</span>
            <div className="district-pick">
              {byTier.map(({ tier, list }) => (
                <div key={tier} className="row wrap" style={{ gap: 6 }}>
                  <small className="tier-label" style={{ color: TIERS[tier].color }}>
                    {TIERS[tier].name}
                  </small>
                  {list.map((d) => (
                    <button key={d.id} className="chip-btn" aria-pressed={d.id === district} onClick={() => setDistrict(d.id)}>
                      {d.name}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <small className="muted">Lüks ilçede bilet pahalı ama yeni terminaller de pahalı. Ekonomik ilçede kalabalık çok, bilet ucuz.</small>
          </div>
          <button className="btn primary block" style={{ padding: 14, fontSize: 17 }} onClick={() => store.start(newGame(name, color, logo, district))}>
            Firmayı kur · 1,5 M ₺ sermaye
          </button>
          <details className="import-box">
            <summary>Kayıt kodum var (başka cihazdan devam et)</summary>
            <SaveImportInline />
          </details>
        </div>
      </div>
    </div>
  );
}

type Ad = { label: string; done: () => void } | null;

function Game() {
  const g = useGame();
  const s = g.state!;
  const [tab, setTab] = useState('home');
  const [ad, setAd] = useState<Ad>(null);
  const [settings, setSettings] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const ms = Date.now();
  const boosted = ms < s.boostUntil;
  const watchAd = (label: string, done: () => void) => {
    if (adsOff()) return done();
    if (!nativeAds()) return setAd({ label, done });
    void showRewarded().then((ok) => {
      if (ok) done();
      else store.showToast('Reklam şu an yüklenemedi, biraz sonra tekrar dene.', 'bad');
    });
  };
  const boost = () => watchAd('10 dakika 2x hız', () => store.act((st) => startBoost(st, Date.now(), 10), '2x hız açıldı'));
  const bonus = () => watchAd('Patron bonusu', () => store.act((st) => claimBonus(st, Date.now())));
  const go = (t: string) => {
    play('tap');
    setTab(t);
  };

  return (
    <div className="app" style={{ ['--brand' as string]: s.color }}>
      <header className="top">
        <Logo logo={s.logo} color={s.color} size={34} />
        <div className="brand">
          <span className="eyebrow">
            Gün {s.day} · {weekday(s.day)} · {clock(s.hour)}
          </span>
          <h1>{s.firm}</h1>
        </div>
        <button className={`chip ${boosted ? 'hot' : ''}`} onClick={() => !boosted && boost()}>
          {boosted ? `2x · ${mmss(s.boostUntil - ms)}` : '1x'}
        </button>
        <button className="chip" onClick={() => go('shop')} aria-label="Mağaza">
          <Jeton n={s.jeton} />
        </button>
        <div className="kasa">
          <span className="eyebrow">Kasa</span>
          <strong className={s.money < 0 ? 'bad' : ''}>{tlShort(s.money)}</strong>
          {g.flow.amount > 0 && (
            <span key={g.flow.id} className="flow">
              +{tlShort(g.flow.amount)}
            </span>
          )}
        </div>
        <button
          className="icon-btn"
          aria-label={muted ? 'Sesi aç' : 'Sesi kapat'}
          onClick={() => {
            setMuted(!muted);
            setMutedState(!muted);
          }}
        >
          {muted ? Icons.mute : Icons.sound}
        </button>
        <button className="icon-btn" aria-label="Ayarlar" onClick={() => setSettings(true)}>
          {Icons.gear}
        </button>
      </header>

      <main className="main">
        <div className="rotate-hint" role="note">
          ⟳ Otobüs Firması yatay oynanır. Telefonunu yan çevir.
        </div>
        {tab === 'home' && <Home go={go} watchAd={watchAd} onBoost={boost} onBonus={bonus} />}
        {tab === 'map' && <MapView go={go} />}
        {tab === 'routes' && <Routes go={go} />}
        {tab === 'fleet' && <Fleet watchAd={watchAd} />}
        {tab === 'market' && <Market />}
        {tab === 'sectors' && <Sectors />}
        {tab === 'shop' && <Shop onAd={boost} />}
      </main>

      <nav className="nav" aria-label="Bölümler">
        {TABS.map((t) => (
          <button key={t.id} aria-current={tab === t.id ? 'page' : undefined} onClick={() => go(t.id)}>
            {t.icon}
            {t.label}
            {t.id === 'home' && s.offers.length > 0 && <span className="badge-dot" />}
            {t.id === 'fleet' && s.buses.some((b) => b.delivered && !b.routeId && !b.charterId) && s.routes.length > 0 && <span className="badge-dot" />}
          </button>
        ))}
      </nav>

      {g.toast && <div className={`toast ${g.toast.tone}`}>{g.toast.text}</div>}
      {g.offline && <OfflineModal />}
      {!g.offline && s.event && !ad && <EventModal onAd={watchAd} />}
      {ad && <AdModal label={ad.label} onDone={ad.done} onClose={() => setAd(null)} />}
      {settings && <SettingsModal onClose={() => setSettings(false)} />}
    </div>
  );
}

function EventModal({ onAd }: { onAd: (label: string, done: () => void) => void }) {
  const s = useGame().state!;
  const e = s.event!;
  const v = describeEvent(s, e);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="ev-title">
      <div className="modal">
        <span className="eyebrow">Telsizden haber var</span>
        <h2 id="ev-title" style={{ fontSize: 28 }}>
          {v.title}
        </h2>
        <p style={{ margin: 0, fontSize: 16 }}>{v.text}</p>
        <div className="stack" style={{ gap: 8 }}>
          {v.options.map((o, i) => (
            <button
              key={o.label}
              className={`btn block ${i === 0 ? 'primary' : ''}`}
              disabled={o.disabled}
              onClick={() => {
                if (o.ad) onAd('Muayene sponsoru', () => store.act((st) => resolveEventByAd(st)));
                else store.act((st) => resolveEvent(st, i));
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function OfflineModal() {
  const g = useGame();
  const o = g.offline!;
  const mins = Math.round(o.awaySec / 60);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="off-title">
      <div className="modal">
        <span className="eyebrow">Sen yokken</span>
        <h2 id="off-title" style={{ fontSize: 30 }}>
          {mins >= 60 ? `${Math.floor(mins / 60)} sa ${mins % 60} dk` : `${mins} dk`} yoktun
        </h2>
        <p className="muted" style={{ margin: 0 }}>
          Şoförler çalışmaya devam etti. Kapalıyken en fazla 30 dakika, %50 verimle işlenir.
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
        <button
          className="btn primary block"
          onClick={() => {
            play('cash');
            store.dismissOffline();
          }}
        >
          Kasaya al
        </button>
        <small className="muted">Gece Seferi paketiyle 8 saatin tamamı tam verimle işlenir (yakında).</small>
      </div>
    </div>
  );
}

function AdModal({ label, onDone, onClose }: { label: string; onDone: () => void; onClose: () => void }) {
  const [left, setLeft] = useState(3);
  useEffect(() => {
    if (left <= 0) return;
    const t = window.setTimeout(() => setLeft((x) => x - 1), 1000);
    return () => window.clearTimeout(t);
  }, [left]);
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label="Reklam">
      <div className="modal">
        <span className="eyebrow">Ödüllü reklam · prototip</span>
        <div className="ad-fake">{left > 0 ? `Reklam ${left}…` : 'Reklam bitti'}</div>
        <p className="muted" style={{ margin: 0 }}>
          Ödül: <b>{label}</b>. Gerçek sürümde burada reklam ağı videosu oynar.
        </p>
        <div className="row">
          <button className="btn ghost" onClick={onClose}>
            Vazgeç
          </button>
          <button
            className="btn primary"
            style={{ flex: 1 }}
            disabled={left > 0}
            onClick={() => {
              onDone();
              onClose();
            }}
          >
            Ödülü al
          </button>
        </div>
      </div>
    </div>
  );
}

function SaveImportInline() {
  const [code, setCode] = useState('');
  const [err, setErr] = useState(false);
  return (
    <div className="stack" style={{ gap: 8, marginTop: 8 }}>
      <textarea id="setup-code" className="save-code" value={code} placeholder="OF1: ile başlayan kodu yapıştır" onChange={(e) => setCode(e.target.value)} />
      {err && <small className="bad">Kod geçersiz. Tamamını kopyaladığından emin ol.</small>}
      <button className="btn" disabled={!code.trim()} onClick={() => setErr(!store.importCode(code))}>
        Kaydı yükle
      </button>
    </div>
  );
}

function SaveTransfer() {
  const [code, setCode] = useState('');
  const [mode, setMode] = useState<'' | 'out' | 'in'>('');
  const [msg, setMsg] = useState('');
  if (!mode)
    return (
      <div className="upgrade">
        <span>
          Kaydı taşı
          <small className="muted" style={{ display: 'block' }}>
            Kodu kopyala, başka cihazda yapıştır; firman orada devam etsin.
          </small>
        </span>
        <span className="row" style={{ gap: 6 }}>
          <button className="btn sm" onClick={() => { setCode(store.exportCode()); setMode('out'); setMsg(''); }}>
            Dışa aktar
          </button>
          <button className="btn sm" onClick={() => { setCode(''); setMode('in'); setMsg(''); }}>
            İçe aktar
          </button>
        </span>
      </div>
    );
  return (
    <div className="stack" style={{ gap: 8 }}>
      <textarea
        id="save-code"
        className="save-code"
        value={code}
        readOnly={mode === 'out'}
        placeholder="OF1: ile başlayan kodu buraya yapıştır"
        onChange={(e) => setCode(e.target.value)}
        onFocus={(e) => mode === 'out' && e.currentTarget.select()}
      />
      {msg && <small className={msg.startsWith('✓') ? 'good' : 'bad'}>{msg}</small>}
      <div className="row" style={{ gap: 6 }}>
        <button className="btn sm ghost" onClick={() => setMode('')}>
          Geri
        </button>
        {mode === 'out' ? (
          <button
            className="btn sm primary"
            onClick={() => {
              navigator.clipboard
                ?.writeText(code)
                .then(() => setMsg('✓ Kopyalandı'))
                .catch(() => setMsg('Kopyalanamadı: kutuya dokunup metni elle kopyala.'));
            }}
          >
            Kodu kopyala
          </button>
        ) : (
          <button
            className="btn sm primary"
            disabled={!code.trim()}
            onClick={() => setMsg(store.importCode(code) ? '✓ Kayıt yüklendi' : 'Kod geçersiz. Tamamını kopyaladığından emin ol.')}
          >
            Kaydı yükle
          </button>
        )}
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
          Oyun bu cihazda kaydedilir. Sürüm 0.9.
        </p>
        <div className="upgrade">
          <span>
            Ses testi
            <small className="muted" style={{ display: 'block' }}>
              Ses gelmiyorsa telefonun sessiz modunu kapat ve medya sesini aç. Ses motoru: {audioState()}
            </small>
          </span>
          <button
            className="btn sm primary"
            onClick={() => {
              unlockAudio();
              setMuted(false);
              window.setTimeout(() => play('horn'), 60);
              window.setTimeout(() => play('cash'), 700);
            }}
          >
            Sesi test et
          </button>
        </div>
        <SaveTransfer />
        <a className="muted" style={{ fontSize: 13 }} href="https://sametmeral.github.io/otobus-firmasi/gizlilik.html" target="_blank" rel="noreferrer">
          Gizlilik politikası
        </a>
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
