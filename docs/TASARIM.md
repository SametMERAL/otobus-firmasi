# Otobüs Firması: Oyun Tasarım Dokümanı (v0.1)

## Bir cümlede
Tek otobüs ve bir otogar yazıhanesiyle başla; 81 il arasında hat aç, bilet fiyatını belirle, rakip firmalarla aynı yolda yarış, yan sektörlerle büyü, sonunda siyasete gir.

## Hedef kitle
Türkiye'de 16–45 yaş, tycoon/idle seven, telefonda kısa ama sık oynayan oyuncu. Referans: Müteahhit Simülasyonu oyuncu kitlesi. Ama tema farklı ve stratejik derinlik daha fazla.

## Neyi farklı yapıyoruz
| Konu | Referans oyun | Biz |
|---|---|---|
| Ana tema | İnşaat (taksi ve halı saha ayrı oyunlar) | Şehirler arası otobüs, otogar kültürü |
| Sektörler | Birbirinden kopuk eklentiler | Birbirini besleyen zincir (tesis, kargo, servis, turizm) |
| Ekonomi | Trilyonlara şişiyor, sayılar anlamsızlaşıyor | Kontrollü ölçek, harcama yerleri hep anlamlı |
| Reklam | İstemsiz reklam şikâyeti var | Reklam sadece oyuncu isterse |
| Siyaset | Yok (yorumlarda isteniyor) | Hayali parti, belediye seçimi, ruhsat gücü |
| Hukuk | Gerçek kulübe benzeyen adlar | Her şey hayali isimli |

## v0.3 çekirdek: "dur şunu da yapayım" hissi
Oyuncu asla sadece beklememeli. Aynı anda birkaç iş akar:
- **İlçeden başla:** İstanbul'un 28 ilçesi (lüks / premium / orta / ekonomik). İlk terminal ücretsiz; yeni terminal ilçe sınıfına göre 150 B – 650 B ₺. Lüks ilçede bilet ×1,45, ekonomik ilçede ×0,85 ama kalabalık.
- **Kısa seferler:** İlçe hatlarında sefer birkaç saniye sürer; para sürekli akar (üst barda uçan "+₺").
- **Otogar ve Türkiye:** İstanbul Otogarı'nda yazıhane (3 M ₺) şehirlerarası seferleri açar. Diğer şehirler oyun parasıyla ya da ₺9,99 ile açılır.
- **Kiralama ve pazarlık:** Düğün konvoyu, okul gezisi, taraftar otobüsü... Kabul et, %10 ya da %25 fazlasını iste (müşteri kabul eder, son sözünü söyler ya da gider), reklam izleyip teklifi %10 artır.
- **Şoförler:** Her çalışan otobüse şoför gerekir. Başvuranlar yıldızlı ve maaşlı; yıldız arızayı azaltır, itibarı artırır. Zam isteyen şoför küsüp gidebilir.
- **Banka kredisi:** Limit firma değerine ve kredi notuna bağlı. 30 gün taksit, erken kapatma indirimi. Kasa eksiye düşebilir; sınırın altında 3 gün kalırsan haciz.
- **Gram altın ve borsa:** Günlük oynayan fiyatlar, %1 makas. Yolcudan duyulan "borsa fısıltısı" kumarı.
- **Seçimli olaylar:** Muayene, trafik cezası, viral kolonya şovu, belediye ricası, mahalle takımı sponsorluğu.
- **Fabrika teslimatı:** Otobüs 1–3 günde gelir; jetonla hemen ya da reklamla 1 gün erken. Satın almadan önce reklam izle: %10 indirim.
- **Kimlik:** Firma adı, rengi (otobüs şeridi ve hatlar bu renkte) ve logosu oyuncunun.
- **Sesler:** Yazar kasa, korna, motor, hakem düdüğü, bildirim zili; üst bardan kapatılabilir.

## Çekirdek döngü
1. **Yazıhane aç**: şehir başına bir kerelik ücret (nüfusa göre).
2. **Hat ruhsatı al**: iki uçta yazıhane gerekir, ücret mesafeyle orantılı.
3. **Otobüs al, hatta çıkar**: sefer süresi = mesafe / hız + 45 dk mola.
4. **Fiyat ve ikram ayarla**: pazar payı ve doluluk değişir.
5. **Kazan, büyüt**: daha iyi otobüs, yeni hat, yan sektör.

Zaman: 1 oyun günü = 60 saniye (1x). Otobüsler sürekli gidip gelir. Oyun **yatay** oynanır (mobilde ekran yönü kilitlenecek).

Tempo hedefi (simülasyonla ölçüldü): 10 otobüs ≈ 35–40 dk, 30 otobüs ≈ 1 saat, ilk kulüp ≈ 1,5–2 saat.

## Pazar modeli (prototipte uygulandı)
- **Hat potansiyeli** (yolcu/gün) = 2600 × talep^0,8 × mesafe çarpanı + 150. Talep = √(nüfusA × nüfusB) / 8 (en fazla 1).
- **Mesafe çarpanı**: <150 km 0,7 (insanlar araba kullanır); 150–900 km 1; 900 km üstü düşer (uçak rekabeti).
- **Pazar payı** = senin çekiciliğin / (senin + rakiplerin).
  - Çekicilik = (tolerans / fiyat çarpanı)^2,2 × (0,7 + itibar/200)
  - Tolerans = 1 + konfor bonusu + ikram bonusu
- **Doluluk** = min(%98, talep × pay / günlük koltuk)
- **Sefer geliri** = yolcu × bilet (+ kargo, + tesis harcaması); gider = yakıt (52 ₺/L) + ikram.
- **Günlük sabit gider**: otobüs başı 6.500 ₺ şoför ve muavin; yazıhane başı 5.000 ₺ kira.
- **İtibar**: konfor ve ikram hedefine doğru kayar; arızalar düşürür.
- **Olaylar**: rakip fiyat kırar (4 gün %20 indirim), bayram (3 gün talep +%60).

## Otobüsler
| Model | Koltuk | Konfor | Fiyat | Not |
|---|---|---|---|---|
| Emektar 46 | 46 | ★ | 900 B ₺ | Ucuz, sık arıza |
| Yolcu Pro | 46 | ★★ | 3,2 M ₺ | Filonun belkemiği |
| Konfor 2+1 | 38 | ★★★ | 6,5 M ₺ | Pahalı bileti kaldırır |
| Çift Katlı 72 | 72 | ★★★ | 13 M ₺ | Yoğun hatlar için |
| VIP Suit 1+1 | 26 | ★★★★★ | 10 M ₺ | Lüks segment |

## Yan sektörler (nakitle kurulur, firma değeri şartı yok)
Her sektörün kuruluş bedeli, şube/geliştirme maliyeti ve maaşlı müdürü vardır. Müdür, sektör gelirini %25 artırır.

| Sektör | Kuruluş | Büyütme | Getiri | Otobüs firmasına faydası |
|---|---|---|---|---|
| Mola tesisi | 5 M ₺ / hat | – | Yolcu harcaması + rakip otobüsler | Kendi yolcun da harcar |
| Akaryakıt istasyonu | 8 M ₺ / şehir | Pompa, market, yıkama, kafe, şarj | Günlük satış | Her istasyon filoya %1,5 yakıt indirimi (en fazla %15) |
| Kargo | 15 M ₺ | Şube 1,5 M ₺ / şehir | Sefer başı km × 25 ₺ + şube gönderileri | Boş bagaj para olur |
| Banka | 250 M ₺ lisans | Şube 10 M ₺ / şehir | Günlük faiz | Taksitli bilet: talep +%6, ciro %2 faiz |
| Futbol kulübü | 120 M ₺ | Transfer, stadyum (5 seviye) | Maç günü bilet + yayın | Kulüp şehrinde talep +%8–20, şampiyonlukta itibar |
| Parti (en son) | 5 Mr ₺ | Miting, kampanya | – | Belediye: terminal ihaleleri, ruhsat indirimi |
| Havayolu, denizyolu | Trilyon seviyesi | – | – | Geç oyun |

**Futbol:** 3. Lig → 2. Lig → 1. Lig → Süper Lig. Haftada bir maç, 8 maçlık sezon, 16 puan alan üst lige çıkar, 5 ve altı küme düşer. Kadro gücüne lig başına tavan konur (50 / 65 / 80 / 95), bu yüzden tek seferde parayla zirveye çıkılmaz.

## Ülkeler (v0.3)
- Almanya (gurbetçi hatları: İstanbul–Köln, Ankara–Berlin), Azerbaycan, Gürcistan, Yunanistan, Bulgaristan.
- Her ülkenin kendi kasası ve para birimi (€, ₼, ₾, лв) vardır, şehirleri ayrı haritadadır, oyun mantığı aynıdır.
- **Döviz ofisi:** holding içi kasalar arası transfer, günlük değişen kur, alış ve satış makası.

## Para kazanma
İlke: oyuncuyu kandırmadan para kazan. İstemsiz reklam yok, rastgele kutu yok, canlı yarışta parayla kazanma yok.

| Ürün | Taslak fiyat | Ne verir |
|---|---|---|
| Ödüllü reklam | ücretsiz | 10 dk 2x hız / patron bonusu (5 dk bekleme) |
| 2x hız 30 dk | ₺14,99 | Anlık ucuz alım |
| Başlangıç paketi | ₺49,99 | 1 Yolcu Pro + 5 M ₺, tek sefer |
| Gece Seferi | ₺129,99 | Kapalıyken 8 saat tam verim (normalde 30 dk, %50) |
| Reklamsız | ₺149,99 | Reklam yerine anında ödül |
| Sezon kartı (sonra) | ₺99/ay | Kozmetik otobüs boyaları, ek hedefler |

## Sosyal katman (v0.3+)
- **Canlı hat savaşı**: aynı hatta gerçek oyuncularla fiyat ve hizmet yarışı.
- **Haftalık otogar patronu**: şehir başına en çok yolcu taşıyan oyuncu haritada adıyla görünür.
- **Ortaklık**: iki oyuncu ortak hat işletir.

## Yol haritası
- **v0.1 (bu prototip)**: tarayıcıda oynanır. 29 şehir, 5 otobüs, hat/fiyat/ikram, rakipler, olaylar, mola tesisi, kargo, hedefler, kapalıyken kazanç, sahte reklam.
- **v0.2 (yapıldı)**: yavaşlatılmış tempo, yatay düzen, akaryakıt, kargo, banka, futbol kulübü, müdürler.
- **v0.3 (yapıldı)**: ilçeden başlangıç, kiralama/pazarlık, şoförler, kredi, altın, borsa, olaylar, teslimat süresi, jeton, marka, sesler.
- **v0.4 (yapıldı)**: ülkeler (Bulgaristan, Gürcistan, Azerbaycan, Almanya), ayrı ülke kasaları, döviz ofisi, İstanbul'dan gurbetçi hatları, iOS ses düzeltmesi.
- **v0.5 (yapıldı)**: taksi filosu (ilçe durakları, 12 taksiye kadar), özel okul (kampüs, başarı, büyütme, okul servisi geliri).
- **v0.6 (yapıldı)**: gerçek sınırlı İstanbul ilçe haritası (38 ilçe) ve 81 il haritası, yakınlaştırma ve kaydırma.
- **v0.7 (yapıldı)**: Capacitor ile Android ve iOS projeleri (yatay kilit, ikon, açılış ekranı), PWA (ana ekrana ekle, çevrimdışı), GitHub Actions ile APK derleme ve Pages yayını, kayıt kodu ile cihaz taşıma.
- **v0.8 (yapıldı)**: geç oyun: otobüs fabrikası (filoya indirim, beklemesiz teslim), yat ve marina (mevsimsel gelir), denizcilik ve ihracat (€ navlun, kur etkisi), havayolu (iç/dış hat, menzil), vakıf üniversitesi (kampüs, fakülte), parti ve yerel seçim (miting, belediye avantajları).
- **v0.9 (yapıldı)**: uygulamada AdMob ödüllü reklam (test kimlikleri), gizlilik politikası, mağaza rehberi (docs/MAGAZA.md).
- **v1.0**: RevenueCat satın almaları, bulut kayıt ve sıralama, mağaza sürümü.
- **v0.3**: Capacitor ile iOS ve Android; AdMob ödüllü reklam; RevenueCat ile satın alma; bulut kayıt.
- **v0.4**: online sıralama, canlı hat savaşı, parti ve belediye seçimi.

## Teknik
- React + TypeScript + Vite. Oyun motoru (`src/game/engine.ts`) saf TypeScript: test edilebilir, sunucuda da çalışabilir.
- Mobil: Capacitor ile aynı kod iOS ve Android uygulaması olur.
- **Mac olmadan iOS**: Codemagic veya GitHub Actions'ın macOS makinelerinde bulutta derlenir ve App Store'a gönderilir. Gerekenler Apple Developer hesabı (yıllık $99) ve test için bir iPhone.
