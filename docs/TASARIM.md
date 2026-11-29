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

## Çekirdek döngü
1. **Yazıhane aç**: şehir başına bir kerelik ücret (nüfusa göre).
2. **Hat ruhsatı al**: iki uçta yazıhane gerekir, ücret mesafeyle orantılı.
3. **Otobüs al, hatta çıkar**: sefer süresi = mesafe / hız + 45 dk mola.
4. **Fiyat ve ikram ayarla**: pazar payı ve doluluk değişir.
5. **Kazan, büyüt**: daha iyi otobüs, yeni hat, yan sektör.

Zaman: 1 oyun günü = 60 saniye (1x). Otobüsler sürekli gidip gelir.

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

## Yan sektörler (açılma sırası)
1. **Mola tesisi** (açık): hat üstüne kurulur. Kendi yolcun ve rakip otobüsler harcama yapar.
2. **Bagajda kargo** (firma değeri 30 M): her sefere mesafe × 18 ₺ ek gelir.
3. **Servis taşımacılığı** (150 M): okul ve fabrika servis ihaleleri.
4. **Turizm & otel** (400 M): tur otobüsü, Kapadokya ve Pamukkale paketleri, kendi otelin.
5. **Siyaset** (1 Mr): hayali parti kur, miting, belediye seçimi. Kazanınca terminal ihaleleri ve ruhsat indirimi.
6. **Havayolu** (5 Mr): geç oyun.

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
- **v0.2**: 81 il, gerçek il sınırlı harita, otobüs boyama (firma rengi), muavin ve şoför yönetimi, kredi ve banka.
- **v0.3**: Capacitor ile iOS ve Android; AdMob ödüllü reklam; RevenueCat ile satın alma; bulut kayıt.
- **v0.4**: online sıralama, canlı hat savaşı, parti ve belediye seçimi.

## Teknik
- React + TypeScript + Vite. Oyun motoru (`src/game/engine.ts`) saf TypeScript: test edilebilir, sunucuda da çalışabilir.
- Mobil: Capacitor ile aynı kod iOS ve Android uygulaması olur.
- **Mac olmadan iOS**: Codemagic veya GitHub Actions'ın macOS makinelerinde bulutta derlenir ve App Store'a gönderilir. Gerekenler Apple Developer hesabı (yıllık $99) ve test için bir iPhone.
