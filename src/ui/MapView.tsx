import { PointerEvent as RPointerEvent, ReactNode, useRef, useState } from 'react';
import { CITIES, CITY, COUNTRIES, COUNTRY, DISTRICT, DISTRICTS, MODEL, TIERS } from '../game/data';
import { IST_SHAPES, PROVINCE_SHAPES } from '../game/geo';
import {
  baseRate,
  canPay,
  curOf,
  fairPrice,
  openCountry,
  walletOf,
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

type Proj = (lon: number, lat: number) => [number, number];

// Türkiye: düz enlem-boylam izdüşümü (1000 × 440)
const projTR: Proj = (lon, lat) => [(lon - 25.6) * 66 * 0.777, (42.3 - lat) * 66];
// İstanbul: gerçek ölçekli izdüşüm (1000 × 540)
const projIST: Proj = (lon, lat) => [(lon - 27.95) * 662 * 0.754, (41.6 - lat) * 662];

const pathOf = (polys: [number, number][][], p: Proj) =>
  polys.map((poly) => 'M' + poly.map(([lon, lat]) => p(lon, lat).map((v) => v.toFixed(1)).join(',')).join('L') + 'Z').join('');

/** Ülke haritası: dış hattı 1000×560 kutuya sığdır. */
function makeProj(cid: string): Proj {
  const pts = COUNTRY[cid].outline.flat();
  const lons = pts.map((p) => p[0]);
  const lats = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...lons), Math.max(...lons), Math.min(...lats), Math.max(...lats)];
  const k = Math.cos((((y0 + y1) / 2) * Math.PI) / 180);
  const sc = Math.min(900 / ((x1 - x0) * k), 480 / (y1 - y0));
  const ox = (1000 - (x1 - x0) * k * sc) / 2;
  const oy = (560 - (y1 - y0) * sc) / 2;
  return (lon, lat) => [ox + (lon - x0) * k * sc, oy + (y1 - lat) * sc];
}
const C_PROJ: Record<string, Proj> = Object.fromEntries(COUNTRIES.map((c) => [c.id, makeProj(c.id)]));
const C_PATHS: Record<string, string> = Object.fromEntries(COUNTRIES.map((c) => [c.id, pathOf(c.outline, C_PROJ[c.id])]));

// İlçe şekilleri: oyun kimliğiyle eşle
const IST_PATH: Record<string, string> = {};
const IST_CENTER: Record<string, [number, number]> = {};
for (const d of DISTRICTS) {
  const sh = IST_SHAPES[d.name];
  IST_PATH[d.id] = sh ? pathOf(sh.rings, projIST) : '';
  const [clon, clat] = sh ? sh.c : [d.lon, d.lat];
  IST_CENTER[d.id] = projIST(clon, clat);
}
const CITY_BY_NAME: Record<string, string> = Object.fromEntries(CITIES.map((c) => [c.name, c.id]));
const PROVINCES = PROVINCE_SHAPES.map((p) => ({ name: p.name, id: CITY_BY_NAME[p.name] as string | undefined, d: pathOf(p.rings, projTR) }));

/** Yakınlaştırılıp parmakla kaydırılabilen SVG. Yazılar ve çizgiler ekranda aynı boyda kalır. */
function ZoomSvg({ w, h, start, children, label }: { w: number; h: number; start?: { x: number; y: number; z: number }; children: (z: number) => ReactNode; label: string }) {
  const [view, setView] = useState(start ?? { x: w / 2, y: h / 2, z: 1 });
  const drag = useRef<{ px: number; py: number; x: number; y: number; moved: boolean } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const clamp = (v: { x: number; y: number; z: number }) => {
    const z = Math.min(8, Math.max(1, v.z));
    const hw = w / (2 * z);
    const hh = h / (2 * z);
    return { z, x: Math.min(w - hw, Math.max(hw, v.x)), y: Math.min(h - hh, Math.max(hh, v.y)) };
  };
  const zoom = (f: number) => setView((v) => clamp({ ...v, z: v.z * f }));
  const vw = w / view.z;
  const vh = h / view.z;
  const down = (e: RPointerEvent) => {
    drag.current = { px: e.clientX, py: e.clientY, x: view.x, y: view.y, moved: false };
  };
  const move = (e: RPointerEvent) => {
    const d = drag.current;
    const el = svgRef.current;
    if (!d || !el) return;
    const dx = e.clientX - d.px;
    const dy = e.clientY - d.py;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    if (!d.moved) return;
    const scale = vw / el.getBoundingClientRect().width;
    setView((v) => clamp({ ...v, x: d.x - dx * scale, y: d.y - dy * scale }));
  };
  const up = () => {
    window.setTimeout(() => (drag.current = null), 0);
  };
  return (
    <div className="zoom-wrap">
      <svg
        ref={svgRef}
        className="map"
        viewBox={`${view.x - vw / 2} ${view.y - vh / 2} ${vw} ${vh}`}
        role="img"
        aria-label={label}
        style={{ ['--z' as string]: view.z }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onClickCapture={(e) => {
          if (drag.current?.moved) e.stopPropagation();
        }}
        onWheel={(e) => zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2)}
      >
        {children(view.z)}
      </svg>
      <div className="zoom-btns">
        <button className="icon-btn" aria-label="Yakınlaştır" onClick={() => zoom(1.5)}>
          +
        </button>
        <button className="icon-btn" aria-label="Uzaklaştır" onClick={() => zoom(1 / 1.5)}>
          −
        </button>
      </div>
    </div>
  );
}

export function MapView({ go }: { go: (t: string) => void }) {
  const g = useGame();
  const s = g.state!;
  const [view, setView] = useState<string>('ist');
  const [sel, setSel] = useState<string>(s.startDistrict);
  const [selCity, setSelCity] = useState<string>('ist');
  const [selForeign, setSelForeign] = useState<Record<string, string>>({});
  const foreign = COUNTRY[view] ? view : null;
  const current = view === 'ist' ? sel : foreign ? (selForeign[foreign] ?? COUNTRY[foreign].cities[0].id) : selCity;
  const pick = (id: string) => (view === 'ist' ? setSel(id) : foreign ? setSelForeign((m) => ({ ...m, [foreign]: id })) : setSelCity(id));

  if (view === 'world')
    return (
      <div className="stack">
        <ViewTabs view={view} setView={setView} />
        <CountriesPanel setView={setView} />
      </div>
    );

  const busDots = (routes: typeof s.routes, pos: (id: string) => [number, number], z: number) =>
    s.buses
      .filter((b) => b.routeId && !b.charterId && b.delivered)
      .map((b) => {
        const r = routes.find((x) => x.id === b.routeId);
        if (!r) return null;
        const f = Math.min(1, b.progress / tripHours(r, MODEL[b.model].speed));
        const t = b.dir === 0 ? f : 1 - f;
        const [x1, y1] = pos(r.a);
        const [x2, y2] = pos(r.b);
        return <circle key={b.id} className="busdot" r={6 / Math.sqrt(z)} cx={x1 + (x2 - x1) * t} cy={y1 + (y2 - y1) * t} />;
      });
  const routeLines = (routes: typeof s.routes, pos: (id: string) => [number, number]) =>
    routes.map((r) => {
      const [x1, y1] = pos(r.a);
      const [x2, y2] = pos(r.b);
      return <line key={r.id} className="route" style={{ stroke: s.color }} x1={x1} y1={y1} x2={x2} y2={y2} />;
    });

  let map: ReactNode;
  if (view === 'ist') {
    const routes = s.routes.filter((r) => r.kind === 'ic');
    const pos = (id: string) => IST_CENTER[id];
    const [sx, sy] = IST_CENTER[s.startDistrict];
    map = (
      <ZoomSvg key="ist" w={1000} h={540} start={{ x: sx, y: sy, z: 2.4 }} label="İstanbul ilçe haritası">
        {(z) => (
          <>
            <rect x={0} y={0} width={1000} height={540} className="sea-bg" />
            {DISTRICTS.map((d) => {
              const office = s.offices.includes(d.id);
              return (
                <path
                  key={d.id}
                  d={IST_PATH[d.id]}
                  className={`district ${office ? 'office' : ''} ${d.id === current ? 'sel' : ''}`}
                  style={{ fill: TIERS[d.tier].color, ['--brand' as string]: s.color }}
                  onClick={() => pick(d.id)}
                  role="button"
                  aria-label={d.name}
                />
              );
            })}
            {routeLines(routes, pos)}
            {busDots(routes, pos, z)}
            {DISTRICTS.map((d) => {
              const [x, y] = IST_CENTER[d.id];
              const office = s.offices.includes(d.id);
              const show = z >= 1.7 || office || d.id === current || d.pop >= 700;
              return (
                <g key={d.id} className="dlabel" onClick={() => pick(d.id)}>
                  {office && <circle cx={x} cy={y} r={7 / Math.sqrt(z)} fill={s.color} stroke="#fff" strokeWidth={2 / z} />}
                  {show && (
                    <text x={x} y={y - 10 / z} textAnchor="middle">
                      {d.name}
                    </text>
                  )}
                </g>
              );
            })}
            <text x={520 * 1} y={60} className="sea">
              KARADENİZ
            </text>
            <text x={380} y={520} className="sea">
              MARMARA DENİZİ
            </text>
          </>
        )}
      </ZoomSvg>
    );
  } else if (foreign) {
    const proj = C_PROJ[foreign];
    const routes = s.routes.filter((r) => r.country === foreign && !r.intl);
    const pos = (id: string) => proj(node(id).lon, node(id).lat);
    map = (
      <ZoomSvg key={foreign} w={1000} h={560} label={`${COUNTRY[foreign].name} haritası`}>
        {(z) => (
          <>
            <path d={C_PATHS[foreign]} className="land" />
            {routeLines(routes, pos)}
            {busDots(routes, pos, z)}
            {COUNTRY[foreign].cities.map((c) => {
              const [x, y] = pos(c.id);
              const office = s.offices.includes(c.id);
              const r = (8 + Math.sqrt(c.pop) * 5) / Math.sqrt(z);
              return (
                <g key={c.id} className={`city ${office ? 'office' : ''} ${c.id === current ? 'sel' : ''}`} onClick={() => pick(c.id)} role="button" aria-label={c.name}>
                  <circle cx={x} cy={y} r={Math.max(r, 16 / z)} fill="transparent" />
                  <circle className="ring" cx={x} cy={y} r={r + 4 / z} />
                  <circle className="dot" cx={x} cy={y} r={r} />
                  {office && <circle cx={x} cy={y} r={r * 0.45} fill={s.color} stroke="#fff" strokeWidth={2 / z} />}
                  <text x={x} y={y - r - 6 / z} textAnchor="middle">
                    {c.name}
                  </text>
                </g>
              );
            })}
          </>
        )}
      </ZoomSvg>
    );
  } else {
    const routes = s.routes.filter((r) => r.kind === 'yol' && r.country === 'tr');
    const pos = (id: string) => projTR(node(id).lon, node(id).lat);
    map = (
      <ZoomSvg key="tr" w={1000} h={440} label="Türkiye il haritası">
        {(z) => (
          <>
            {PROVINCES.map((p) => {
              const office = p.id ? s.offices.includes(p.id) : false;
              return (
                <path
                  key={p.name}
                  d={p.d}
                  className={`province ${p.id ? 'playable' : ''} ${office ? 'office' : ''} ${p.id && p.id === current ? 'sel' : ''}`}
                  style={office ? { fill: s.color } : undefined}
                  onClick={() => p.id && pick(p.id)}
                  role={p.id ? 'button' : undefined}
                  aria-label={p.name}
                />
              );
            })}
            {routeLines(routes, pos)}
            {busDots(routes, pos, z)}
            {CITIES.map((c) => {
              const [x, y] = pos(c.id);
              const office = s.offices.includes(c.id);
              const show = office || c.id === current || c.pop >= 1.8 || z >= 2;
              return show ? (
                <text key={c.id} x={x} y={y + 4 / z} textAnchor="middle" className="plabel" onClick={() => pick(c.id)}>
                  {c.name}
                </text>
              ) : null;
            })}
          </>
        )}
      </ZoomSvg>
    );
  }

  return (
    <div className="map-wrap">
      <section className="panel" style={{ padding: 8 }}>
        <div className="spread" style={{ padding: '2px 6px 6px', flexWrap: 'wrap' }}>
          <ViewTabs view={view} setView={setView} />
          {view === 'ist' && (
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
        {map}
        <small className="muted attribution">Harita: geoBoundaries · © OpenStreetMap katkıcıları (ODbL) · sürükle, +/− ile yakınlaştır</small>
      </section>
      {view === 'ist' ? (
        <DistrictPanel id={sel} setSel={setSel} go={go} toTR={() => setView('tr')} />
      ) : (
        <CityPanel id={current} setSel={pick} go={go} country={foreign ?? 'tr'} />
      )}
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
          const c = node(from).country !== 'tr' ? node(from).country : node(t.id).country;
          const cur = curOf(c);
          const rt = baseRate(c);
          return (
            <button key={t.id} className="city-opt" disabled={!canPay(s, c, cost)} onClick={() => store.act((st) => openRoute(st, from, t.id), 'Hat ruhsatı alındı')}>
              <span style={{ fontWeight: 700 }}>
                {nodeName(from)} ⇄ {nodeName(t.id)}
              </span>
              <span className="num" style={{ fontWeight: 700 }}>
                {tlShort(cost / rt, cur)}
              </span>
              <small>
                {t.dist} km · {hoursLabel(tripHours({ kind, dist: t.dist }, kind === 'ic' ? 25 : 85))} · bilet {c === 'tr' ? tl(fare) : tlShort(fare / rt, cur)}
                {node(from).country !== node(t.id).country ? ' · gurbetçi hattı' : ''}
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

function CityPanel({ id, setSel, go, country }: { id: string; setSel: (x: string) => void; go: (t: string) => void; country: string }) {
  const s = useGame().state!;
  const n = node(id);
  const otogar = s.offices.includes('ist');
  const office = s.offices.includes(id);
  const foreign = country !== 'tr';
  const cur = curOf(country);
  const rt = baseRate(country);
  const list = foreign ? COUNTRY[country].cities.map((c) => ({ id: c.id, name: c.name })) : CITIES.map((c) => ({ id: c.id, name: c.name }));
  const sameCountry = s.offices.filter((o) => CITY[o] === undefined && !DISTRICT[o] ? node(o).country === country : !DISTRICT[o] && country === 'tr');
  const targets = sameCountry.filter((o) => o !== id && !s.routes.some((r) => r.id === routeId(o, id)));
  if (foreign && otogar && office && !s.routes.some((r) => r.id === routeId('ist', id))) targets.unshift('ist');
  if (!foreign && id === 'ist') for (const c of s.countries) for (const fc of COUNTRY[c].cities) if (s.offices.includes(fc.id) && !s.routes.some((r) => r.id === routeId('ist', fc.id))) targets.push(fc.id);
  const cost = officeCost(id);
  return (
    <section className="panel stack">
      <select id="city-pick" className="city-pick" aria-label="Şehir seç" value={id} onChange={(e) => setSel(e.target.value)}>
        {[...list]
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
            {foreign ? COUNTRY[country].name : `${String(CITY[id].plate).padStart(2, '0')}`} · {n.popM.toLocaleString('tr-TR')} milyon nüfus
          </span>
          <h2 style={{ fontSize: 28 }}>{id === 'ist' ? 'İstanbul Otogarı' : n.name}</h2>
        </div>
        {office ? <span className="tag good">Açık</span> : <span className="tag">Kilitli</span>}
      </div>
      {foreign && (
        <div className="upgrade">
          <span>
            {COUNTRY[country].name} kasası
            <small className="muted" style={{ display: 'block' }}>
              Bu ülkedeki harcamalar ve gelirler {cur} ile
            </small>
          </span>
          <b className="num">{tlShort(walletOf(s, country), cur)}</b>
        </div>
      )}
      {!otogar && !foreign && id !== 'ist' && <small className="muted">Önce İstanbul Otogarı'nı aç. Şehirlerarası seferler oradan kalkar.</small>}
      {!office && (
        <div className="stack" style={{ gap: 8 }}>
          <button
            className="btn primary block"
            disabled={!canPay(s, country, cost) || (!otogar && !foreign && id !== 'ist')}
            onClick={() => store.act((st) => openOffice(st, id), `${n.name} açıldı`)}
          >
            {id === 'ist' ? 'Otogarda yazıhane aç' : 'Şehri aç'} · {tlShort(cost / rt, cur)}
          </button>
          {id !== 'ist' && !foreign && (
            <button className="btn block" disabled>
              ₺9,99 ile hemen aç · mağaza sürümünde
            </button>
          )}
        </div>
      )}
      {office && (
        <>
          <div className="eyebrow">{foreign ? 'Yeni hat · ruhsat ' + COUNTRY[country].name + ' kasasından' : 'Yeni şehirlerarası hat'}</div>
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

function ViewTabs({ view, setView }: { view: string; setView: (v: string) => void }) {
  const s = useGame().state!;
  return (
    <div className="seg" role="group" aria-label="Harita">
      <button aria-pressed={view === 'ist'} onClick={() => setView('ist')}>
        İstanbul
      </button>
      <button aria-pressed={view === 'tr'} onClick={() => setView('tr')}>
        Türkiye {s.offices.includes('ist') ? '' : '🔒'}
      </button>
      {s.countries.map((c) => (
        <button key={c} aria-pressed={view === c} onClick={() => setView(c)}>
          {COUNTRY[c].name}
        </button>
      ))}
      <button aria-pressed={view === 'world'} onClick={() => setView('world')}>
        + Ülkeler
      </button>
    </div>
  );
}

function CountriesPanel({ setView }: { setView: (v: string) => void }) {
  const s = useGame().state!;
  const otogar = s.offices.includes('ist');
  return (
    <div className="stack">
      {!otogar && <small className="muted">Yurt dışına açılmak için önce İstanbul Otogarı'nda yazıhane aç.</small>}
      <div className="sector-grid">
        {COUNTRIES.map((c) => {
          const open = s.countries.includes(c.id);
          return (
            <article key={c.id} className={`panel stack ${open ? 'sector-card on' : ''}`} style={{ gap: 8 }}>
              <div className="spread">
                <h3 style={{ fontSize: 22 }}>{c.name}</h3>
                <span className="tag">
                  {c.cur} · {c.code}
                </span>
              </div>
              <small className="muted">{c.blurb}</small>
              <small className="muted">
                {c.cities.length} şehir · 1 {c.cur} = {(s.rates[c.code]?.rate ?? c.base).toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺
              </small>
              {open ? (
                <div className="spread">
                  <b className="num">{tlShort(walletOf(s, c.id), c.cur)}</b>
                  <button className="btn sm" onClick={() => setView(c.id)}>
                    Haritaya git →
                  </button>
                </div>
              ) : (
                <button className="btn primary" disabled={!otogar || s.money < c.openCost} onClick={() => store.act((st) => openCountry(st, c.id), `${c.name} ofisi açıldı`) }>
                  Ülke ofisi aç · {tlShort(c.openCost)}
                </button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}
