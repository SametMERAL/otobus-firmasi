import { STOCKS } from '../game/data';
import {
  buyGold,
  buyStock,
  creditLimit,
  debt,
  loanRate,
  overdraftLimit,
  payoffLoan,
  sellGold,
  sellStock,
  takeLoan,
} from '../game/engine';
import { signed, tl, tlShort } from '../game/format';
import { store, useGame } from '../game/store';
import { Spark } from './common';

export function Market() {
  const s = useGame().state!;
  const limit = creditLimit(s);
  const rate = loanRate(s);
  const loanOpts = [500_000, 2_000_000, 10_000_000, 50_000_000, 250_000_000].filter((x) => x < limit);
  if (limit >= 100_000) loanOpts.push(limit);
  const g = s.gold;
  const goldValue = g.grams * g.price;
  const goldChange = g.hist.length > 1 ? g.price / g.hist[g.hist.length - 2] - 1 : 0;

  return (
    <div className="stack">
      <div className="grid">
        <section className="panel stack">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <h2>Anadolu Kalkınma Bankası</h2>
            <span className={`tag ${s.creditScore >= 700 ? 'good' : s.creditScore < 500 ? 'bad' : ''}`}>Kredi notu {s.creditScore}</span>
          </div>
          <div className="stats">
            <div className="stat">
              <span className="eyebrow">Limit</span>
              <b>{tlShort(limit)}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Faiz · 30 gün</span>
              <b>%{(rate * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Toplam borç</span>
              <b className={debt(s) ? 'bad' : ''}>{tlShort(debt(s))}</b>
            </div>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            {loanOpts.map((a) => (
              <button key={a} className="btn sm" disabled={a > limit} onClick={() => store.act((st) => takeLoan(st, a), `${tlShort(a)} kasada`)}>
                {tlShort(a)} çek
              </button>
            ))}
          </div>
          {s.loans.map((l) => (
            <div className="upgrade" key={l.id}>
              <span>
                {tlShort(l.principal)} kredi
                <small className="muted" style={{ display: 'block' }}>
                  Günlük taksit {tlShort(l.daily)} · {l.daysLeft} gün kaldı
                </small>
              </span>
              <button className="btn sm" onClick={() => store.act((st) => payoffLoan(st, l.id), 'Kredi kapandı')}>
                Erken kapat · {tlShort(l.daily * l.daysLeft * 0.97)}
              </button>
            </div>
          ))}
          <small className="muted">
            Taksitler her gün otomatik ödenir. Kasa eksiye düşerse günlük %0,3 faiz işler ve not düşer. {tlShort(overdraftLimit(s))} altına 3 gün kalırsan banka bir
            otobüsüne haciz koyar.
          </small>
        </section>

        <section className="panel stack">
          <div className="panel-head" style={{ marginBottom: 0 }}>
            <h2>Gram altın</h2>
            <span className={goldChange >= 0 ? 'good' : 'bad'}>
              {goldChange >= 0 ? '▲' : '▼'} %{Math.abs(goldChange * 100).toLocaleString('tr-TR', { maximumFractionDigits: 1 })}
            </span>
          </div>
          <div className="spread">
            <div className="stat">
              <span className="eyebrow">Gram fiyatı</span>
              <b>{tl(g.price)}</b>
            </div>
            <Spark values={g.hist} w={160} h={40} />
          </div>
          <div className="stats">
            <div className="stat">
              <span className="eyebrow">Kasada</span>
              <b>{g.grams.toLocaleString('tr-TR')} gr</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Değeri</span>
              <b>{tlShort(goldValue)}</b>
            </div>
            <div className="stat">
              <span className="eyebrow">Kâr / zarar</span>
              <b className={goldValue - g.cost >= 0 ? 'good' : 'bad'}>{g.grams ? signed(goldValue - g.cost) : '—'}</b>
            </div>
          </div>
          <div className="row wrap" style={{ gap: 6 }}>
            {[10, 100, 1000].map((x) => (
              <button key={x} className="btn sm" disabled={s.money < x * g.price * 1.01} onClick={() => store.act((st) => buyGold(st, x))}>
                {x} gr al
              </button>
            ))}
            <button className="btn sm ghost" disabled={!g.grams} onClick={() => store.act((st) => sellGold(st, Math.ceil(st.gold.grams / 2)))}>
              Yarısını sat
            </button>
            <button className="btn sm ghost" disabled={!g.grams} onClick={() => store.act((st) => sellGold(st, st.gold.grams))}>
              Hepsini sat
            </button>
          </div>
          <small className="muted">Alış ve satışta %1 makas var. Fiyat her oyun günü değişir.</small>
        </section>
      </div>

      <section className="panel">
        <div className="panel-head">
          <h2>Borsa</h2>
          <span className="muted">Kasa {tlShort(s.money)}</span>
        </div>
        <div className="stock-list">
          {s.stocks.map((h) => {
            const def = STOCKS.find((x) => x.id === h.id)!;
            const ch = h.hist.length > 1 ? h.price / h.hist[h.hist.length - 2] - 1 : 0;
            const val = h.shares * h.price;
            return (
              <div className="stock" key={h.id}>
                <div style={{ minWidth: 0 }}>
                  <b>{h.id}</b>
                  <small className="muted" style={{ display: 'block' }}>
                    {def.name}
                  </small>
                </div>
                <Spark values={h.hist} w={90} h={28} />
                <div style={{ textAlign: 'right' }}>
                  <b className="num">{h.price.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₺</b>
                  <small className={ch >= 0 ? 'good' : 'bad'} style={{ display: 'block' }}>
                    {ch >= 0 ? '▲' : '▼'} %{Math.abs(ch * 100).toFixed(1)}
                  </small>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <small className="muted">{h.shares ? `${h.shares.toLocaleString('tr-TR')} lot · ${tlShort(val)}` : 'Elinde yok'}</small>
                  {h.shares > 0 && (
                    <small className={val - h.cost >= 0 ? 'good' : 'bad'} style={{ display: 'block' }}>
                      {signed(val - h.cost)}
                    </small>
                  )}
                </div>
                <div className="row" style={{ gap: 4, justifyContent: 'flex-end' }}>
                  <button className="btn sm" disabled={s.money < h.price} onClick={() => store.act((st) => buyStock(st, h.id, Math.max(h.price, st.money * 0.1)))}>
                    Al %10
                  </button>
                  <button className="btn sm ghost" disabled={!h.shares} onClick={() => store.act((st) => sellStock(st, h.id, 1))}>
                    Sat
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <small className="muted">"Al %10" kasanın onda biriyle o hisseden alır. Şirketler hayalidir.</small>
      </section>
    </div>
  );
}
