import { BUS_MODELS, CITY, MODEL } from '../game/data';
import { assignBus, busValue, buyBus, sellBus } from '../game/engine';
import { tlShort } from '../game/format';
import { useGame } from '../game/store';
import { BusArt, Plate, Stars } from './common';

export function Fleet() {
  const g = useGame();
  const s = g.state!;
  return (
    <div className="stack">
      <section className="panel">
        <div className="panel-head">
          <h2>Filon</h2>
          <span className="muted">{s.buses.length} otobüs</span>
        </div>
        {s.buses.map((b) => {
          const m = MODEL[b.model];
          return (
            <div className="fleet-row" key={b.id}>
              <Plate text={b.plate} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontWeight: 600 }}>{m.name}</div>
                <small className="muted">
                  {b.trips} sefer · {b.ageDays} gün · değeri {tlShort(busValue(b))}
                </small>
                <div style={{ marginTop: 4 }}>
                  <select
                    id={`assign-${b.id}`}
                    aria-label={`${b.plate} hattı`}
                    value={b.routeId ?? ''}
                    onChange={(e) => g.act((st) => assignBus(st, b.id, e.target.value || null))}
                  >
                    <option value="">Garajda</option>
                    {s.routes.map((r) => (
                      <option key={r.id} value={r.id}>
                        {CITY[r.a].name} ⇄ {CITY[r.b].name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button className="btn sm danger" onClick={() => g.act((st) => sellBus(st, b.id))}>
                Sat
              </button>
            </div>
          );
        })}
      </section>

      <div className="panel-head" style={{ marginBottom: 0 }}>
        <h2 style={{ fontSize: 24 }}>Otobüs pazarı</h2>
        <span className="muted">Kasa {tlShort(s.money)}</span>
      </div>
      <div className="grid">
        {BUS_MODELS.map((m) => (
          <article className="panel model-card" key={m.id}>
            <BusArt model={m.id} />
            <div className="spread">
              <h3 style={{ fontSize: 22 }}>{m.name}</h3>
              <span className="tag">{m.layout}</span>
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
                <span className="eyebrow">Yakıt</span>
                <b>{Math.round(m.fuelPerKm * 100)} L</b>
                <small className="muted">100 km'de</small>
              </div>
            </div>
            <button
              className="btn primary block"
              disabled={s.money < m.price}
              onClick={() => g.act((st) => buyBus(st, m.id), `${m.name} garaja geldi`)}
            >
              Satın al · {tlShort(m.price)}
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
