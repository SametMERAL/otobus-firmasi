import { COUNTRY, IKRAM } from '../game/data';
import {
  assignIdleTo,
  baseRate,
  curOf,
  buildTesis,
  busesOn,
  nodeName,
  routeMarket,
  runningIds,
  setIkram,
  setPrice,
  TESIS_COST,
  unassignFrom,
} from '../game/engine';
import { pct, signed, tl, tlShort } from '../game/format';
import { store, useGame } from '../game/store';

export function Routes({ go }: { go: (t: string) => void }) {
  const s = useGame().state!;
  const idle = s.buses.filter((b) => !b.routeId && !b.charterId).length;
  const running = runningIds(s);

  if (s.routes.length === 0) {
    return (
      <section className="panel stack" style={{ maxWidth: 560 }}>
        <h2>Henüz hattın yok</h2>
        <p className="muted" style={{ margin: 0 }}>
          Haritada başka bir ilçeye dokun, terminal aç. Sonra iki terminalin arasına hat ruhsatı al ve midibüsünü çıkar.
        </p>
        <button className="btn primary" onClick={() => go('map')}>
          Haritaya git
        </button>
      </section>
    );
  }
  const groups = [
    { key: 'ic', title: 'İlçe hatları', match: (r: (typeof s.routes)[number]) => r.kind === 'ic' },
    { key: 'yol', title: 'Şehirlerarası', match: (r: (typeof s.routes)[number]) => r.kind === 'yol' && r.country === 'tr' },
    ...s.countries.map((c) => ({ key: c, title: `${COUNTRY[c].name} · gelir ${COUNTRY[c].cur} kasasına`, match: (r: (typeof s.routes)[number]) => r.country === c })),
  ];

  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Hatlar</h2>
        <span className={`tag ${idle ? 'accent' : ''}`}>{idle} otobüs garajda</span>
      </div>
      {groups.map((gr) => {
        const list = s.routes.filter(gr.match);
        if (!list.length) return null;
        return (
          <div className="stack" key={gr.key}>
            <span className="eyebrow">{gr.title}</span>
            <div className="grid">
              {list.map((r) => {
                const mk = routeMarket(s, r, running);
                const n = busesOn(s, r.id).length;
                const working = busesOn(s, r.id).filter((b) => running.has(b.id)).length;
                const y = r.yesterday;
                const net = y.revenue - y.cost;
                const cur = curOf(r.country);
                const rt = baseRate(r.country);
                const money = (v: number) => (r.country === 'tr' ? tl(v) : tlShort(v / rt, cur));
                return (
                  <article className="panel stack route-card" key={r.id}>
                    <div className="spread">
                      <div style={{ minWidth: 0 }}>
                        <span className="eyebrow">
                          {r.intl ? 'Gurbetçi hattı · ' : ''}
                          {r.dist} km · {r.rivals.map((x) => x.name).join(', ') || 'rakipsiz'}
                        </span>
                        <h3>
                          {nodeName(r.a)} ⇄ {nodeName(r.b)}
                        </h3>
                      </div>
                      {r.tesis && <span className="tag good">Mola tesisi</span>}
                    </div>
                    <div className="stats">
                      <div className="stat">
                        <span className="eyebrow">Doluluk</span>
                        <b>{working ? pct(mk.occupancy) : '—'}</b>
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
                        <b className={net >= 0 ? 'good' : 'bad'}>{y.trips ? signed(net / rt, cur) : '—'}</b>
                      </div>
                    </div>
                    <div className="spread">
                      <div>
                        <div className="eyebrow">Bilet</div>
                        <small className="muted">Piyasa {money(mk.fair)}</small>
                      </div>
                      <div className="price-ctl">
                        <button className="btn sm" aria-label="Bileti ucuzlat" onClick={() => store.act((st) => setPrice(st, r.id, r.priceMul - 0.05))}>
                          −
                        </button>
                        <b>{money(mk.price)}</b>
                        <button className="btn sm" aria-label="Bileti pahalılaştır" onClick={() => store.act((st) => setPrice(st, r.id, r.priceMul + 0.05))}>
                          +
                        </button>
                      </div>
                    </div>
                    {r.kind === 'yol' && (
                      <div className="stack" style={{ gap: 6 }}>
                        <div className="spread">
                          <span className="eyebrow">İkram</span>
                          <small className="muted">{IKRAM[r.ikram].desc}</small>
                        </div>
                        <div className="seg" role="group" aria-label="İkram seviyesi">
                          {IKRAM.map((k, i) => (
                            <button key={k.name} aria-pressed={r.ikram === i} onClick={() => store.act((st) => setIkram(st, r.id, i))}>
                              {k.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="spread">
                      <div>
                        <div className="eyebrow">Otobüs</div>
                        <small className="muted">
                          Talep ≈ {Math.round(mk.demand).toLocaleString('tr-TR')} yolcu/gün · kapasite {Math.round(mk.seatsPerDay).toLocaleString('tr-TR')}
                        </small>
                      </div>
                      <div className="price-ctl">
                        <button className="btn sm" disabled={!n} aria-label="Otobüsü garaja çek" onClick={() => store.act((st) => unassignFrom(st, r.id))}>
                          −
                        </button>
                        <b style={{ minWidth: '2.5em' }}>{n}</b>
                        <button className="btn sm" aria-label="Garajdan otobüs ekle" onClick={() => store.act((st) => assignIdleTo(st, r.id))}>
                          +
                        </button>
                      </div>
                    </div>
                    {n > working && <small className="bad">{n - working} otobüs şoför bekliyor. Filo ekranından şoför al.</small>}
                    {working > 0 && mk.occupancy < 0.45 && <small className="bad">Otobüsler boş gidiyor: bileti düşür ya da otobüs başka hatta.</small>}
                    {working > 0 && mk.occupancy >= 0.97 && <small className="good">Koltuklar dolu, yolcu durakta kalıyor: otobüs ekle ya da bileti artır.</small>}
                    {r.kind === 'yol' && !r.tesis && (
                      <button className="btn ghost" disabled={s.money < TESIS_COST} onClick={() => store.act((st) => buildTesis(st, r.id), 'Mola tesisi açıldı')}>
                        Yol üstüne mola tesisi kur · {tlShort(TESIS_COST)}
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
