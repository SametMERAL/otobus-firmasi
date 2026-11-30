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

## 4. Android yayını (Play Store) — adım adım
Kod tarafı hazır: `Play Store sürümü (AAB)` iş akışı imzalı paket üretir. Sayfa metinleri ve görseller `store/` klasöründe.

1. **Play Console hesabı:** https://play.google.com/console → kişisel hesap, $25, kimlik doğrulaması (birkaç gün sürebilir).
2. **İmza anahtarı:** Sana verilen `android-anahtar.txt` içindeki 4 değeri GitHub → *Settings → Secrets and variables → Actions → New repository secret* ile ekle (`ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`). Dosyayı güvenli bir yerde sakla, depoya koyma.
3. **AAB üret:** GitHub → *Actions → Play Store sürümü (AAB) → Run workflow* (sürüm adı 1.0.0). Bitince *otobus-firmasi-aab* dosyasını indir.
4. **Uygulamayı oluştur:** Play Console → *Uygulama oluştur* → ad "Otobüs Firması: Holding Kur", dil Türkçe, Oyun, Ücretsiz.
5. **Play Uygulama İmzalama:** ilk yüklemede Google'ın anahtarı yönetmesini kabul et (varsayılan). Bizim anahtar sadece *yükleme* anahtarı olur; kaybolursa Play Console'dan sıfırlatılabilir.
6. **Kapalı test (zorunlu):** 2023 sonrası açılan kişisel hesaplarda üretime çıkmadan önce **en az 12 test kullanıcısı 14 gün boyunca** kapalı testte kalmalı. *Test → Kapalı test* → AAB'yi yükle → test kullanıcılarının e-postalarını ekle (arkadaş, aile) → katılım linkini gönder.
7. **Mağaza sayfası:** `store/play-store.md` metinlerini, `store/` görsellerini yükle; gizlilik politikası linkini gir.
8. **Uygulama içeriği:** Veri güvenliği, reklam beyanı, içerik derecelendirmesi, hedef kitle (13+ önerilir) formlarını `store/play-store.md`'deki cevaplarla doldur.
9. **Üretime gönder:** 14 gün dolunca *Üretim erişimi için başvur* → onaydan sonra *Üretim → Yeni sürüm*.

Her yeni sürümde: iş akışını yeniden çalıştır (sürüm kodu otomatik artar), yeni AAB'yi yükle.

## 5. iOS yayını (Mac olmadan)
1. Codemagic'e GitHub deposunu bağla, Apple Developer hesabını App Store Connect API anahtarıyla tanıt.
2. `ios/App` projesi otomatik imzalama ile derlenir, TestFlight'a yüklenir.
3. App Store Connect: yatay ekran görüntüleri, gizlilik etiketleri (Reklam: cihaz kimliği), yaş sınırı.

## 6. Gizlilik politikası
`public/gizlilik.html` GitHub Pages açıldığında `https://sametmeral.github.io/otobus-firmasi/gizlilik.html` adresinde yayınlanır. Bu linki iki mağazaya da gir.
