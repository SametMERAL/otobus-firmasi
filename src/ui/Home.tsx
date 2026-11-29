import { useState } from 'react';
import { COUNTRY, MODEL } from '../game/data';
import {
  acceptOffer,
  adBoostOffer,
  claimGoal,
  debt,
  firmValue,
  GOALS,
  haggle,
  idleBuses,
  lastNet,
  nodeName,
  now,
  rejectOffer,
  tripHours,
} from '../game/engine';
import { clock, mmss, signed, tlShort } from '../game/format';
import { store, useGame } from '../game/store';
import { Jeton } from './common';

type AdFn = (label: string, done: () => void) => void;

export function Home({ go, watchAd, onBoost, onBonus }: { go: (t: string) => void; watchAd: AdFn; onBoost: () => void; onBonus: () => void }) {
  const s = useGame().state!;
  const value = firmValue(s);
  const net = lastNet(s);
  const todayNet = s.today.revenue - s.today.cost;
  const ms = Date.now();
  const openGoals = GOALS.filter((x) => !s.claimedGoals.includes(x.id)).slice(0, 4);
  const t = now(s);

  const running = s.buses
    .filter((b) => b.routeId && !b.charterId && b.delivered)
    .map((b) => {
      const r = s.routes.find((x) => x.id === b.routeId)!;
      const dur = tripHours(r, MODEL[b.model].speed);
      const from = b.dir === 0 ? r.a : r.b;
      const to = b.dir === 0 ? r.b : r.a;
      return { b, from, to, frac: b.progress / dur, eta: (s.hour + dur - b.progress) % 24, left: dur - b.progress };
    })
    .sort((x, y) => x.left - y.left);

  return (
    <div className="stack">
      <div className="grid">
        <section className="panel stack" aria-label="Kasa">
          <div className="spread">
            <span className="eyebrow">Kasa</span>
            <span className="row" style={{ gap: 6 }}>
              {s.festivalDays > 0 && <span className="tag good">Bayram · talep +%60</span>}
              {s.mods.viral > 0 && <span className="tag good">Viral · talep +%20</span>}
              {s.mods.fuelUp > 0 && <span className="tag bad">Mazot zamlı</span>}
            </span>
          </div>
          <div className="hero-kasa">
            <b className={s.money < 0 ? 'bad' : ''}>{tlShort(s.money)}</b>
          </div>
          <div className="stats">
            <div className="stat">
              <span className="eyebrow">Dün net</span>
              <b className={net >= 0 ? 'good' : 'bad'}>{signed(net)}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Bugün</span>
              <b className={todayNet >= 0 ? 'good' : 'bad'}>{signed(todayNet)}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Firma değeri</span>
              <b>{tlShort(value)}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Borç</span>
              <b className={debt(s) ? 'bad' : ''}>{debt(s) ? tlShort(debt(s)) : '—'}</b>
            </div>
          </div>
          {s.countries.length > 0 && (
            <div className="row wrap" style={{ gap: 8 }}>
              {s.countries.map((c) => (
                <span key={c} className="chip">
                  {COUNTRY[c].name} {tlShort(s.wallets[c] ?? 0, COUNTRY[c].cur)}
                </span>
              ))}
            </div>
          )}
          <NetChart />
        </section>

        <section className="board" aria-label="Varış panosu">
          <div className="board-head">
            <span>Varış panosu</span>
            <span className="num">{clock(s.hour)}</span>
          </div>
          {running.length === 0 && (
            <p style={{ color: '#9aa2b8', fontSize: 14 }}>Yolda otobüs yok. Haritadan ikinci ilçende terminal aç, hat ruhsatı al, midibüsünü hatta çıkar.</p>
          )}
          {running.slice(0, 6).map(({ b, from, to, frac, eta }) => (
            <div className="board-row" key={b.id}>
              <span className="t">{clock(eta)}</span>
              <span className="dest">
                {nodeName(from)} → {nodeName(to)}
                <small>
                  {b.plate} · {MODEL[b.model].name}
                </small>
                <div className="bar">
                  <i style={{ width: `${Math.min(100, frac * 100)}%` }} />
                </div>
              </span>
              <span className="st">YOLDA</span>
            </div>
          ))}
          {running.length > 6 && <p style={{ color: '#7d849b', fontSize: 13, margin: '6px 0' }}>+{running.length - 6} otobüs daha yolda</p>}
        </section>
      </div>

      <div className="grid">
        <section className="panel stack">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <h2>Kiralama talepleri</h2>
            <span className="muted">{idleBuses(s).length} otobüs garajda</span>
          </div>
          {s.offers.length === 0 && s.charters.length === 0 && <small className="muted">Şu an talep yok. Yeni müşteriler gün içinde arar.</small>}
          {s.charters.map((c) => (
            <div className="offer running" key={c.id}>
              <div className="spread">
                <b>{c.client}</b>
                <span className="tag good">Yolda · {Math.max(0, Math.ceil((c.endAt - t) / 24 * 10) / 10)} gün</span>
              </div>
              <small className="muted">
                {c.busIds.length} otobüs · bitince {tlShort(c.price)}
              </small>
            </div>
          ))}
          {s.offers.map((o) => (
            <OfferCard key={o.id} id={o.id} watchAd={watchAd} />
          ))}
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Hedefler</h2>
            <span className="muted">
              {s.claimedGoals.length}/{GOALS.length}
            </span>
          </div>
          {openGoals.length === 0 && <p className="muted">Tüm hedefler tamam!</p>}
          {openGoals.map((goal) => {
            const done = goal.done(s);
            return (
              <div className="goal" key={goal.id}>
                <div>
                  <div style={{ fontWeight: 600 }}>{goal.title}</div>
                  <small className="good">
                    {tlShort(goal.reward)}
                    {goal.jeton ? ` + ${goal.jeton} jeton` : ''}
                  </small>
                </div>
                <button className={`btn sm ${done ? 'primary' : 'ghost'}`} disabled={!done} onClick={() => store.act((st) => claimGoal(st, goal.id))}>
                  {done ? 'Ödülü al' : 'Devam'}
                </button>
              </div>
            );
          })}
        </section>

        <section className="panel stack">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <h2>Bugün</h2>
            <Jeton n={s.jeton} />
          </div>
          <div className="spread">
            <div>
              <div style={{ fontWeight: 600 }}>2x hız</div>
              <small className="muted">{ms < s.boostUntil ? `Aktif · ${mmss(s.boostUntil - ms)} kaldı` : 'Reklam izle, 10 dakika zaman 2 kat aksın.'}</small>
            </div>
            <button className="btn sm primary" onClick={onBoost}>
              Reklam izle
            </button>
          </div>
          <div className="spread">
            <div>
              <div style={{ fontWeight: 600 }}>Patron bonusu</div>
              <small className="muted">{ms < s.bonusReadyAt ? `${mmss(s.bonusReadyAt - ms)} sonra hazır` : 'Dünkü kârının yarısı kadar nakit.'}</small>
            </div>
            <button className="btn sm" disabled={ms < s.bonusReadyAt} onClick={onBonus}>
              Reklam izle
            </button>
          </div>
          <button className="btn ghost" onClick={() => go('market')}>
            Kredi, altın, borsa →
          </button>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Telsiz</h2>
          <span className="muted">Gün {s.day}</span>
        </div>
        <ul className="log">
          {s.log.slice(0, 8).map((l) => (
            <li key={l.id} className={l.tone}>
              <span>
                <small className="muted">G{l.day} · </small>
                {l.text}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function OfferCard({ id, watchAd }: { id: string; watchAd: AdFn }) {
  const s = useGame().state!;
  const [note, setNote] = useState('');
  const o = s.offers.find((x) => x.id === id);
  if (!o) return null;
  const left = Math.max(0, o.expiresAt - now(s));
  const doHaggle = (pct: number) => {
    const res = store.act((st) => haggle(st, id, pct));
    if (res && res.ok && 'outcome' in res) {
      setNote(res.outcome === 'yes' ? 'Müşteri: "Tamam, anlaştık."' : res.outcome === 'final' ? 'Müşteri: "Son sözüm bu, daha fazla olmaz."' : '');
    }
  };
  return (
    <div className="offer">
      <div className="spread">
        <b>{o.client}</b>
        <span className="price-tag">{tlShort(o.price)}</span>
      </div>
      <small className="muted">
        {o.text} · {o.days} gün · {Math.ceil(left)} saat içinde cevap bekliyor
      </small>
      {note && <small className="good">{note}</small>}
      <div className="row wrap" style={{ gap: 6 }}>
        <button className="btn sm primary" onClick={() => store.act((st) => acceptOffer(st, id), 'İş kabul edildi')}>
          Kabul
        </button>
        {!o.firm && (
          <>
            <button className="btn sm" onClick={() => doHaggle(0.1)}>
              +%10 iste
            </button>
            <button className="btn sm" onClick={() => doHaggle(0.25)}>
              +%25 iste
            </button>
          </>
        )}
        {!o.adBoost && (
          <button className="btn sm ghost" onClick={() => watchAd('Teklif +%10', () => store.act((st) => adBoostOffer(st, id), 'Teklif %10 arttı'))}>
            Reklam · +%10
          </button>
        )}
        <button className="btn sm ghost" onClick={() => store.act((st) => rejectOffer(st, id))}>
          Reddet
        </button>
      </div>
    </div>
  );
}

function NetChart() {
  const s = useGame().state!;
  const days = s.history.slice(-14);
  if (days.length < 2) return <p className="muted" style={{ fontSize: 13, margin: 0 }}>Günlük kâr grafiği ilk günler bitince burada çizilecek.</p>;
  const W = 320;
  const H = 80;
  const pad = 18;
  const vals = days.map((d) => d.revenue - d.cost);
  const max = Math.max(1, ...vals.map(Math.abs));
  const zero = H / 2;
  const bw = (W - pad) / days.length;
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H + 14}`} width="100%" role="img" aria-label="Son günlerin net kârı">
      <line x1={pad} x2={W} y1={zero} y2={zero} stroke="var(--line)" />
      <text x={0} y={zero + 3}>0</text>
      {vals.map((v, i) => {
        const h = (Math.abs(v) / max) * (H / 2 - 4);
        return (
          <rect
            key={days[i].day}
            x={pad + i * bw + 2}
            width={Math.max(2, bw - 4)}
            y={v >= 0 ? zero - h : zero}
            height={Math.max(1, h)}
            rx={2}
            fill={v >= 0 ? 'var(--good)' : 'var(--bad)'}
            opacity={i === vals.length - 1 ? 1 : 0.6}
          />
        );
      })}
      <text x={pad} y={H + 12}>
        G{days[0].day}
      </text>
      <text x={W} y={H + 12} textAnchor="end">
        G{days[days.length - 1].day}
      </text>
    </svg>
  );
}
