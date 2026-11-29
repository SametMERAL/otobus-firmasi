import { ReactNode, useState } from 'react';
import {
  BANK_BRANCH,
  BANK_LICENSE,
  CLUB_COST,
  FUTURE_SECTORS,
  KARGO_BRANCH,
  KARGO_SETUP,
  LEAGUES,
  MANAGER,
  PARTY_COST,
  SCHOOL_COST,
  SCHOOL_FEE,
  SCHOOL_SETUP,
  SCHOOL_UPGRADES,
  TAXI_CAR,
  TAXI_MAX,
  TAXI_SETUP,
  TAXI_STAND,
  TIERS,
  SectorId,
  STATION_COST,
  STATION_UPGRADES,
  TRANSFERS,
} from '../game/data';
import {
  addTaxi,
  bankBranchDaily,
  growSchool,
  openEdu,
  openSchool,
  openTaxi,
  openTaxiStand,
  schoolDaily,
  schoolGrowCost,
  taxiCarDaily,
  upgradeSchool,
  buyClub,
  buyStation,
  clubDailyCost,
  clubName,
  clubTransfer,
  fireManager,
  fuelDiscount,
  hireManager,
  kargoBranchDaily,
  node,
  nodeName,
  openBank,
  openBankBranch,
  openKargo,
  openKargoBranch,
  powerCap,
  stadiumCost,
  stationDaily,
  TESIS_COST,
  toggleTaksit,
  transferCost,
  upgradeStadium,
  upgradeStation,
} from '../game/engine';
import { signed, tlShort } from '../game/format';
import { store, useGame } from '../game/store';

type Sheet = 'istasyon' | 'kargo' | 'banka' | 'kulup' | 'taksi' | 'okul' | null;

export function Sectors() {
  const g = useGame();
  const s = g.state!;
  const [open, setOpen] = useState<Sheet>(null);
  const prev = (k: string) => s.sectorPrev[k] ?? 0;

  const cards: { id: Exclude<Sheet, null>; title: string; status: string; line: string; cost: number; active: boolean }[] = [
    {
      id: 'istasyon',
      title: 'Akaryakıt istasyonları',
      active: s.stations.length > 0,
      status: s.stations.length ? `${s.stations.length} istasyon` : 'Kurulmadı',
      line: s.stations.length
        ? `Dün ${signed(prev('istasyon'))} · filoya %${Math.round(fuelDiscount(s) * 100)} yakıt indirimi`
        : 'Her istasyon kendi geliri + otobüslerine ucuz mazot.',
      cost: STATION_COST,
    },
    {
      id: 'kargo',
      title: `${s.firm} Kargo`,
      active: s.kargo,
      status: s.kargo ? `${s.kargoBranches.length} şube` : 'Kurulmadı',
      line: s.kargo ? `Dün ${signed(prev('kargo'))}` : 'Otobüs bagajı boş gitmesin. Şube açtığın şehirler arası her sefer kargo taşır.',
      cost: KARGO_SETUP,
    },
    {
      id: 'banka',
      title: `${s.firm} Bank`,
      active: s.bank.open,
      status: s.bank.open ? `${s.bank.branches.length} şube` : 'Lisans yok',
      line: s.bank.open ? `Dün ${signed(prev('banka'))}` : 'Şube aç, faiz kazan; yolcularına taksitli bilet sun, talep artsın.',
      cost: BANK_LICENSE,
    },
    {
      id: 'kulup',
      title: s.club ? s.club.name : 'Futbol kulübü',
      active: !!s.club,
      status: s.club ? LEAGUES[s.club.tier].name : 'Satın alınmadı',
      line: s.club
        ? `Güç ${s.club.power} · ${s.club.points} puan (${s.club.played}/8 maç) · dün ${signed(prev('kulup'))}`
        : '3. Lig\'den Süper Lig\'e. Kulübün şehrindeki hatlarda talep artar.',
      cost: CLUB_COST,
    },
    {
      id: 'taksi',
      title: `${s.firm} Taksi`,
      active: s.taxi.open,
      status: s.taxi.open ? `${s.taxi.stands.reduce((n, x) => n + x.cars, 0)} taksi` : 'Kurulmadı',
      line: s.taxi.open ? `${s.taxi.stands.length} durak · dün ${signed(prev('taksi'))}` : 'İlçelerine sarı taksi durağı aç. Lüks ilçede taksi daha çok kazanır.',
      cost: TAXI_SETUP,
    },
    {
      id: 'okul',
      title: `${s.firm} Koleji`,
      active: s.edu.open,
      status: s.edu.open ? `${s.edu.schools.reduce((n, x) => n + x.students, 0).toLocaleString('tr-TR')} öğrenci` : 'Kurulmadı',
      line: s.edu.open ? `${s.edu.schools.length} kampüs · dün ${signed(prev('okul'))}` : 'Kampüs aç, öğrenci kaydet. Okul servislerini kendi otobüslerin taşır.',
      cost: SCHOOL_SETUP,
    },
  ];

  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Yatırımlar</h2>
        <span className="muted">Kasa {tlShort(s.money)}</span>
      </div>
      <div className="sector-grid">
        {cards.map((c) => (
          <button key={c.id} className={`panel sector-card ${c.active ? 'on' : ''}`} onClick={() => setOpen(c.id)}>
            <SectorIcon id={c.id} />
            <span className="sector-body">
              <span className="spread">
                <b>{c.title}</b>
                <span className={`tag ${c.active ? 'good' : ''}`}>{c.status}</span>
              </span>
              <small className="muted">{c.line}</small>
              {!c.active && <span className="cost">Kur · {tlShort(c.cost)}</span>}
            </span>
          </button>
        ))}
        <div className="panel sector-card">
          <SectorIcon id="tesis" />
          <span className="sector-body">
            <span className="spread">
              <b>Mola tesisleri</b>
              <span className="tag">{s.routes.filter((r) => r.tesis).length} tesis</span>
            </span>
            <small className="muted">Şehirlerarası hatlarda, Hatlar ekranından kurulur · {tlShort(TESIS_COST)}</small>
          </span>
        </div>
        {FUTURE_SECTORS.map((f) => (
          <div className="panel sector-card locked" key={f.title}>
            <SectorIcon id="parti" />
            <span className="sector-body">
              <span className="spread">
                <b>{f.title}</b>
                <span className="tag">Yakında</span>
              </span>
              <small className="muted">{f.text}</small>
              <span className="cost">Kuruluş · {tlShort(f.cost)}</span>
            </span>
          </div>
        ))}
        <div className="panel sector-card locked">
          <SectorIcon id="parti" />
          <span className="sector-body">
            <span className="spread">
              <b>Parti kur, belediyeye aday ol</b>
              <span className="tag">Yakında</span>
            </span>
            <small className="muted">Hayali partini kur, mitinge otobüslerinle git, belediyeyi kazan, terminal ihaleleri senin olsun.</small>
            <span className="cost">Kuruluş · {tlShort(PARTY_COST)}</span>
          </span>
        </div>
      </div>

      {open && (
        <SheetFrame title={cards.find((c) => c.id === open)!.title} onClose={() => setOpen(null)} sector={open}>
          {open === 'istasyon' && <StationSheet />}
          {open === 'kargo' && <KargoSheet />}
          {open === 'banka' && <BankSheet />}
          {open === 'kulup' && <ClubSheet />}
          {open === 'taksi' && <TaxiSheet />}
          {open === 'okul' && <SchoolSheet />}
        </SheetFrame>
      )}
    </div>
  );
}

function SheetFrame({ title, sector, children, onClose }: { title: string; sector: SectorId; children: ReactNode; onClose: () => void }) {
  const s = useGame().state!;
  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()}>
        <div className="spread">
          <div className="row">
            <SectorIcon id={sector} />
            <div>
              <span className="eyebrow">Yatırım</span>
              <h2 style={{ fontSize: 26 }}>{title}</h2>
            </div>
          </div>
          <div className="row">
            <span className="muted num">Kasa {tlShort(s.money)}</span>
            <button className="icon-btn" aria-label="Kapat" onClick={onClose}>
              ✕
            </button>
          </div>
        </div>
        <div className="sheet-body">{children}</div>
        <ManagerRow sector={sector} />
      </div>
    </div>
  );
}

function ManagerRow({ sector }: { sector: SectorId }) {
  const s = useGame().state!;
  const m = MANAGER[sector];
  const name = s.managers[sector];
  return (
    <div className="manager">
      <span className="avatar">{name ? name.split(' ').map((x) => x[0]).join('') : '?'}</span>
      <div style={{ minWidth: 0, flex: 1 }}>
        <b>{name ?? m.title + ' yok'}</b>
        <small className="muted" style={{ display: 'block' }}>
          {m.title} · maaş {tlShort(m.salary)}/gün · sektör geliri +%25
        </small>
      </div>
      {name ? (
        <button className="btn sm danger" onClick={() => store.act((st) => fireManager(st, sector))}>
          Görevden al
        </button>
      ) : (
        <button className="btn sm primary" onClick={() => store.act((st) => hireManager(st, sector))}>
          Müdür ata
        </button>
      )}
    </div>
  );
}

function SetupCard({ text, cost, label, onBuy }: { text: string; cost: number; label: string; onBuy: () => void }) {
  const s = useGame().state!;
  return (
    <div className="stack" style={{ maxWidth: 520 }}>
      <p className="muted" style={{ margin: 0 }}>
        {text}
      </p>
      <button className="btn primary" disabled={s.money < cost} onClick={onBuy}>
        {label} · {tlShort(cost)}
      </button>
      {s.money < cost && <small className="muted">Kasada {tlShort(cost - s.money)} eksik.</small>}
    </div>
  );
}

function StationSheet() {
  const s = useGame().state!;
  const [sel, setSel] = useState(s.stations[0]?.id ?? '');
  const st = s.stations.find((x) => x.id === sel) ?? s.stations[0];
  const free = s.offices.filter((o) => !s.stations.some((x) => x.city === o));
  return (
    <div className="two-col">
      <div className="stack">
        {st ? (
          <>
            <div className="chips">
              {s.stations.map((x) => (
                <button key={x.id} className="btn sm" aria-pressed={x.id === st.id} onClick={() => setSel(x.id)}>
                  {nodeName(x.city)}
                </button>
              ))}
            </div>
            <div className="stats">
              <Stat label="Günlük" value={signed(stationDaily(s, st))} good />
              <Stat label="Geliştirme" value={`${st.upgrades.length}/${STATION_UPGRADES.length}`} />
              <Stat label="Filo indirimi" value={`%${Math.round(fuelDiscount(s) * 100)}`} />
            </div>
            <div className="stack" style={{ gap: 6 }}>
              {STATION_UPGRADES.map((u) => {
                const has = st.upgrades.includes(u.id);
                return (
                  <div key={u.id} className={`upgrade ${has ? 'done' : ''}`}>
                    <span>
                      {u.name}
                      <small className="muted"> · {u.mult ? `gelir +%${u.mult * 100}` : `+${tlShort(u.flat)}/gün`}</small>
                    </span>
                    {has ? (
                      <span className="good">✓</span>
                    ) : (
                      <button className="btn sm" disabled={s.money < u.cost} onClick={() => store.act((x) => upgradeStation(x, st.id, u.id))}>
                        {tlShort(u.cost)}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        ) : (
          <p className="muted" style={{ margin: 0 }}>
            Henüz istasyonun yok. Yazıhanen olan bir şehirde aç: kendi geliri olur, her istasyon tüm filoya %1,5 yakıt indirimi verir (en fazla %15).
          </p>
        )}
      </div>
      <div className="stack">
        <span className="eyebrow">Yeni istasyon · {tlShort(STATION_COST)}</span>
        {free.length === 0 && <small className="muted">Yazıhanen olan her şehirde istasyonun var.</small>}
        <div className="city-list">
          {free.map((c) => (
            <button key={c} className="city-opt" disabled={s.money < STATION_COST} onClick={() => store.act((x) => buyStation(x, c), 'İstasyon açıldı')}>
              <span style={{ fontWeight: 700 }}>{nodeName(c)}</span>
              <span className="num">{tlShort(STATION_COST)}</span>
              <small>Günlük ≈ {tlShort(20_000 + node(c).popM * 8_000)}</small>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function KargoSheet() {
  const s = useGame().state!;
  if (!s.kargo)
    return (
      <SetupCard
        text="Kargo şirketini kur, sonra yazıhanen olan şehirlere şube aç. İki ucunda şube olan hatlarda her sefer km başı 25 ₺ kargo geliri getirir; şubeler ayrıca kendi şehirlerinden günlük gönderi toplar."
        cost={KARGO_SETUP}
        label="Kargo şirketini kur"
        onBuy={() => store.act((x) => openKargo(x), 'Kargo şirketi kuruldu')}
      />
    );
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <Stat label="Dün" value={signed(s.sectorPrev.kargo ?? 0)} good />
          <Stat label="Toplam" value={tlShort(s.sectorTotal.kargo ?? 0)} />
          <Stat label="Şube" value={`${s.kargoBranches.length}/${s.offices.length}`} />
        </div>
        <p className="muted" style={{ margin: 0 }}>
          İki ucu şubeli hat: sefer başı km × 25 ₺. Tek ucu şubeli: km × 8 ₺.
        </p>
      </div>
      <BranchList
        cities={s.offices}
        owned={s.kargoBranches}
        cost={KARGO_BRANCH}
        daily={(c) => kargoBranchDaily(s, c)}
        onOpen={(c) => store.act((x) => openKargoBranch(x, c))}
      />
    </div>
  );
}

function BankSheet() {
  const s = useGame().state!;
  if (!s.bank.open)
    return (
      <SetupCard
        text="Bankacılık lisansı al, şehirlere şube aç. Her şube her gün faiz geliri getirir. Bankan, yolcularına taksitli bilet sunabilir: tüm hatlarda talep %6 artar, bilet cirosunun %2'si faiz olarak bankana yazılır."
        cost={BANK_LICENSE}
        label="Banka lisansı al"
        onBuy={() => store.act((x) => openBank(x), 'Banka kuruldu')}
      />
    );
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <Stat label="Dün" value={signed(s.sectorPrev.banka ?? 0)} good />
          <Stat label="Toplam" value={tlShort(s.sectorTotal.banka ?? 0)} />
          <Stat label="Şube" value={String(s.bank.branches.length)} />
        </div>
        <div className="upgrade">
          <span>
            <b>Yolculara taksitli bilet</b>
            <small className="muted" style={{ display: 'block' }}>
              Talep +%6 · bilet cirosunun %2'si faiz geliri
            </small>
          </span>
          <button className={`btn sm ${s.bank.taksit ? 'primary' : ''}`} aria-pressed={s.bank.taksit} onClick={() => store.act((x) => toggleTaksit(x))}>
            {s.bank.taksit ? 'Açık' : 'Kapalı'}
          </button>
        </div>
      </div>
      <BranchList
        cities={s.offices}
        owned={s.bank.branches}
        cost={BANK_BRANCH}
        daily={(c) => bankBranchDaily(s, c)}
        onOpen={(c) => store.act((x) => openBankBranch(x, c))}
      />
    </div>
  );
}

function BranchList({
  cities,
  owned,
  cost,
  daily,
  onOpen,
}: {
  cities: string[];
  owned: string[];
  cost: number;
  daily: (c: string) => number;
  onOpen: (c: string) => void;
}) {
  const s = useGame().state!;
  return (
    <div className="stack">
      <span className="eyebrow">Şube aç · {tlShort(cost)}</span>
      <div className="city-list">
        {cities.map((c) => {
          const has = owned.includes(c);
          return (
            <button key={c} className="city-opt" disabled={has || s.money < cost} onClick={() => onOpen(c)}>
              <span style={{ fontWeight: 700 }}>{nodeName(c)}</span>
              <span className={has ? 'good' : 'num'}>{has ? '✓' : tlShort(cost)}</span>
              <small>Günlük ≈ {tlShort(daily(c))}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function ClubSheet() {
  const s = useGame().state!;
  const [city, setCity] = useState(s.offices[0]);
  const c = s.club;
  if (!c)
    return (
      <div className="stack" style={{ maxWidth: 560 }}>
        <p className="muted" style={{ margin: 0 }}>
          {clubName(s)} adıyla bir 3. Lig kulübü satın al. Her hafta maç oynanır, 8 maçlık sezon sonunda 16 puan alırsan lig atlarsın. Kulübün şehrine giden
          hatlarda talep artar, yükselince firmanın itibarı da yükselir.
        </p>
        <div className="seg" role="group" aria-label="Kulüp şehri">
          {s.offices.map((o) => (
            <button key={o} aria-pressed={city === o} onClick={() => setCity(o)}>
              {nodeName(o)}
            </button>
          ))}
        </div>
        <button className="btn primary" disabled={s.money < CLUB_COST} onClick={() => store.act((x) => buyClub(x, city), 'Kulüp senin!')}>
          Kulübü satın al · {tlShort(CLUB_COST)}
        </button>
        {s.money < CLUB_COST && <small className="muted">Kasada {tlShort(CLUB_COST - s.money)} eksik.</small>}
      </div>
    );
  const L = LEAGUES[c.tier];
  const cap = powerCap(c);
  const nextMatch = 7 - (s.day % 7);
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <Stat label="Lig" value={L.name} />
          <Stat label="Sezon" value={`${c.season}. · ${c.played}/8 maç`} />
          <Stat label="Puan" value={`${c.points} (${c.wins}G ${c.draws}B)`} />
        </div>
        <div className="stack" style={{ gap: 4 }}>
          <div className="spread">
            <span className="eyebrow">Kadro gücü</span>
            <small className="muted">
              Ligin ortalaması {L.rivalPower} · tavan {cap}
            </small>
          </div>
          <div className="bar" style={{ height: 10, position: 'relative' }}>
            <i style={{ width: `${c.power}%`, background: c.power >= L.rivalPower ? 'var(--good)' : 'var(--accent)' }} />
          </div>
          <b className="num">{c.power}</b>
        </div>
        <small className="muted">
          Sonraki maç {nextMatch} gün sonra · günlük gider {tlShort(clubDailyCost(c))} · lig atlamak için 16 puan
        </small>
        <ul className="log">
          {c.results.slice(0, 4).map((r, i) => (
            <li key={i}>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="stack">
        <span className="eyebrow">Transfer</span>
        {TRANSFERS.map((t) => {
          const cost = transferCost(s, t.id);
          return (
            <div key={t.id} className="upgrade">
              <span>
                {t.name}
                <small className="muted"> · güç +{t.power}</small>
              </span>
              <button className="btn sm" disabled={s.money < cost || c.power >= cap} onClick={() => store.act((x) => clubTransfer(x, t.id))}>
                {tlShort(cost)}
              </button>
            </div>
          );
        })}
        <span className="eyebrow">Stadyum</span>
        <div className="upgrade">
          <span>
            Seviye {c.stadium}/5
            <small className="muted"> · iç saha bilet geliri artar</small>
          </span>
          {c.stadium < 5 ? (
            <button className="btn sm" disabled={s.money < stadiumCost(c)} onClick={() => store.act((x) => upgradeStadium(x))}>
              {tlShort(stadiumCost(c))}
            </button>
          ) : (
            <span className="good">✓</span>
          )}
        </div>
      </div>
    </div>
  );
}

function TaxiSheet() {
  const s = useGame().state!;
  if (!s.taxi.open)
    return (
      <SetupCard
        text="Taksi şirketini kur, sonra terminalin olan ilçelere durak aç. Her durak 3 sarı taksiyle başlar, 12'ye kadar büyür. Taksi geliri ilçenin kalabalığına ve sınıfına bağlı."
        cost={TAXI_SETUP}
        label="Taksi şirketini kur"
        onBuy={() => store.act((x) => openTaxi(x), 'Taksi şirketi kuruldu')}
      />
    );
  const free = s.offices.filter((o) => o.startsWith('d-') && !s.taxi.stands.some((x) => x.district === o));
  return (
    <div className="two-col">
      <div className="stack">
        <div className="stats">
          <Stat label="Dün" value={signed(s.sectorPrev.taksi ?? 0)} good />
          <Stat label="Toplam" value={tlShort(s.sectorTotal.taksi ?? 0)} />
          <Stat label="Taksi" value={String(s.taxi.stands.reduce((n, x) => n + x.cars, 0))} />
        </div>
        {s.taxi.stands.length === 0 && <small className="muted">Henüz durak yok. Sağdan bir ilçe seç.</small>}
        {s.taxi.stands.map((st) => (
          <div className="upgrade" key={st.district}>
            <span>
              <b>{nodeName(st.district)}</b> · {st.cars}/{TAXI_MAX} taksi
              <small className="muted" style={{ display: 'block' }}>
                Taksi başı günde {tlShort(taxiCarDaily(s, st.district))}
              </small>
            </span>
            <button className="btn sm" disabled={st.cars >= TAXI_MAX || s.money < TAXI_CAR} onClick={() => store.act((x) => addTaxi(x, st.district))}>
              +1 taksi · {tlShort(TAXI_CAR)}
            </button>
          </div>
        ))}
      </div>
      <div className="stack">
        <span className="eyebrow">Yeni durak · 3 taksi dahil</span>
        {free.length === 0 && <small className="muted">Terminalin olan her ilçede durağın var. Haritadan yeni ilçe aç.</small>}
        <div className="city-list">
          {free.map((d) => {
            const tier = Number(node(d).tier);
            const cost = TAXI_STAND[tier];
            return (
              <button key={d} className="city-opt" disabled={s.money < cost} onClick={() => store.act((x) => openTaxiStand(x, d), 'Durak açıldı')}>
                <span style={{ fontWeight: 700 }}>{nodeName(d)}</span>
                <span className="num">{tlShort(cost)}</span>
                <small style={{ color: TIERS[tier].color }}>{TIERS[tier].name}</small>
                <small>Günde ≈ {tlShort(taxiCarDaily(s, d) * 3)}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function SchoolSheet() {
  const s = useGame().state!;
  const [sel, setSel] = useState(s.edu.schools[0]?.id ?? '');
  if (!s.edu.open)
    return (
      <SetupCard
        text="Eğitim şirketini kur, ilçelere kampüs aç. Öğrenci sayısı başarı oranına ve ilçenin kalabalığına göre artar; lüks ilçede ücret yüksek. Okul servislerini şehir otobüslerin taşır, ek gelir getirir."
        cost={SCHOOL_SETUP}
        label="Eğitim şirketini kur"
        onBuy={() => store.act((x) => openEdu(x), 'Kolej kuruldu')}
      />
    );
  const sc = s.edu.schools.find((x) => x.id === sel) ?? s.edu.schools[0];
  const free = s.offices.filter((o) => o.startsWith('d-') && !s.edu.schools.some((x) => x.district === o));
  return (
    <div className="two-col">
      <div className="stack">
        {sc ? (
          <>
            <div className="chips">
              {s.edu.schools.map((x) => (
                <button key={x.id} className="btn sm" aria-pressed={x.id === sc.id} onClick={() => setSel(x.id)}>
                  {nodeName(x.district)}
                </button>
              ))}
            </div>
            <div className="stats">
              <Stat label="Öğrenci" value={`${sc.students.toLocaleString('tr-TR')} / ${sc.cap.toLocaleString('tr-TR')}`} />
              <Stat label="Başarı" value={`%${Math.round(sc.success)}`} />
              <Stat label="Günlük" value={signed(schoolDaily(s, sc))} good />
            </div>
            <div className="bar">
              <i style={{ width: `${(sc.students / sc.cap) * 100}%` }} />
            </div>
            <small className="muted">
              Yıllık ücret {tlShort(SCHOOL_FEE[Number(node(sc.district).tier)])} · servis geliri günde {tlShort(sc.students * 25)}
            </small>
            {SCHOOL_UPGRADES.map((u) => {
              const has = sc.upgrades.includes(u.id);
              return (
                <div key={u.id} className={`upgrade ${has ? 'done' : ''}`}>
                  <span>
                    {u.name}
                    <small className="muted"> · başarı +{u.success}</small>
                  </span>
                  {has ? (
                    <span className="good">✓</span>
                  ) : (
                    <button className="btn sm" disabled={s.money < u.cost} onClick={() => store.act((x) => upgradeSchool(x, sc.id, u.id))}>
                      {tlShort(u.cost)}
                    </button>
                  )}
                </div>
              );
            })}
            <button className="btn primary" disabled={sc.cap >= 4000 || s.money < schoolGrowCost(sc)} onClick={() => store.act((x) => growSchool(x, sc.id), 'Kampüs büyüdü')}>
              Büyüt +500 öğrenci · {tlShort(schoolGrowCost(sc))}
            </button>
          </>
        ) : (
          <small className="muted">Henüz kampüs yok. Sağdan bir ilçe seç.</small>
        )}
      </div>
      <div className="stack">
        <span className="eyebrow">Yeni kampüs</span>
        {free.length === 0 && <small className="muted">Terminalin olan her ilçede kampüsün var.</small>}
        <div className="city-list">
          {free.map((d) => {
            const tier = Number(node(d).tier);
            return (
              <button key={d} className="city-opt" disabled={s.money < SCHOOL_COST[tier]} onClick={() => store.act((x) => openSchool(x, d), 'Kampüs açıldı')}>
                <span style={{ fontWeight: 700 }}>{nodeName(d)}</span>
                <span className="num">{tlShort(SCHOOL_COST[tier])}</span>
                <small style={{ color: TIERS[tier].color }}>{TIERS[tier].name}</small>
                <small>Yıllık ücret {tlShort(SCHOOL_FEE[tier])}</small>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, good }: { label: string; value: string; good?: boolean }) {
  return (
    <div className="stat">
      <span className="eyebrow">{label}</span>
      <b className={good ? (value.startsWith('−') ? 'bad' : 'good') : ''}>{value}</b>
    </div>
  );
}

const ICON_COLORS: Record<string, string> = {
  istasyon: '#ff6a3d',
  kargo: '#f6b73c',
  banka: '#6aa8ff',
  kulup: '#3fd49a',
  tesis: '#c38cff',
  parti: '#8e98b3',
  taksi: '#f6c90e',
  okul: '#8ab4ff',
};

function SectorIcon({ id }: { id: string }) {
  const c = ICON_COLORS[id] ?? '#8e98b3';
  const paths: Record<string, ReactNode> = {
    istasyon: <path d="M6 20V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14M5 20h12M8 9h6M16 10l2.5 2v5a1.5 1.5 0 0 0 3 0V9l-2-2" />,
    kargo: <path d="M4 8l8-4 8 4v8l-8 4-8-4V8Zm0 0 8 4 8-4M12 12v8" />,
    banka: <path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />,
    kulup: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="m12 7 3 2.2-1.1 3.6h-3.8L9 9.2 12 7Zm0 0V4M15 9.2l3.5-1M13.9 12.8 16 16M10.1 12.8 8 16M9 9.2 5.5 8.2" />
      </>
    ),
    tesis: <path d="M4 20V10l8-6 8 6v10M9 20v-5h6v5M8 11h2M14 11h2" />,
    parti: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
    taksi: <path d="M5 16V11l2-5h10l2 5v5M5 16h14M5 16v2M19 16v2M9 4h6M7.5 13h.01M16.5 13h.01" />,
    okul: <path d="M2 9l10-5 10 5-10 5L2 9zm4 2v5c2 2 10 2 12 0v-5M22 9v6" />,
  };
  return (
    <span className="sector-icon" style={{ color: c, background: `color-mix(in srgb, ${c} 16%, transparent)` }}>
      <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {paths[id]}
      </svg>
    </span>
  );
}

