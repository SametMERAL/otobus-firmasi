# Otobüs Firması

Türkiye'de şehirler arası otobüs firması kurduğun tycoon oyunu. Tasarım: [docs/TASARIM.md](docs/TASARIM.md)

## Çalıştırma

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/index.html (tek dosya)
npm run artifact   # dist/artifact.html (paylaşılabilir prototip sayfası)
```

## Yapı

- `src/game/data.ts`: şehirler, otobüs modelleri, rakipler, harita
- `src/game/engine.ts`: oyun motoru (saf TypeScript, React'ten bağımsız)
- `src/game/store.ts`: saat, kayıt, kapalıyken kazanç
- `src/ui/*`: ekranlar
