import { useState } from 'react';
import { BUS_MODELS, COUNTRY, MODEL } from '../game/data';
import {
  assignBus,
  baseRate,
  busPrice,
  canPay,
  curOf,
  busValue,
  buyBus,
  driverShortage,
  fireDriver,
  hireDriver,
  nodeName,
  now,
  runningIds,
  rushBus,
  rushCost,
  sellBus,
} from '../game/engine';
import { tlShort } from '../game/format';
import { store, useGame } from '../game/store';
import { BusArt, Jeton, Plate, Stars } from './common';

export function Fleet({ watchAd }: { watchAd: (label: string, done: () => void) => void }) {
  const s = useGame().state!;
  const [cat, setCat] = useState<'sehir' | 'yol'>('sehir');
  const [discount, setDiscount] = useState<Record<string, boolean>>({});
  const [where, setWhere] = useState('tr');
  const running = runningIds(s);
  const shortage = driverShortage(s);
  const t = now(s);
  const otogar = s.offices.includes('ist');

  return (
    <div className="stack">
      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Filon</h2>
            <span className="muted">{s.buses.length} otobüs</span>
          </div>
          {s.buses.map((b) => {
            const m = MODEL[b.model];
            const routes = s.routes.filter((r) => (r.kind === 'ic') === (m.cat === 'sehir') && r.country === b.country);
            let status: { text: string; tone: string };
            if (!b.delivered) status = { text: `Fabrikada · ${Math.max(1, Math.ceil((b.readyAt - t) / 24))} gün`, tone: 'accent' };
            else if (b.charterId) status = { text: 'Kirada', tone: 'good' };
            else if (b.routeId && !running.has(b.id)) status = { text: 'Şoför yok', tone: 'bad' };
            else if (b.routeId) status = { text: 'Seferde', tone: 'good' };
            else status = { text: 'Garajda', tone: '' };
            return (
              <div className="fleet-row" key={b.id}>
                <Plate text={b.plate} />
                <div style={{ minWidth: 0 }}>
                  <div className="row" style={{ gap: 6 }}>
                    <b>{m.name}</b>
                    <span className={`tag ${status.tone}`}>{status.text}</span>
                    {b.country !== 'tr' && <span className="tag">{COUNTRY[b.country].name}</span>}
                  </div>
                  <small className="muted">
                    {b.trips} sefer · değeri {tlShort(busValue(b))}
                  </small>
                  {!b.delivered ? (
                    <div className="row wrap" style={{ marginTop: 4, gap: 6 }}>
                      <button className="btn sm primary" disabled={s.jeton < rushCost(b)} onClick={() => store.act((st) => rushBus(st, b.id), 'Otobüs teslim edildi')}>
                        Hemen teslim · <Jeton n={rushCost(b)} />
                      </button>
                      <button className="btn sm" onClick={() => watchAd('Teslimatı 1 gün öne al', () => store.act((st) => rushBus(st, b.id, true), 'Teslimat 1 gün öne alındı'))}>
                        Reklam · −1 gün
                      </button>
                    </div>
                  ) : (
                    !b.charterId && (
                      <select
                        id={`assign-${b.id}`}
                        aria-label={`${b.plate} hattı`}
                        value={b.routeId ?? ''}
                        onChange={(e) => store.act((st) => assignBus(st, b.id, e.target.value || null))}
                        style={{ marginTop: 4 }}
                      >
                        <option value="">Garajda</option>
                        {routes.map((r) => (
                          <option key={r.id} value={r.id}>
                            {nodeName(r.a)} ⇄ {nodeName(r.b)}
                          </option>
                        ))}
                      </select>
                    )
                  )}
                </div>
                <button className="btn sm danger" onClick={() => store.act((st) => sellBus(st, b.id))}>
                  Sat
                </button>
              </div>
            );
          })}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Şoförler</h2>
            <span className={shortage ? 'bad' : 'muted'}>
              {s.drivers.length} şoför{shortage ? ` · ${shortage} eksik` : ''}
            </span>
          </div>
          <small className="muted">Her çalışan otobüse bir şoför gerekir. Yıldızlı şoför daha az arıza yapar, itibarı artırır.</small>
          {s.drivers.map((d) => (
            <div className="fleet-row" key={d.id} style={{ gridTemplateColumns: '1fr auto' }}>
              <div>
                <b>{d.name}</b> <Stars value={d.stars} />
                <small className="muted" style={{ display: 'block' }}>
                  Maaş {tlShort(d.salary)}/gün
                </small>
              </div>
              <button className="btn sm danger" onClick={() => store.act((st) => fireDriver(st, d.id))}>
                Çıkar
              </button>
            </div>
          ))}
          <div className="eyebrow" style={{ marginTop: 10 }}>
            İş ilanına başvuranlar
          </div>
          {s.candidates.map((d) => (
            <div className="fleet-row" key={d.id} style={{ gridTemplateColumns: '1fr auto' }}>
              <div>
                <b>{d.name}</b> <Stars value={d.stars} />
                <small className="muted" style={{ display: 'block' }}>
                  İstediği maaş {tlShort(d.salary)}/gün · işe alım {tlShort(d.salary * 3)}
                </small>
              </div>
              <button className="btn sm primary" disabled={s.money < d.salary * 3} onClick={() => store.act((st) => hireDriver(st, d.id), `${d.name} işe başladı`)}>
                İşe al
              </button>
            </div>
          ))}
        </section>
      </div>

      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Otobüs pazarı</h2>
        <div className="seg" role="group" aria-label="Otobüs türü">
          <button aria-pressed={cat === 'sehir'} onClick={() => setCat('sehir')}>
            Şehir içi
          </button>
          <button aria-pressed={cat === 'yol'} onClick={() => setCat('yol')}>
            Şehirlerarası {otogar ? '' : '🔒'}
          </button>
        </div>
      </div>
      {s.countries.length > 0 && (
        <div className="row wrap" style={{ gap: 8 }}>
          <span className="eyebrow">Teslimat yeri</span>
          <div className="seg" role="group" aria-label="Teslimat yeri">
            <button aria-pressed={where === 'tr'} onClick={() => setWhere('tr')}>
              Türkiye · ₺
            </button>
            {s.countries.map((c) => (
              <button
                key={c}
                aria-pressed={where === c}
                onClick={() => {
                  setWhere(c);
                  setCat('yol');
                }}
              >
                {COUNTRY[c].name} · {COUNTRY[c].cur}
              </button>
            ))}
          </div>
          {where !== 'tr' && <small className="muted">Kasa: {tlShort(s.wallets[where] ?? 0, curOf(where))}</small>}
        </div>
      )}
      {cat === 'yol' && !otogar && <small className="muted">Şehirlerarası otobüsler İstanbul Otogarı açılınca işe yarar. Yine de şimdiden alabilirsin.</small>}
      <div className="grid">
        {BUS_MODELS.filter((m) => m.cat === cat && (where === 'tr' || m.cat === 'yol')).map((m) => {
          const disc = !!discount[m.id];
          const price = busPrice(m.id, disc);
          const cur = curOf(where);
          const shown = tlShort(price / baseRate(where), cur);
          return (
            <article className="panel model-card" key={m.id}>
              <BusArt model={m.id} color={s.color} />
              <div className="spread">
                <h3 style={{ fontSize: 22 }}>{m.name}</h3>
                <span className="tag">teslim {m.delivery} gün</span>
              </div>
              <small className="muted">{m.blurb}</small>
              <div className="stats">
                <div className="stat">
                  <span className="eyebrow">Koltuk</span>
                  <b>{m.seats}</b>
                </div>
                <div className="stat">
                  <span className="eyebrow">Konfor</span>
                  <Stars value={m.comfort} />
                </div>
                <div className="stat">
                  <span className="eyebrow">{m.energyPerKm ? 'Enerji' : 'Yakıt'}</span>
                  <b>{m.energyPerKm ? `${m.energyPerKm} ₺/km` : `${Math.round(m.fuelPerKm * 100)} L`}</b>
                </div>
              </div>
              {!disc && (
                <button className="btn sm ghost" onClick={() => watchAd('%10 indirim kuponu', () => setDiscount((d) => ({ ...d, [m.id]: true })))}>
                  Reklam izle · %10 indirim
                </button>
              )}
              <button
                className="btn primary block"
                disabled={!canPay(s, where, price)}
                onClick={() => {
                  store.act((st) => buyBus(st, m.id, disc, where), `${m.name} sipariş edildi`);
                  setDiscount((d) => ({ ...d, [m.id]: false }));
                }}
              >
                Satın al · {shown}
                {disc ? ' (indirimli)' : ''}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
