import { useState } from 'react';
import { CITIES, CITY, MODEL, OUTLINE } from '../game/data';
import {
  licenseCost,
  officeCost,
  openOffice,
  openRoute,
  popularity,
  roadDistance,
  routeId,
  tripHours,
} from '../game/engine';
import { hoursLabel, tlShort } from '../game/format';
import { useGame } from '../game/store';
import { Stars } from './common';

const K = 66;
const COS = 0.777;
function proj(lon: number, lat: number): [number, number] {
  return [(lon - 25.6) * K * COS, (42.3 - lat) * K];
}
const OUTLINE_PATHS = OUTLINE.map(
  (poly) =>
    'M' +
    poly
      .map(([lon, lat]) => proj(lon, lat).map((v) => v.toFixed(1)).join(','))
      .join('L') +
    'Z',
);

export function MapView({ go }: { go: (t: string) => void }) {
  const g = useGame();
  const s = g.state!;
  const [sel, setSel] = useState<string>(s.startCity);
  const city = CITY[sel];
  const isOffice = s.offices.includes(sel);
  const myRoutes = s.routes.filter((r) => r.a === sel || r.b === sel);
  const targets = s.offices
    .filter((o) => o !== sel && !s.routes.some((r) => r.id === routeId(o, sel)))
    .map((o) => ({ id: o, dist: roadDistance(sel, o) }))
    .sort((a, b) => popularity(sel, b.id) - popularity(sel, a.id));

  return (
    <div className="map-wrap">
      <section className="panel" style={{ padding: 8 }}>
        <div className="map-scroll">
        <svg className="map" viewBox="0 0 1000 440" role="img" aria-label="Türkiye hat haritası">
          {OUTLINE_PATHS.map((d, i) => (
            <path key={i} d={d} className="land" />
          ))}
          {s.routes.map((r) => {
            const [x1, y1] = proj(CITY[r.a].lon, CITY[r.a].lat);
            const [x2, y2] = proj(CITY[r.b].lon, CITY[r.b].lat);
            return <line key={r.id} className="route" x1={x1} y1={y1} x2={x2} y2={y2} />;
          })}
          {s.buses
            .filter((b) => b.routeId)
            .map((b) => {
              const r = s.routes.find((x) => x.id === b.routeId);
              if (!r) return null;
              const dur = tripHours(r.dist, MODEL[b.model].speed);
              const f = Math.min(1, b.progress / dur);
              const t = b.dir === 0 ? f : 1 - f;
              const [x1, y1] = proj(CITY[r.a].lon, CITY[r.a].lat);
              const [x2, y2] = proj(CITY[r.b].lon, CITY[r.b].lat);
              return <circle key={b.id} className="busdot" r={6} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} />;
            })}
          {CITIES.map((c) => {
            const [x, y] = proj(c.lon, c.lat);
            const office = s.offices.includes(c.id);
            const r = 4 + Math.sqrt(c.pop) * 2;
            const showLabel = office || c.id === sel || c.pop >= 1.8;
            return (
              <g
                key={c.id}
                className={`city ${office ? 'office' : ''} ${c.id === sel ? 'sel' : ''} ${c.pop < 1.8 ? 'minor' : ''}`}
                onClick={() => setSel(c.id)}
                role="button"
                aria-label={c.name}
              >
                <circle cx={x} cy={y} r={20} fill="transparent" />
                <circle className="ring" cx={x} cy={y} r={r + 5} />
                <circle className="dot" cx={x} cy={y} r={r} />
                {showLabel && (
                  <text x={x} y={y - r - 6} textAnchor="middle">
                    {c.name}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        </div>
        <div className="row wrap muted" style={{ fontSize: 12, padding: '4px 8px', gap: 14 }}>
          <span>
            <span style={{ color: 'var(--accent)' }}>●</span> Yazıhanen var
          </span>
          <span>
            <span style={{ color: 'var(--board)' }}>●</span> Yoldaki otobüs
          </span>
          <span>Şehre dokun, detayları gör.</span>
        </div>
      </section>

      <section className="panel stack">
        <select
          id="city-pick"
          className="city-pick"
          aria-label="Şehir seç"
          value={sel}
          onChange={(e) => setSel(e.target.value)}
        >
          {[...CITIES]
            .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {s.offices.includes(c.id) ? ' · yazıhane' : ''}
              </option>
            ))}
        </select>
        <div className="spread">
          <div>
            <span className="eyebrow">
              {String(city.plate).padStart(2, '0')} · {city.pop.toLocaleString('tr-TR')} milyon nüfus
            </span>
            <h2 style={{ fontSize: 28 }}>{city.name}</h2>
          </div>
          {isOffice ? <span className="tag good">Yazıhane açık</span> : <span className="tag">Yazıhane yok</span>}
        </div>

        {!isOffice && (
          <div className="stack">
            <p className="muted" style={{ margin: 0 }}>
              Otogarda bir yazıhane aç; bu şehirden bilet satıp sefer kaldırabilirsin.
            </p>
            <button
              className="btn primary block"
              disabled={s.money < officeCost(sel)}
              onClick={() => g.act((st) => openOffice(st, sel), `${city.name} yazıhanesi açıldı`)}
            >
              Yazıhane aç · {tlShort(officeCost(sel))}
            </button>
          </div>
        )}

        {isOffice && (
          <div className="stack">
            <div className="eyebrow">Yeni hat aç</div>
            {targets.length === 0 && (
              <p className="muted" style={{ margin: 0 }}>
                Hat açmak için iki uçta da yazıhane gerekir. Haritadan başka bir şehre dokunup orada yazıhane aç.
              </p>
            )}
            <div className="city-list">
              {targets.map((t) => {
                const cost = licenseCost(t.dist);
                return (
                  <button
                    key={t.id}
                    className="city-opt"
                    disabled={s.money < cost}
                    onClick={() => g.act((st) => openRoute(st, sel, t.id), 'Hat ruhsatı alındı')}
                  >
                    <span style={{ fontWeight: 700 }}>
                      {city.name} ⇄ {CITY[t.id].name}
                    </span>
                    <span className="num" style={{ fontWeight: 700 }}>
                      {tlShort(cost)}
                    </span>
                    <small>
                      {t.dist} km · {hoursLabel(tripHours(t.dist, 85))}
                    </small>
                    <small>
                      Talep <Stars value={Math.max(1, popularity(sel, t.id) * 5)} />
                    </small>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {myRoutes.length > 0 && (
          <div className="stack" style={{ gap: 6 }}>
            <div className="eyebrow">Bu şehirden hatların</div>
            {myRoutes.map((r) => (
              <div key={r.id} className="spread">
                <span>
                  {CITY[r.a].name} ⇄ {CITY[r.b].name}
                </span>
                <span className="muted num">{s.buses.filter((b) => b.routeId === r.id).length} otobüs</span>
              </div>
            ))}
            <button className="btn ghost" onClick={() => go('routes')}>
              Hatları yönet →
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
