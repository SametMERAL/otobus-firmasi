import { buyKargo, firmValue, KARGO_COST, KARGO_UNLOCK, TESIS_COST } from '../game/engine';
import { tlShort } from '../game/format';
import { useGame } from '../game/store';

const LOCKED = [
  {
    title: 'Servis taşımacılığı',
    need: 150_000_000,
    text: 'Okul ve fabrika servis ihalelerine gir. Sabah-akşam garantili gelir.',
  },
  {
    title: 'Turizm & otel',
    need: 400_000_000,
    text: 'Kapadokya, Pamukkale, Karadeniz yaylaları. Tur otobüsü ve kendi otelin.',
  },
  {
    title: 'Parti kur, belediyeye aday ol',
    need: 1_000_000_000,
    text: 'Hayali partini kur, mitinge otobüslerinle git. Belediyeyi kazan, terminal ihaleleri senin olsun.',
  },
  {
    title: 'Havayolu',
    need: 5_000_000_000,
    text: 'Otobüsle başlayan hikâye gökyüzünde devam eder.',
  },
];

export function Sectors() {
  const g = useGame();
  const s = g.state!;
  const value = firmValue(s);
  const tesisler = s.routes.filter((r) => r.tesis);
  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Yan sektörler</h2>
        <span className="muted">Firma değeri {tlShort(value)}</span>
      </div>
      <div className="grid">
        <article className="panel stack">
          <div className="spread">
            <h3 style={{ fontSize: 22 }}>Mola tesisleri</h3>
            <span className="tag good">Açık</span>
          </div>
          <p className="muted" style={{ margin: 0 }}>
            Hattın üstüne tesis kur. Kendi yolcuların çay, köfte ve hediyelik alır; rakip otobüsler de sende mola verir.
          </p>
          <div className="stats">
            <div className="stat">
              <span className="eyebrow">Tesis</span>
              <b>{tesisler.length}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Kurulum</span>
              <b>{tlShort(TESIS_COST)}</b>
            </div>
          </div>
          <small className="muted">Hatlar sekmesinden kurulur.</small>
        </article>

        <article className="panel stack">
          <div className="spread">
            <h3 style={{ fontSize: 22 }}>Bagajda kargo</h3>
            {s.kargo ? (
              <span className="tag good">Çalışıyor</span>
            ) : value >= KARGO_UNLOCK ? (
              <span className="tag accent">Açılabilir</span>
            ) : (
              <span className="tag">Kilitli</span>
            )}
          </div>
          <p className="muted" style={{ margin: 0 }}>
            Boş bagaj para demek. Her sefer koli ve paket taşır, mesafeye göre ek gelir getirir.
          </p>
          {!s.kargo && (
            <>
              <div className="bar">
                <i style={{ width: `${Math.min(100, (value / KARGO_UNLOCK) * 100)}%` }} />
              </div>
              <button
                className="btn primary block"
                disabled={value < KARGO_UNLOCK || s.money < KARGO_COST}
                onClick={() => g.act((st) => buyKargo(st), 'Kargo hizmeti başladı')}
              >
                {value < KARGO_UNLOCK ? `Firma değeri ${tlShort(KARGO_UNLOCK)} olunca` : `Kargoyu başlat · ${tlShort(KARGO_COST)}`}
              </button>
            </>
          )}
        </article>

        {LOCKED.map((x) => (
          <article className="panel stack locked" key={x.title}>
            <div className="spread">
              <h3 style={{ fontSize: 22 }}>{x.title}</h3>
              <span className="tag">Yakında</span>
            </div>
            <p className="muted" style={{ margin: 0 }}>
              {x.text}
            </p>
            <div className="bar">
              <i style={{ width: `${Math.min(100, (value / x.need) * 100)}%` }} />
            </div>
            <small className="muted">Firma değeri {tlShort(x.need)} olunca açılır.</small>
          </article>
        ))}
      </div>
    </div>
  );
}
