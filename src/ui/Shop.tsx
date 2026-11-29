import { Jeton } from './common';
import { useGame } from '../game/store';

const ITEMS = [
  { title: 'Şehir aç', price: '₺9,99', text: 'İstediğin bir şehri oyun parası beklemeden hemen aç.' },
  { title: 'Gece Seferi', price: '₺129,99', text: 'Uygulama kapalıyken 8 saatin tamamı işlenir (normalde 30 dk, %50 verim).' },
  { title: 'Reklamsız oyun', price: '₺149,99', text: 'Tek seferlik. Ödüllü reklamlar yerine ödülü anında alırsın.' },
  { title: '2x hız · 30 dk', price: '₺14,99', text: 'Zaman iki kat aksın. Süreler üst üste eklenir.' },
  { title: 'Başlangıç paketi', price: '₺49,99', text: '2 Şehir Otobüsü + 2 M ₺ + 30 jeton. Hesap başına bir kez.' },
];
const JETON = [
  { n: 50, price: '₺29,99' },
  { n: 150, price: '₺79,99', tag: 'En popüler' },
  { n: 400, price: '₺179,99', tag: 'En avantajlı' },
];

export function Shop({ onAd }: { onAd: () => void }) {
  const s = useGame().state!;
  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Mağaza</h2>
        <span className="row" style={{ gap: 8 }}>
          <Jeton n={s.jeton} />
          <span className="tag accent">Prototip</span>
        </span>
      </div>
      <p className="muted" style={{ margin: 0, maxWidth: '65ch' }}>
        Bu prototipte gerçek ödeme yok; fiyatlar taslak. Jeton, otobüsü fabrikadan hemen teslim almaya yarar. Reklamlar sadece sen istediğinde çıkar.
      </p>
      <div className="grid">
        <article className="panel shop-card">
          <h3 style={{ fontSize: 22 }}>Ödüllü reklam</h3>
          <p className="muted" style={{ margin: 0 }}>
            İzle, 10 dakika 2x hız kazan.
          </p>
          <button className="btn primary" onClick={onAd}>
            Reklam izle
          </button>
        </article>
        {JETON.map((j) => (
          <article className="panel shop-card" key={j.n}>
            <div className="spread">
              <h3 style={{ fontSize: 22 }}>
                <Jeton n={j.n} />
              </h3>
              {j.tag && <span className="tag good">{j.tag}</span>}
            </div>
            <span className="price-tag">{j.price}</span>
            <button className="btn" disabled>
              Mağaza sürümünde
            </button>
          </article>
        ))}
        {ITEMS.map((x) => (
          <article className="panel shop-card" key={x.title}>
            <div className="spread">
              <h3 style={{ fontSize: 22 }}>{x.title}</h3>
              <span className="price-tag">{x.price}</span>
            </div>
            <p className="muted" style={{ margin: 0 }}>
              {x.text}
            </p>
            <button className="btn" disabled>
              Mağaza sürümünde
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
