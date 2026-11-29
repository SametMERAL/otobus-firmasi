import { useState } from 'react';
import { CITIES, CITY, DISTRICT, DISTRICTS, IST_OUTLINE, MODEL, OUTLINE, TIERS } from '../game/data';
import {
  fairPrice,
  licenseCost,
  node,
  nodeName,
  officeCost,
  openOffice,
  openRoute,
  popularity,
  roadDistance,
  routeId,
  tripHours,
} from '../game/engine';
import { hoursLabel, tl, tlShort } from '../game/format';
import { store, useGame } from '../game/store';
import { Stars } from './common';

// Türkiye: düz enlem-boylam izdüşümü
const K = 66;
function projTR(lon: number, lat: number): [number, number] {
  return [(lon - 25.6) * K * 0.777, (42.3 - lat) * K];
}
// İstanbul: merkezi büyüten "balıkgözü" izdüşüm, böylece sık ilçeler ayrışır
function projIST(lon: number, lat: number): [number, number] {
  const f = (v: number) => Math.sign(v) * Math.pow(Math.abs(v), 0.6);
  const x = f((lon - 29.0) * 0.755);
  const y = f(lat - 41.02);
  return [480 + x * 560, 290 - y * 470];
}
/** Kenarları sıklaştırıp izdüşür: balıkgözünde kıyılar düz çizgi yerine eğri görünür. */
function densify(poly: [number, number][], n: number): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < poly.length; i++) {
    const [a, b] = [poly[i], poly[(i + 1) % poly.length]];
    for (let k = 0; k < n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}
const pathOf = (polys: [number, number][][], p: (lon: number, lat: number) => [number, number], n = 1) =>
  polys.map((poly) => 'M' + densify(poly, n).map(([lon, lat]) => p(lon, lat).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z');
/** Kalabalık ilçelerde etiketi noktanın altına yaz. */
const LABEL_BELOW = new Set(['d-bağcılar', 'd-bakırköy', 'd-küçükçekmece', 'd-fatih', 'd-kadıköy', 'd-maltepe', 'd-beyoğlu', 'd-üsküdar', 'd-esenyurt', 'd-eyüpsultan', 'd-sultanbeyli', 'd-pendik']);
const TR_PATHS = pathOf(OUTLINE, projTR);
const IST_PATHS = pathOf(IST_OUTLINE, projIST, 14);

export function MapView({ go }: { go: (t: string) => void }) {
  const g = useGame();
  const s = g.state!;
  const [view, setView] = useState<'ist' | 'tr'>('ist');
  const [sel, setSel] = useState<string>(s.startDistrict);
  const [selCity, setSelCity] = useState<string>('ist');
  const isIst = view === 'ist';
  const proj = isIst ? projIST : projTR;
  const routes = s.routes.filter((r) => (r.kind === 'ic') === isIst);
  const nodes = isIst ? DISTRICTS.map((d) => d.id) : CITIES.map((c) => c.id);
  const current = isIst ? sel : selCity;
  const pos = (id: string) => proj(node(id).lon, node(id).lat);

  return (
    <div className="map-wrap">
      <section className="panel" style={{ padding: 8 }}>
        <div className="spread" style={{ padding: '2px 6px 6px' }}>
          <div className="seg" role="group" aria-label="Harita">
            <button aria-pressed={isIst} onClick={() => setView('ist')}>
              İstanbul ilçeleri
            </button>
            <button aria-pressed={!isIst} onClick={() => setView('tr')}>
              Türkiye {s.offices.includes('ist') ? '' : '🔒'}
            </button>
          </div>
          {isIst && (
            <div className="row legend">
              {TIERS.map((t) => (
                <span key={t.name}>
                  <i style={{ background: t.color }} />
                  {t.name}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="map-scroll">
          <svg className="map" viewBox={isIst ? '0 0 1000 560' : '0 0 1000 440'} role="img" aria-label={isIst ? 'İstanbul ilçe haritası' : 'Türkiye hat haritası'}>
            {(isIst ? IST_PATHS : TR_PATHS).map((d, i) => (
              <path key={i} d={d} className="land" />
            ))}
            {isIst && (
              <>
                <text x="150" y="70" className="sea">
                  KARADENİZ
                </text>
                <text x="250" y="540" className="sea">
                  MARMARA DENİZİ
                </text>
              </>
            )}
            {routes.map((r) => {
              const [x1, y1] = pos(r.a);
              const [x2, y2] = pos(r.b);
              return <line key={r.id} className="route" style={{ stroke: s.color }} x1={x1} y1={y1} x2={x2} y2={y2} />;
            })}
            {s.buses
              .filter((b) => b.routeId && !b.charterId && b.delivered)
              .map((b) => {
                const r = routes.find((x) => x.id === b.routeId);
                if (!r) return null;
                const f = Math.min(1, b.progress / tripHours(r, MODEL[b.model].speed));
                const t = b.dir === 0 ? f : 1 - f;
                const [x1, y1] = pos(r.a);
                const [x2, y2] = pos(r.b);
                return <circle key={b.id} className="busdot" r={isIst ? 7 : 6} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} />;
              })}
            {nodes.map((id) => {
              const n = node(id);
              const [x, y] = pos(id);
              const office = s.offices.includes(id);
              const r = isIst ? 7 + Math.sqrt(n.popM) * 9 : 4 + Math.sqrt(n.popM) * 2;
              const label = isIst || office || id === current || n.popM >= 1.8;
              const fill = isIst ? TIERS[n.tier].color : undefined;
              return (
                <g
                  key={id}
                  className={`city ${office ? 'office' : ''} ${id === current ? 'sel' : ''}`}
                  onClick={() => (isIst ? setSel(id) : setSelCity(id))}
                  role="button"
                  aria-label={n.name}
                >
                  <circle cx={x} cy={y} r={Math.max(r, 16)} fill="transparent" />
                  <circle className="ring" cx={x} cy={y} r={r + 5} />
                  <circle className="dot" cx={x} cy={y} r={r} style={fill ? { fill, opacity: office ? 1 : 0.55 } : undefined} />
                  {office && <circle cx={x} cy={y} r={r * 0.45} fill={s.color} stroke="#fff" strokeWidth="2" />}
                  {label && (
                    <text x={x} y={isIst && LABEL_BELOW.has(id) ? y + r + 16 : y - r - 6} textAnchor="middle">
                      {isIst ? n.name : nodeName(id)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </section>
      {isIst ? <DistrictPanel id={sel} setSel={setSel} go={go} toTR={() => setView('tr')} /> : <CityPanel id={selCity} setSel={setSelCity} go={go} />}
    </div>
  );
}

function RouteOptions({ from, targets }: { from: string; targets: string[] }) {
  const s = useGame().state!;
  if (!targets.length) return null;
  return (
    <div className="city-list">
      {targets
        .map((t) => ({ id: t, dist: roadDistance(from, t) }))
        .sort((a, b) => popularity(from, b.id) - popularity(from, a.id))
        .map((t) => {
          const kind = node(from).kind === 'ilce' ? 'ic' : 'yol';
          const cost = licenseCost(kind, t.dist);
          const fare = fairPrice({ a: from, b: t.id, kind, dist: t.dist });
          return (
            <button key={t.id} className="city-opt" disabled={s.money < cost} onClick={() => store.act((st) => openRoute(st, from, t.id), 'Hat ruhsatı alındı')}>
              <span style={{ fontWeight: 700 }}>
                {nodeName(from)} ⇄ {nodeName(t.id)}
              </span>
              <span className="num" style={{ fontWeight: 700 }}>
                {tlShort(cost)}
              </span>
              <small>
                {t.dist} km · {hoursLabel(tripHours({ kind, dist: t.dist }, kind === 'ic' ? 25 : 85))} · bilet {tl(fare)}
              </small>
              <small>
                Talep <Stars value={Math.max(1, popularity(from, t.id) * 5)} />
              </small>
            </button>
          );
        })}
    </div>
  );
}

function DistrictPanel({ id, setSel, go, toTR }: { id: string; setSel: (x: string) => void; go: (t: string) => void; toTR: () => void }) {
  const s = useGame().state!;
  const d = DISTRICT[id];
  const tier = TIERS[d.tier];
  const office = s.offices.includes(id);
  const targets = s.offices.filter((o) => DISTRICT[o] && o !== id && !s.routes.some((r) => r.id === routeId(o, id)));
  const myRoutes = s.routes.filter((r) => r.a === id || r.b === id);
  return (
    <section className="panel stack">
      <select id="district-pick" className="city-pick" aria-label="İlçe seç" value={id} onChange={(e) => setSel(e.target.value)}>
        {[...DISTRICTS]
          .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
          .map((x) => (
            <option key={x.id} value={x.id}>
              {x.name} · {TIERS[x.tier].name}
              {s.offices.includes(x.id) ? ' · terminal' : ''}
            </option>
          ))}
      </select>
      <div className="spread">
        <div>
          <span className="eyebrow">
            {d.side} yakası · {d.pop.toLocaleString('tr-TR')} bin nüfus
          </span>
          <h2 style={{ fontSize: 28 }}>{d.name}</h2>
        </div>
        <span className="tag" style={{ color: tier.color, background: `color-mix(in srgb, ${tier.color} 16%, transparent)` }}>
          {tier.name} · bilet ×{tier.fare.toLocaleString('tr-TR')}
        </span>
      </div>
      {!office ? (
        <button className="btn primary block" disabled={s.money < officeCost(id)} onClick={() => store.act((st) => openOffice(st, id), `${d.name} terminali açıldı`)}>
          Terminal aç · {tlShort(officeCost(id))}
        </button>
      ) : (
        <>
          <div className="eyebrow">Yeni ilçe hattı</div>
          {targets.length === 0 && <small className="muted">Hat açmak için başka bir ilçede de terminal aç. Haritadan bir ilçeye dokun.</small>}
          <RouteOptions from={id} targets={targets} />
        </>
      )}
      {myRoutes.length > 0 && (
        <button className="btn ghost" onClick={() => go('routes')}>
          {myRoutes.length} hattı yönet →
        </button>
      )}
      <div className="otogar">
        {s.offices.includes('ist') ? (
          <>
            <span>
              <b>İstanbul Otogarı açık</b>
              <small className="muted" style={{ display: 'block' }}>
                Şehirlerarası seferler Türkiye haritasında.
              </small>
            </span>
            <button className="btn sm" onClick={toTR}>
              Türkiye →
            </button>
          </>
        ) : (
          <>
            <span>
              <b>Şehirlerarası seferler</b>
              <small className="muted" style={{ display: 'block' }}>
                İstanbul Otogarı'nda yazıhane aç, Türkiye'ye açıl.
              </small>
            </span>
            <button className="btn sm primary" disabled={s.money < officeCost('ist')} onClick={() => store.act((st) => openOffice(st, 'ist'), 'Otogar yazıhanesi açıldı')}>
              {tlShort(officeCost('ist'))}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

function CityPanel({ id, setSel, go }: { id: string; setSel: (x: string) => void; go: (t: string) => void }) {
  const s = useGame().state!;
  const c = CITY[id];
  const otogar = s.offices.includes('ist');
  const office = s.offices.includes(id);
  const targets = s.offices.filter((o) => CITY[o] && o !== id && !s.routes.some((r) => r.id === routeId(o, id)));
  return (
    <section className="panel stack">
      <select id="city-pick" className="city-pick" aria-label="Şehir seç" value={id} onChange={(e) => setSel(e.target.value)}>
        {[...CITIES]
          .sort((a, b) => a.name.localeCompare(b.name, 'tr'))
          .map((x) => (
            <option key={x.id} value={x.id}>
              {x.name}
              {s.offices.includes(x.id) ? ' · açık' : ''}
            </option>
          ))}
      </select>
      <div className="spread">
        <div>
          <span className="eyebrow">
            {String(c.plate).padStart(2, '0')} · {c.pop.toLocaleString('tr-TR')} milyon nüfus
          </span>
          <h2 style={{ fontSize: 28 }}>{id === 'ist' ? 'İstanbul Otogarı' : c.name}</h2>
        </div>
        {office ? <span className="tag good">Açık</span> : <span className="tag">Kilitli</span>}
      </div>
      {!otogar && id !== 'ist' && <small className="muted">Önce İstanbul Otogarı'nı aç. Şehirlerarası seferler oradan kalkar.</small>}
      {!office && (
        <div className="stack" style={{ gap: 8 }}>
          <button
            className="btn primary block"
            disabled={s.money < officeCost(id) || (!otogar && id !== 'ist')}
            onClick={() => store.act((st) => openOffice(st, id), `${c.name} açıldı`)}
          >
            {id === 'ist' ? 'Otogarda yazıhane aç' : 'Şehri aç'} · {tlShort(officeCost(id))}
          </button>
          {id !== 'ist' && (
            <button className="btn block" disabled title="Mağaza sürümünde">
              ₺9,99 ile hemen aç · mağaza sürümünde
            </button>
          )}
        </div>
      )}
      {office && (
        <>
          <div className="eyebrow">Yeni şehirlerarası hat</div>
          {targets.length === 0 && <small className="muted">Başka bir şehri de aç, aralarına hat kur.</small>}
          <RouteOptions from={id} targets={targets} />
        </>
      )}
      {s.routes.some((r) => r.kind === 'yol' && (r.a === id || r.b === id)) && (
        <button className="btn ghost" onClick={() => go('routes')}>
          Hatları yönet →
        </button>
      )}
    </section>
  );
}
