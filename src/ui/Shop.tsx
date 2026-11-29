import { useGame } from '../game/store';

const ITEMS = [
  { title: 'Reklamsız oyun', price: '₺149,99', text: 'Tek seferlik. Ödüllü reklamlar yerine anında ödül alırsın.' },
  { title: 'Gece Seferi', price: '₺129,99', text: 'Uygulama kapalıyken 8 saatin tamamı işlenir (normalde 30 dk, %50 verim).' },
  { title: '2x hız · 30 dk', price: '₺14,99', text: 'Zaman iki kat aksın. Süreler üst üste eklenir.' },
  { title: 'Başlangıç paketi', price: '₺49,99', text: '1 Yolcu Pro otobüs + 5 M ₺. Hesap başına bir kez.' },
];

export function Shop({ onAd }: { onAd: (kind: 'boost' | 'bonus') => void }) {
  useGame();
  return (
    <div className="stack">
      <div className="spread">
        <h2 style={{ fontSize: 24 }}>Mağaza</h2>
        <span className="tag accent">Prototip</span>
      </div>
      <p className="muted" style={{ margin: 0, maxWidth: '65ch' }}>
        Bu prototipte gerçek ödeme yok. Fiyatlar taslak; App Store ve Google Play sürümünde bağlanacak. Reklamlar sadece sen
        istediğinde çıkar.
      </p>
      <div className="grid">
        <article className="panel shop-card">
          <h3 style={{ fontSize: 22 }}>Ödüllü reklam</h3>
          <p className="muted" style={{ margin: 0 }}>
            İzle, 10 dakika 2x hız kazan. Prototipte sahte bir reklam gösterilir.
          </p>
          <button className="btn primary" onClick={() => onAd('boost')}>
            Reklam izle
          </button>
        </article>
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
              Mağaza sürümünde açılacak
            </button>
          </article>
        ))}
      </div>
    </div>
  );
}
