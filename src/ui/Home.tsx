import { CITY, MODEL } from '../game/data';
import { claimGoal, firmValue, GOALS, lastNet, tripHours } from '../game/engine';
import { clock, mmss, signed, tlShort } from '../game/format';
import { useGame } from '../game/store';

export function Home({ go, onAd }: { go: (t: string) => void; onAd: (kind: 'boost' | 'bonus') => void }) {
  const g = useGame();
  const s = g.state!;
  const value = firmValue(s);
  const net = lastNet(s);
  const todayNet = s.today.revenue - s.today.cost;
  const now = Date.now();
  const openGoals = GOALS.filter((x) => !s.claimedGoals.includes(x.id)).slice(0, 4);

  const running = s.buses
    .filter((b) => b.routeId)
    .map((b) => {
      const r = s.routes.find((x) => x.id === b.routeId)!;
      const dur = tripHours(r.dist, MODEL[b.model].speed);
      const from = b.dir === 0 ? r.a : r.b;
      const to = b.dir === 0 ? r.b : r.a;
      const left = dur - b.progress;
      const eta = (s.hour + left) % 24;
      return { b, from, to, frac: b.progress / dur, eta, left };
    })
    .sort((x, y) => x.left - y.left);

  return (
    <div className="stack">
      <div className="grid">
        <section className="panel stack" aria-label="Kasa">
          <div className="spread">
            <span className="eyebrow">Kasa</span>
            {s.festivalDays > 0 && <span className="tag good">Bayram · talep +%60</span>}
          </div>
          <div className="hero-kasa">
            <b>{tlShort(s.money)}</b>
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
              <span className="eyebrow">İtibar</span>
              <b>{Math.round(s.reputation)}/100</b>
              <div className="bar">
                <i style={{ width: `${s.reputation}%` }} />
              </div>
            </div>
          </div>
          <NetChart />
        </section>

        <section className="board" aria-label="Kalkış panosu">
          <div className="board-head">
            <span>Varış panosu</span>
            <span className="num">{clock(s.hour)}</span>
          </div>
          {running.length === 0 && (
            <p style={{ color: '#9aa2b8', fontSize: 14 }}>
              Yolda otobüs yok. Haritadan ikinci bir şehirde yazıhane aç, hat ruhsatı al ve otobüsünü hatta çıkar.
            </p>
          )}
          {running.slice(0, 7).map(({ b, from, to, frac, eta }) => (
            <div className="board-row" key={b.id}>
              <span className="t">{clock(eta)}</span>
              <span className="dest">
                {CITY[from].name} → {CITY[to].name}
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
          {running.length > 7 && (
            <p className="muted" style={{ fontSize: 13, margin: '6px 0' }}>
              +{running.length - 7} otobüs daha yolda
            </p>
          )}
        </section>
      </div>

      <div className="grid">
        <section className="panel">
          <div className="panel-head">
            <h2>Hedefler</h2>
            <span className="muted">
              {s.claimedGoals.length}/{GOALS.length}
            </span>
          </div>
          {openGoals.length === 0 && <p className="muted">Tüm hedefler tamam. Sırada siyaset var…</p>}
          {openGoals.map((goal) => {
            const done = goal.done(s);
            return (
              <div className="goal" key={goal.id}>
                <div>
                  <div style={{ fontWeight: 600 }}>{goal.title}</div>
                  <small className="good">Ödül {tlShort(goal.reward)}</small>
                </div>
                <button
                  className={`btn sm ${done ? 'primary' : 'ghost'}`}
                  disabled={!done}
                  onClick={() => g.act((st) => claimGoal(st, goal.id), `+${tlShort(goal.reward)}`)}
                >
                  {done ? 'Ödülü al' : 'Devam'}
                </button>
              </div>
            );
          })}
        </section>

        <section className="panel stack">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <h2>Bugün</h2>
          </div>
          <div className="spread">
            <div>
              <div style={{ fontWeight: 600 }}>2x hız</div>
              <small className="muted">
                {now < s.boostUntil ? `Aktif · ${mmss(s.boostUntil - now)} kaldı` : 'Reklam izle, 10 dakika boyunca zaman 2 kat aksın.'}
              </small>
            </div>
            <button className="btn sm primary" onClick={() => onAd('boost')}>
              Reklam izle
            </button>
          </div>
          <div className="spread">
            <div>
              <div style={{ fontWeight: 600 }}>Patron bonusu</div>
              <small className="muted">
                {now < s.bonusReadyAt ? `${mmss(s.bonusReadyAt - now)} sonra hazır` : 'Dünkü kârının yarısı kadar nakit.'}
              </small>
            </div>
            <button className="btn sm" disabled={now < s.bonusReadyAt} onClick={() => onAd('bonus')}>
              Reklam izle
            </button>
          </div>
          <button className="btn ghost" onClick={() => go('map')}>
            Haritayı aç →
          </button>
        </section>

        <section className="panel">
          <div className="panel-head">
            <h2>Telsiz</h2>
            <span className="muted">Gün {s.day}</span>
          </div>
          <ul className="log">
            {s.log.slice(0, 7).map((l) => (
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
    </div>
  );
}

function NetChart() {
  const s = useGame().state!;
  const days = s.history.slice(-14);
  if (days.length < 2) {
    return <p className="muted" style={{ fontSize: 13, margin: 0 }}>Günlük kâr grafiği ilk günler bitince burada çizilecek.</p>;
  }
  const W = 320;
  const H = 90;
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
      <text x={pad} y={H + 12}>G{days[0].day}</text>
      <text x={W} y={H + 12} textAnchor="end">
        G{days[days.length - 1].day}
      </text>
    </svg>
  );
}
