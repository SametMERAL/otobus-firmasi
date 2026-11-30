// Geç oyun yatırımları: fabrika, marina, liman, havayolu, üniversite, parti.
import { useState } from 'react';
import {
  AIR_SETUP,
  AIRPORTS,
  DESTINATIONS,
  FACTORY_COST,
  FACTORY_LEVEL_COST,
  FACULTIES,
  MARINA_SETUP,
  MARINAS,
  PARTY_COLORS,
  PARTY_COST,
  PLANES,
  PORT_SETUP,
  PORTS,
  SHIPS,
  UNI_CAMPUS,
  UNI_SETUP,
  YACHTS,
} from '../game/data';
import {
  addFaculty,
  airportName,
  airRouteCost,
  assignPlane,
  buyPlane,
  buyPort,
  buyShip,
  buyYacht,
  campusCap,
  campusDaily,
  factoryDaily,
  factoryDiscount,
  foundParty,
  GameState,
  liveRate,
  marinaDaily,
  mayorDaily,
  nodeName,
  now,
  openAirline,
  openAirRoute,
  openCampus,
  openFactory,
  openMarina,
  openMarinaCo,
  openPortCo,
  openUni,
  planeDaily,
  rally,
  rallyCost,
  season,
  sendShip,
  upgradeFactory,
  voyagePay,
} from '../game/engine';
import { signed, tlShort } from '../game/format';
import { store, useGame } from '../game/store';

export type LateId = 'fabrika' | 'marina' | 'liman' | 'hava' | 'uni' | 'parti';

export function lateCards(s: GameState) {
  const L = s.late;
  const prev = (k: string) => signed(s.sectorPrev[k] ?? 0);
  return [
    {
      id: 'fabrika' as const,
      title: `${s.firm} Otobüs Fabrikası`,
      active: L.factory.open,
      status: L.factory.open ? `${L.factory.level}. seviye` : 'Kurulmadı',
      line: L.factory.open ? `Filoya %${Math.round(factoryDiscount(s) * 100)} indirim, bekleme yok · dün ${prev('fabrika')}` : 'Kendi otobüsünü kendin üret: filoya indirimli ve beklemeden, fazlası piyasaya.',
      cost: FACTORY_COST,
    },
    {
      id: 'marina' as const,
      title: `${s.firm} Yachting`,
      active: L.marina.open,
      status: L.marina.open ? `${L.marina.marinas.reduce((n, m) => n + Object.values(m.yachts).reduce((a, b) => a + b, 0), 0)} yat` : 'Kurulmadı',
      line: L.marina.open ? `${season(s).month} · sezon ×${season(s).mul.toLocaleString('tr-TR')} · dün ${prev('marina')}` : 'Bodrum, Göcek, Kaş: lüks yat kiralama. Yazın para basar, kışın sakin.',
      cost: MARINA_SETUP,
    },
    {
      id: 'liman' as const,
      title: `${s.firm} Denizcilik`,
      active: L.port.open,
      status: L.port.open ? `${L.port.ships.length} gemi` : 'Kurulmadı',
      line: L.port.open ? `${L.port.ports.length} liman · ${L.port.ships.filter((x) => x.voyage).length} gemi seferde` : 'Liman al, gemiyle Hamburg\'a, Şanghay\'a ihracat. Navlun € ile, kur önemli.',
      cost: PORT_SETUP,
    },
    {
      id: 'hava' as const,
      title: `${s.firm} Hava Yolları`,
      active: L.air.open,
      status: L.air.open ? `${L.air.planes.length} uçak` : 'Kurulmadı',
      line: L.air.open ? `${L.air.routes.length} hat · dün ${prev('hava')}` : 'Otobüsle başlayan hikâye gökyüzünde: iç ve dış hatlar.',
      cost: AIR_SETUP,
    },
    {
      id: 'uni' as const,
      title: L.uni.open ? L.uni.name : 'Vakıf üniversitesi',
      active: L.uni.open,
      status: L.uni.open ? `${L.uni.campuses.reduce((n, c) => n + c.students, 0).toLocaleString('tr-TR')} öğrenci` : 'Kurulmadı',
      line: L.uni.open ? `${L.uni.campuses.length} kampüs · dün ${prev('uni')}` : 'Şehirlere kampüs aç, fakülte kur. Öğrenci ringleri senin otobüslerin.',
      cost: UNI_SETUP,
    },
    {
      id: 'parti' as const,
      title: L.party.open ? L.party.name : 'Parti kur, belediyeye aday ol',
      active: L.party.open,
      status: L.party.open ? `${L.party.mayors.length} belediye` : 'Kurulmadı',
      line: L.party.open
        ? `Seçime ${Math.max(0, L.party.nextElection - s.day)} gün · dün ${prev('parti')}`
        : 'Hayali partini kur, otobüs konvoyuyla mitinge git. Belediyeyi kazan: ruhsat yarı fiyat, kira yok.',
      cost: PARTY_COST,
    },
  ];
}

export function LateSheet({ id }: { id: LateId }) {
  if (id === 'fabrika') return <FactorySheet />;
  if (id === 'marina') return <MarinaSheet />;
  if (id === 'liman') return <PortSheet />;
  if (id === 'hava') return <AirSheet />;
  if (id === 'uni') return <UniSheet />;
  return <PartySheet />;
}

function Setup({ text, cost, label, onBuy, children }: { text: string; cost: number; label: string; onBuy: () => void; children?: React.ReactNode }) {
  const s = useGame().state!;
  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <p className="muted" style={{ margin: 0 }}>
        {text}
      </p>
      {children}
      <button className="btn primary" disabled={s.money < cost} onClick={onBuy}>
        {label} · {tlShort(cost)}
      </button>
      {s.money < cost && <small className="muted">Kasada {tlShort(cost - s.money)} eksik.</small>}
    </div>
  );
}

function St({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="stat">
      <span className="eyebrow">{label}</span>
      <b className={good ? (value.startsWith('−') ? 'bad' : 'good') : ''}>{value}</b>
    </div>
  );
}

function Buy({ cost, label, disabled, onClick }: { cost: number; label?: string; disabled?: boolean; onClick: () => void }) {
  const s = useGame().state!;
  return (
    <button className="btn sm" disabled={disabled || s.money < cost} onClick={onClick}>
      {label ? `${label} · ` : ''}
      {tlShort(cost)}
    </button>
  );
}

function FactorySheet() {
  const s = useGame().state!;
  const f = s.late.factory;
  if (!f.open)
    return (
      <Setup
        text="Bursa'da otobüs fabrikası kur. Kendi filon için aldığın her otobüs indirimli olur ve fabrikadan beklemeden çıkar. Fabrika fazla üretimini piyasaya satıp her gün gelir getirir. Her yeni üretim hattı indirimi ve geliri artırır."
        cost={FACTORY_COST}
        label="Fabrikayı kur"
        onBuy={() => store.act((x) => openFactory(x), 'Fabrika açıldı')}
      />
    );
  return (
    <div className="stack">
      <div className="stats">
        <St label="Seviye" value={`${f.level} / 5`} />
        <St label="Filo indirimi" value={`%${Math.round(factoryDiscount(s) * 100)}`} />
        <St label="Günlük satış" value={signed(factoryDaily(s))} good />
        <St label="Filoya üretilen" value={`${f.built} otobüs`} />
      </div>
      <div className="bar">
        <i style={{ width: `${f.level * 20}%` }} />
      </div>
      {f.level < 5 ? (
        <div className="upgrade">
          <span>
            {f.level + 1}. üretim hattı
            <small className="muted" style={{ display: 'block' }}>
              İndirim +%7,5 · günlük satış +{tlShort(factoryDaily(s) / f.level)}
            </small>
          </span>
          <Buy cost={FACTORY_LEVEL_COST(f.level)} onClick={() => store.act((x) => upgradeFactory(x), 'Hat eklendi')} />
        </div>
      ) : (
        <small className="good">Fabrika tam kapasite çalışıyor.</small>
      )}
      <small className="muted">Filo ekranındaki fiyatlar indirim öncesi; satın alırken fabrika indirimi kendiliğinden düşülür.</small>
    </div>
  );
}

function MarinaSheet() {
  const s = useGame().state!;
  const M = s.late.marina;
  const [sel, setSel] = useState(M.marinas[0]?.id ?? '');
  if (!M.open)
    return (
      <Setup
        text="Yat şirketini kur, Ege ve Akdeniz'de marina al, yatlarını kiraya ver. Gelir mevsime bağlı: Temmuz-Ağustos'ta kışın neredeyse on katı kazanır."
        cost={MARINA_SETUP}
        label="Yat şirketini kur"
        onBuy={() => store.act((x) => openMarinaCo(x), 'Yat şirketi kuruldu')}
      />
    );
  const se = season(s);
  const mr = M.marinas.find((m) => m.id === sel) ?? M.marinas[0];
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <St label="Ay" value={se.month} />
          <St label="Sezon" value={`×${se.mul.toLocaleString('tr-TR')}`} />
          <St label="Dün" value={signed(s.sectorPrev.marina ?? 0)} good />
        </div>
        {mr ? (
          <>
            <div className="chips">
              {M.marinas.map((m) => (
                <button key={m.id} className="btn sm" aria-pressed={m.id === mr.id} onClick={() => setSel(m.id)}>
                  {MARINAS.find((x) => x.id === m.id)!.name}
                </button>
              ))}
            </div>
            <small className="muted">Bu marina bugün {tlShort(marinaDaily(s, mr.id))} kazandırıyor.</small>
            {YACHTS.map((y) => (
              <div className="upgrade" key={y.id}>
                <span>
                  {y.name} · {mr.yachts[y.id] ?? 0}/{y.cap}
                  <small className="muted" style={{ display: 'block' }}>
                    Yaz sezonu günlük ≈ {tlShort(y.daily * 2.2)}
                  </small>
                </span>
                <Buy cost={y.cost} disabled={(mr.yachts[y.id] ?? 0) >= y.cap} onClick={() => store.act((x) => buyYacht(x, mr.id, y.id))} />
              </div>
            ))}
          </>
        ) : (
          <small className="muted">Henüz marinan yok. Sağdan bir koy seç.</small>
        )}
      </div>
      <div className="stack">
        <span className="eyebrow">Marinalar</span>
        <div className="city-list">
          {MARINAS.filter((m) => !M.marinas.some((x) => x.id === m.id)).map((m) => (
            <button key={m.id} className="city-opt" disabled={s.money < m.cost} onClick={() => store.act((x) => openMarina(x, m.id), `${m.name} marinası senin`)}>
              <span style={{ fontWeight: 700 }}>{m.name}</span>
              <span className="num">{tlShort(m.cost)}</span>
              <small>Talep ×{m.demand.toLocaleString('tr-TR')}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PortSheet() {
  const s = useGame().state!;
  const P = s.late.port;
  const [dest, setDest] = useState<Record<string, string>>({});
  if (!P.open)
    return (
      <Setup
        text="Denizcilik şirketini kur, liman terminali al, gemi filosu kur. Gemiler ihracat yüküyle Akdeniz'e, Avrupa'ya, Çin'e gider; navlun € ile ödenir ve dönüşte günün kuruyla kasana girer. Her ek liman navlunu %10 artırır."
        cost={PORT_SETUP}
        label="Denizcilik şirketini kur"
        onBuy={() => store.act((x) => openPortCo(x), 'Denizcilik şirketi kuruldu')}
      />
    );
  const t = now(s);
  const eur = liveRate(s, 'de');
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <St label="Liman" value={String(P.ports.length)} />
          <St label="1 €" value={`${eur.toLocaleString('tr-TR', { maximumFractionDigits: 2 })} ₺`} />
          <St label="Toplam navlun" value={tlShort(s.sectorTotal.liman ?? 0)} />
        </div>
        {P.ships.length === 0 && <small className="muted">{P.ports.length ? 'Gemi al, ilk seferini başlat.' : 'Önce bir liman al.'}</small>}
        {P.ships.map((sh) => {
          const d = dest[sh.id] ?? 'hayfa';
          const dd = DESTINATIONS.find((x) => x.id === d)!;
          return (
            <div className="offer" key={sh.id}>
              <div className="spread">
                <b>{sh.name}</b>
                <span className="tag">{SHIPS.find((x) => x.id === sh.type)!.name}</span>
              </div>
              {sh.voyage ? (
                <small className="good">
                  {DESTINATIONS.find((x) => x.id === sh.voyage!.dest)!.name} yolunda · {Math.max(0, Math.ceil(((sh.voyage.endAt - t) / 24) * 10) / 10)} gün · {sh.voyage.eur.toLocaleString('tr-TR')} €
                </small>
              ) : (
                <div className="row wrap" style={{ gap: 6 }}>
                  <select id={`dest-${sh.id}`} className="city-pick" value={d} onChange={(e) => setDest((m) => ({ ...m, [sh.id]: e.target.value }))}>
                    {DESTINATIONS.map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name} · {x.days} gün · {voyagePay(s, sh.type, x.id).toLocaleString('tr-TR')} €
                      </option>
                    ))}
                  </select>
                  <button className="btn sm primary" onClick={() => store.act((x) => sendShip(x, sh.id, d), `${dd.name} seferi başladı`)}>
                    Yola çıkar · masraf {tlShort(dd.days * 4_000_000 * SHIPS.find((x) => x.id === sh.type)!.cargo)}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
      <div className="stack">
        <span className="eyebrow">Limanlar</span>
        <div className="city-list">
          {PORTS.map((p) => {
            const has = P.ports.includes(p.id);
            return (
              <button key={p.id} className="city-opt" disabled={has || s.money < p.cost} onClick={() => store.act((x) => buyPort(x, p.id), 'Liman senin')}>
                <span style={{ fontWeight: 700 }}>{p.name}</span>
                <span className={has ? 'good' : 'num'}>{has ? '✓' : tlShort(p.cost)}</span>
              </button>
            );
          })}
        </div>
        <span className="eyebrow">Tersane</span>
        {SHIPS.map((sh) => (
          <div className="upgrade" key={sh.id}>
            <span>
              {sh.name}
              <small className="muted"> · yük ×{sh.cargo.toLocaleString('tr-TR')}</small>
            </span>
            <Buy cost={sh.cost} disabled={!P.ports.length} onClick={() => store.act((x) => buyShip(x, sh.id), `${sh.name} denize indi`)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AirSheet() {
  const s = useGame().state!;
  const A = s.late.air;
  const [from, setFrom] = useState('ist');
  const [to, setTo] = useState('ant');
  if (!A.open)
    return (
      <Setup
        text="Havayolu şirketini kur. Uçak al, iç ve dış hatlarda sefer aç. Turboprop kısa hatlar için, geniş gövde New York'a kadar uçar. Gurbetçi hatları (Berlin, Köln) ve Dubai en dolu hatlardır."
        cost={AIR_SETUP}
        label="Havayolunu kur"
        onBuy={() => store.act((x) => openAirline(x), 'Havayolu kuruldu')}
      />
    );
  const dom = AIRPORTS.filter((a) => !a.intl);
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <St label="Uçak" value={String(A.planes.length)} />
          <St label="Hat" value={String(A.routes.length)} />
          <St label="Dün" value={signed(s.sectorPrev.hava ?? 0)} good />
        </div>
        {A.planes.length === 0 && <small className="muted">Hangarda uçak yok. Sağdan uçak al.</small>}
        {A.planes.map((p) => (
          <div className="fleet-row" key={p.id}>
            <span className="plate">
              <span>{p.reg}</span>
            </span>
            <div style={{ minWidth: 0 }}>
              <b>{PLANES.find((x) => x.id === p.type)!.name}</b>
              <small className="muted" style={{ display: 'block' }}>
                {p.routeId ? `Günlük ${tlShort(planeDaily(s, p))}` : 'Hangarda'}
              </small>
              <select id={`plane-${p.id}`} className="city-pick" value={p.routeId ?? ''} onChange={(e) => store.act((x) => assignPlane(x, p.id, e.target.value || null))}>
                <option value="">Hangarda</option>
                {A.routes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {airportName(r.a)} ✈ {airportName(r.b)} · {r.dist} km
                  </option>
                ))}
              </select>
            </div>
            <span />
          </div>
        ))}
      </div>
      <div className="stack">
        <span className="eyebrow">Yeni hat</span>
        <div className="fx-row">
          <select id="air-from" className="city-pick" value={from} onChange={(e) => setFrom(e.target.value)}>
            {dom.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
              </option>
            ))}
          </select>
          <span>✈</span>
          <select id="air-to" className="city-pick" value={to} onChange={(e) => setTo(e.target.value)}>
            {AIRPORTS.filter((a) => a.id !== from).map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.intl ? ' (dış hat)' : ''}
              </option>
            ))}
          </select>
        </div>
        <AirRouteBtn from={from} to={to} />
        <span className="eyebrow">Uçak al</span>
        {PLANES.map((p) => (
          <div className="upgrade" key={p.id}>
            <span>
              {p.name}
              <small className="muted" style={{ display: 'block' }}>
                {p.seats} koltuk · menzil {p.range.toLocaleString('tr-TR')} km
              </small>
            </span>
            <Buy cost={p.cost} onClick={() => store.act((x) => buyPlane(x, p.id), `${p.name} hangarda`)} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AirRouteBtn({ from, to }: { from: string; to: string }) {
  const s = useGame().state!;
  const a = AIRPORTS.find((x) => x.id === from)!;
  const b = AIRPORTS.find((x) => x.id === to);
  if (!b || from === to) return null;
  const R = 6371;
  const r = (d: number) => (d * Math.PI) / 180;
  const h = Math.sin(r(b.lat - a.lat) / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(r(b.lon - a.lon) / 2) ** 2;
  const dist = Math.round(2 * R * Math.asin(Math.sqrt(h)));
  const has = s.late.air.routes.some((x) => x.id === [from, to].sort().join('>'));
  return (
    <button className="btn primary" disabled={has || s.money < airRouteCost(dist)} onClick={() => store.act((x) => openAirRoute(x, from, to), 'Hat açıldı')}>
      {has ? 'Bu hat zaten senin' : `Hattı aç · ${dist.toLocaleString('tr-TR')} km · ${tlShort(airRouteCost(dist))}`}
    </button>
  );
}

function UniSheet() {
  const s = useGame().state!;
  const U = s.late.uni;
  const [name, setName] = useState(`${s.firm.split(/\s+/)[0]} Üniversitesi`);
  if (!U.open)
    return (
      <Setup
        text="Vakıf üniversitesi kur. Yazıhanen olan şehirlere kampüs aç, fakülte ekle; her fakülte kapasite getirir, Tıp ücreti yükseltir. Öğrenciler her yıl kayıt yaptırır."
        cost={UNI_SETUP}
        label="Üniversiteyi kur"
        onBuy={() => store.act((x) => openUni(x, name), 'Üniversite kuruldu')}
      >
        <div className="field">
          <label className="eyebrow" htmlFor="uni-name">
            Üniversite adı
          </label>
          <input id="uni-name" value={name} maxLength={32} onChange={(e) => setName(e.target.value)} />
        </div>
      </Setup>
    );
  const free = s.offices.filter((o) => !o.startsWith('d-') && !o.includes('-') && !U.campuses.some((c) => c.city === o));
  return (
    <div className="two-col">
      <div className="stack">
        {U.campuses.length === 0 && <small className="muted">Henüz kampüs yok. Sağdan şehir seç.</small>}
        {U.campuses.map((c) => (
          <div className="offer" key={c.city}>
            <div className="spread">
              <b>{nodeName(c.city)} kampüsü</b>
              <span className="good">{signed(campusDaily(s, c))}/gün</span>
            </div>
            <small className="muted">
              {c.students.toLocaleString('tr-TR')} / {campusCap(c).toLocaleString('tr-TR')} öğrenci
            </small>
            <div className="row wrap" style={{ gap: 6 }}>
              {FACULTIES.map((f) =>
                c.faculties.includes(f.id) ? (
                  <span key={f.id} className="tag good">
                    {f.name}
                  </span>
                ) : (
                  <Buy key={f.id} cost={f.cost} label={f.name} onClick={() => store.act((x) => addFaculty(x, c.city, f.id), `${f.name} Fakültesi açıldı`)} />
                ),
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="stack">
        <span className="eyebrow">Yeni kampüs · {tlShort(UNI_CAMPUS)}</span>
        {free.length === 0 && <small className="muted">Yazıhanen olan her şehirde kampüsün var. Haritadan yeni şehir aç.</small>}
        <div className="city-list">
          {free.map((c) => (
            <button key={c} className="city-opt" disabled={s.money < UNI_CAMPUS} onClick={() => store.act((x) => openCampus(x, c), 'Kampüs açıldı')}>
              <span style={{ fontWeight: 700 }}>{nodeName(c)}</span>
              <span className="num">{tlShort(UNI_CAMPUS)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PartySheet() {
  const s = useGame().state!;
  const P = s.late.party;
  const [name, setName] = useState(`${s.firm.split(/\s+/)[0]} Kalkınma Partisi`);
  const [color, setColor] = useState(PARTY_COLORS[0]);
  if (!P.open)
    return (
      <Setup
        text="Hayali bir parti kur. Yazıhanen olan şehirlerde otobüs konvoyunla miting yap, destek topla. Her 30 günde bir yerel seçim olur; rakip partileri geçersen belediye senin: o şehirde ruhsatlar yarı fiyat, terminal kirası yok, hatlarda talep +%10 ve her gün belediye ihale geliri. Destek zamanla erir, mitingi ihmal etme."
        cost={PARTY_COST}
        label="Partiyi kur"
        onBuy={() => store.act((x) => foundParty(x, name, color), 'Parti kuruldu')}
      >
        <div className="field">
          <label className="eyebrow" htmlFor="party-name">
            Parti adı
          </label>
          <input id="party-name" value={name} maxLength={32} onChange={(e) => setName(e.target.value)} />
        </div>
        <div className="row wrap" style={{ gap: 8 }}>
          {PARTY_COLORS.map((c) => (
            <button key={c} className="swatch" aria-label={`Renk ${c}`} aria-pressed={c === color} style={{ background: c }} onClick={() => setColor(c)} />
          ))}
        </div>
      </Setup>
    );
  const cities = Object.keys(P.support).sort((a, b) => P.support[b] - P.support[a]);
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <St label="Seçime" value={`${Math.max(0, P.nextElection - s.day)} gün`} />
          <St label="Belediye" value={String(P.mayors.length)} />
          <St label="Dün ihale" value={signed(s.sectorPrev.parti ?? 0)} good />
        </div>
        <small className="muted">Kazanmak için rakiplerin oyunu geçmelisin; rakipler genelde %30–44 alır.</small>
        {P.results.map((r) => (
          <small key={r} className="muted">
            {r}
          </small>
        ))}
      </div>
      <div className="stack">
        <span className="eyebrow">Şehirler · miting</span>
        {cities.length === 0 && <small className="muted">Şehirlerarası yazıhanen yok. Haritadan şehir aç.</small>}
        {cities.map((c) => {
          const sup = P.support[c];
          const mayor = P.mayors.includes(c);
          return (
            <div className="upgrade" key={c}>
              <span style={{ flex: 1, minWidth: 0 }}>
                <b>{nodeName(c)}</b> {mayor && <span className="tag good">Belediye senin</span>}
                <div className="bar" style={{ marginTop: 4 }}>
                  <i style={{ width: `${Math.min(100, sup / 0.65)}%`, background: sup >= 40 ? 'var(--good)' : P.color }} />
                </div>
                <small className="muted">
                  Destek %{Math.round(sup)}
                  {mayor ? ` · ihale ${tlShort(mayorDaily(s, c))}/gün` : ''}
                </small>
              </span>
              <Buy cost={rallyCost(c)} label="Miting" onClick={() => store.act((x) => rally(x, c))} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
