# Otobüs Firması

Türkiye'de şehirler arası otobüs firması kurduğun tycoon oyunu. Tasarım: [docs/TASARIM.md](docs/TASARIM.md)

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/index.html (tek dosya)
npm run artifact   # dist/artifact.html (paylaşılabilir prototip sayfası)
npx cap sync       # web derlemesini android/ ve ios/ projelerine kopyala
```

## Telefona yükleme

- **Web / iPhone (PWA):** `Web sürümü (GitHub Pages)` iş akışı oyunu GitHub Pages'te yayınlar. iPhone'da Safari ile açıp Paylaş → *Ana Ekrana Ekle* deyince tam ekran uygulama gibi çalışır, internetsiz de açılır.
- **Android:** `Android APK` iş akışı her gönderimde APK derler; Actions → son çalıştırma → *otobus-firmasi-apk* indirilir.
- **App Store / Play Store:** `android/` ve `ios/` Capacitor projeleri hazır, ekran yatay kilitli. Mağaza sürümü için imzalama anahtarları ve Apple Developer hesabı gerekir.

## Yapı

- `src/game/data.ts`: şehirler, otobüs modelleri, rakipler, harita
- `src/game/engine.ts`: oyun motoru (saf TypeScript, React'ten bağımsız)
- `src/game/store.ts`: saat, kayıt, kapalıyken kazanç
- `src/ui/*`: ekranlar

## Harita verisi

`src/game/geo.ts` içindeki ilçe ve il sınırları [geoBoundaries](https://www.geoboundaries.org) (gbOpen, TUR ADM1/ADM2) verisinden `scripts/geo.py` ile sadeleştirildi. Kaynak: © OpenStreetMap katkıcıları, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) lisansıyla. Bu türetilmiş veri de ODbL kapsamındadır; oyun içinde atıf gösterilir.
