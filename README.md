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

## Harita verisi

`src/game/geo.ts` içindeki ilçe ve il sınırları [geoBoundaries](https://www.geoboundaries.org) (gbOpen, TUR ADM1/ADM2) verisinden `scripts/geo.py` ile sadeleştirildi. Kaynak: © OpenStreetMap katkıcıları, [ODbL 1.0](https://opendatacommons.org/licenses/odbl/) lisansıyla. Bu türetilmiş veri de ODbL kapsamındadır; oyun içinde atıf gösterilir.
