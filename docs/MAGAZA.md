# Mağazaya çıkış rehberi

Kod tarafı hazır: Android ve iOS projeleri (`android/`, `ios/`), yatay kilit, ikon, açılış ekranı, AdMob ödüllü reklam (şu an Google **test** kimlikleriyle), gizlilik politikası (`public/gizlilik.html`).

## 1. Hesaplar (senin yapman gerekenler)

| Hesap | Ücret | Ne için |
|---|---|---|
| Google Play Console | $25, tek sefer | Android yayını |
| Apple Developer Program | $99 / yıl | iOS yayını, TestFlight |
| Google AdMob | Ücretsiz | Gerçek reklam geliri |
| RevenueCat | Ücretsiz (aylık $2.5K gelire kadar) | Uygulama içi satın alma |
| Codemagic | Ücretsiz katman | Mac olmadan iOS derleme |

## 2. AdMob
1. AdMob'da iki uygulama oluştur (Android, iOS) ve her biri için bir **Ödüllü** reklam birimi aç.
2. Kimlikleri değiştir:
   - `src/monetize.ts` → `TEST_REWARDED` içindeki iki reklam birimi kimliği, `IS_TESTING = false`
   - `android/app/src/main/AndroidManifest.xml` → `com.google.android.gms.ads.APPLICATION_ID`
   - `ios/App/App/Info.plist` → `GADApplicationIdentifier`
3. Uygulamayı yayınlamadan önce kendi reklamına tıklama (hesap kapanır); test cihazı ekle.

## 3. Satın almalar (RevenueCat)
Mağaza ürünleri (taslak fiyatlar oyundaki Mağaza ekranında):
`reklamsiz` ₺149,99 · `gece_seferi` ₺129,99 · `hiz_30` ₺14,99 · `baslangic` ₺49,99 · `sehir_ac` ₺9,99 · `jeton_50/150/400`.
RevenueCat API anahtarlarını verince `@revenuecat/purchases-capacitor` bağlanacak.

## 4. Android yayını
1. İmza anahtarı üret: `keytool -genkey -v -keystore otobus.jks -alias otobus -keyalg RSA -keysize 2048 -validity 10000` (dosyayı ASLA depoya koyma).
2. Anahtarı GitHub → Settings → Secrets'a ekle; sürüm (AAB) iş akışı buna göre eklenecek.
3. Play Console: mağaza sayfası, ekran görüntüleri (yatay), gizlilik politikası linki, içerik derecelendirmesi, **Reklam içerir** işareti.

## 5. iOS yayını (Mac olmadan)
1. Codemagic'e GitHub deposunu bağla, Apple Developer hesabını App Store Connect API anahtarıyla tanıt.
2. `ios/App` projesi otomatik imzalama ile derlenir, TestFlight'a yüklenir.
3. App Store Connect: yatay ekran görüntüleri, gizlilik etiketleri (Reklam: cihaz kimliği), yaş sınırı.

## 6. Gizlilik politikası
`public/gizlilik.html` GitHub Pages açıldığında `https://sametmeral.github.io/otobus-firmasi/gizlilik.html` adresinde yayınlanır. Bu linki iki mağazaya da gir.
