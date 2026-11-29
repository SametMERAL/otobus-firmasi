import { CITY, IKRAM } from '../game/data';
import {
  assignIdleTo,
  buildTesis,
  busesOn,
  routeMarket,
  setIkram,
  setPrice,
  TESIS_COST,
} from '../game/engine';
import { pct, signed, tl, tlShort } from '../game/format';
import { useGame } from '../game/store';
import { unassignFrom } from '../game/engine';

export function Routes({ go }: { go: (t: string) => void }) {
  const g = useGame();
  const s = g.state!;
  const idle = s.buses.filter((b) => !b.routeId).length;

  if (s.routes.length === 0) {
    return (
      <section className="panel stack" style={{ maxWidth: 560 }}>
        <h2>Henüz hattın yok</h2>
        <p className="muted" style={{ margin: 0 }}>
          Hat açmak için iki şehirde yazıhane gerekir. Haritada bir şehre dokun, yazıhane aç, sonra iki şehir arasında ruhsat al.
        </p>
        <button className="btn primary" onClick={() => go('map')}>
          Haritaya git
        </button>
      </section>
    );
  }

  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Hatlar</h2>
        <span className={`tag ${idle ? 'accent' : ''}`}>{idle} otobüs garajda</span>
      </div>
      <div className="grid">
        {s.routes.map((r) => {
          const mk = routeMarket(s, r);
          const n = busesOn(s, r.id).length;
          const y = r.yesterday;
          const net = y.revenue - y.cost;
          const step = 0.05;
          return (
            <article className="panel stack route-card" key={r.id}>
              <div className="spread">
                <div style={{ minWidth: 0 }}>
                  <span className="eyebrow">
                    {r.dist} km · {r.rivals.length ? `${r.rivals.length} rakip` : 'rakipsiz'}
                  </span>
                  <h3>
                    {CITY[r.a].name} ⇄ {CITY[r.b].name}
                  </h3>
                </div>
                {r.tesis && <span className="tag good">Mola tesisi</span>}
              </div>

              <div className="stats">
                <div className="stat">
                  <span className="eyebrow">Doluluk</span>
                  <b>{n ? pct(mk.occupancy) : '—'}</b>
                  <div className="bar">
                    <i style={{ width: `${mk.occupancy * 100}%`, background: mk.occupancy > 0.6 ? 'var(--good)' : 'var(--accent)' }} />
                  </div>
                </div>
                <div className="stat">
                  <span className="eyebrow">Pazar payı</span>
                  <b>{pct(mk.share)}</b>
                </div>
                <div className="stat">
                  <span className="eyebrow">Dün net</span>
                  <b className={net >= 0 ? 'good' : 'bad'}>{y.trips ? signed(net) : '—'}</b>
                </div>
              </div>

              <div className="spread">
                <div>
                  <div className="eyebrow">Bilet</div>
                  <small className="muted">Piyasa {tl(mk.fair)}</small>
                </div>
                <div className="price-ctl">
                  <button className="btn sm" aria-label="Bileti ucuzlat" onClick={() => g.act((st) => setPrice(st, r.id, r.priceMul - step))}>
                    −
                  </button>
                  <b>{tl(mk.price)}</b>
                  <button className="btn sm" aria-label="Bileti pahalılaştır" onClick={() => g.act((st) => setPrice(st, r.id, r.priceMul + step))}>
                    +
                  </button>
                </div>
              </div>

              <div className="stack" style={{ gap: 6 }}>
                <div className="spread">
                  <span className="eyebrow">İkram</span>
                  <small className="muted">{IKRAM[r.ikram].desc}</small>
                </div>
                <div className="seg" role="group" aria-label="İkram seviyesi">
                  {IKRAM.map((k, i) => (
                    <button key={k.name} aria-pressed={r.ikram === i} onClick={() => g.act((st) => setIkram(st, r.id, i))}>
                      {k.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="spread">
                <div>
                  <div className="eyebrow">Otobüs</div>
                  <small className="muted">
                    Günlük talep ≈ {Math.round(mk.demand)} yolcu · koltuk {Math.round(mk.seatsPerDay)}
                  </small>
                </div>
                <div className="price-ctl">
                  <button className="btn sm" disabled={!n} aria-label="Otobüsü garaja çek" onClick={() => g.act((st) => unassignFrom(st, r.id))}>
                    −
                  </button>
                  <b style={{ minWidth: '2.5em' }}>{n}</b>
                  <button className="btn sm" aria-label="Garajdan otobüs ekle" onClick={() => g.act((st) => assignIdleTo(st, r.id))}>
                    +
                  </button>
                </div>
              </div>
              {n > 0 && mk.occupancy < 0.45 && (
                <small className="bad">Otobüsler boş gidiyor: bileti düşür ya da bir otobüsü başka hatta kaydır.</small>
              )}
              {n > 0 && mk.occupancy >= 0.97 && (
                <small className="good">Koltuklar dolu, yolcu kapıda kalıyor: otobüs ekle ya da bileti artır.</small>
              )}

              {r.rivals.length > 0 && (
                <div className="rivals">
                  {r.rivals.map((rv) => {
                    const p = Math.round((mk.fair * rv.priceMul * (rv.cutDays ? 0.8 : 1)) / 5) * 5;
                    return (
                      <span key={rv.name} className={`rival ${rv.cutDays ? 'cut' : ''}`}>
                        {rv.name} · {tl(p)}
                        {rv.cutDays ? ' · indirimde' : ''}
                      </span>
                    );
                  })}
                </div>
              )}

              {!r.tesis && (
                <button
                  className="btn ghost"
                  disabled={s.money < TESIS_COST}
                  onClick={() => g.act((st) => buildTesis(st, r.id), 'Mola tesisi açıldı')}
                >
                  Yol üstüne mola tesisi kur · {tlShort(TESIS_COST)}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
