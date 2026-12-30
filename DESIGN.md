# DESIGN.md — sahibinden clone

Kaynaktan (canlı sayfa) ölçülerek çıkarılmış tasarım sistemi. Amaç: sayfaları
birebir yeniden üretmek. Bu kararlar `tailwind.config.ts` ve
`src/app/globals.css` içinde kodlanmıştır.

## Fontlar (gerçek, self-hosted)
- **SHBGroteskLegacy** — Regular (400) ve Bold (700). Kaynak:
  `static.sahibinden.com/sui/fonts/base/`. `public/fonts/` altında sunulur.
- **sui-icon-base** (ikon fontu) — marka ikonları. Kaynak:
  `static.sahibinden.com/sui/fonts/icons/base/sui-icon-base.woff2`.
  Glif kod noktaları `src/components/sahibinden/Icon.tsx` içinde.

## Renkler (ölçülen)
| Token | Değer | Kullanım |
|---|---|---|
| `ink` | `#111214` | Ana metin (çoğu yerde %80 opaklık) |
| `ink-80` | `rgba(17,18,20,.8)` | Başlıklar, ürün adı, özet |
| `ink-64` | `rgba(17,18,20,.64)` | İkincil/muted metin |
| `shb-blue` | `#1064bc` | Birincil buton, linkler, toplam tutar |
| `shb-teal` | `#00a698` | "S – Param Güvende" link + özellik ikonları |
| `shb-green` | `#1f9670` | "Güvenli ödeme" |
| `shb-yellow` | `#ffe800` | Logo zemini |
| `shb-border` | `#dddee0` | Kenarlıklar, ayraçlar, stepper |
| `shb-surface` | `#fafafa` | Sayfa zemini |
| `shb-imgbg` | `#f4f4f4` | Ürün görseli kutusu |
| overlay | `rgba(0,0,0,.5)` | Modal arka planı |

## Tipografi ölçeği (px / weight / line-height)
- H1 "Sipariş detay": 20 / 700 / 25
- Kart başlığı & "Toplam tutar": 16 / 700 / 20
- Ürün adı: 14 / 400 / 18
- Param link: 14 / 400
- Birincil buton: 14 / 700
- Özet satırları: 12 / 400
- Özellik etiketleri: 12 / 400 (muted)
- "Detaylar" / taksit rozeti: 12 / 700 (blue)
- Modal başlığı: 18 / 700 · tablo başlığı: 14 / 600 · banka adı: 10 / 400
- "En düşük taksit": 12 / 600 (blue)

## Düzen
- Kabuk (shell) genişliği: **944px**, ortalanmış, yatay padding 16.
- Ürün kartı **624** + boşluk **16** + özet kartı **304**.
- Kart: 8px köşe, `0 2px 4px rgba(17,18,20,.12)` gölge, 24px iç boşluk.
- Stepper: 1px `#dddee0`, 4px köşe, 32px yükseklik.
- Birincil buton: 44px yükseklik, 4px köşe.
- İki sütun kırılımı: `min-[980px]` altında sütunlar alt alta.
- Taksit modalı: ortalanmış, max-genişlik ~490px, kaydırılabilir gövde.

## İkonlar (sui-icon-base kod noktaları)
param_guvende `U+eb75` · shipping `U+ebc5` · credit_card_check_line `U+eaa8`
· credit_card_check_solid `U+eaa9` · package `U+eb72` · chevron_right `U+ea84`
· arrow_up `U+ea1d` · arrow_down `U+ea1a` · arrow_left `U+ea1b` · lock_line
`U+eb2a` · minus `U+eb49` · plus `U+eb83`

## Backend / veri katmanı
- `src/lib/sahibinden/types.ts` — domain tipleri + özet hesabı (Param Güvende %5).
- `src/lib/db/orderRepository.ts` — `OrderRepository` arayüzü + in-memory
  implementasyon (seed). İleride gerçek DB buraya takılacak.
- `src/lib/sahibinden/orders.ts` — servis katmanı (UI ve API bunu çağırır).
- `src/app/api/orders/[itemId]/route.ts` — JSON API.
- DB henüz bağlı değil; şema kullanıcı devamını belirtince netleşecek.

## Yönetim paneli
- Yönetim alanı Segoe UI ve sistem yazı tiplerini kullanır. Ekran başlıkları 24–30 px, giriş başlığı 26 px, tablo metni 14 px, sütun başlıkları 13 px.
- Zemin beyaz, yan menü #f6f8f6, metin #182f28, vurgu #1c503f. Seçili sekme yeşil alt çizgiyle belirtilir. 240 px menü 1024 px altında düğmeyle açılır.
- Genel bakışta dört satırlık bağlantı listesi, girişte ortalanmış tek form bulunur. Ürünler fotoğraflı katalogda gösterilir. Formlarda başlıklar ve alanlar geniş ekranda yan yana, mobilde alt alta durur.
- İşlemler dalında Siparişler ve Adresler bulunur. İlgili sayfada dal açık gelir ve aynı iki bağlantı başlığın altında yan yana yer alır. Yeşil rozet sipariş eşleşmesini belirtir, ödemeyi doğrulamaz.
- Tablo hücrelerinde dikey 19 px ve yatay 17 px boşluk kullanılır. Dar alanlarda satırlar 16 px aralıklı kartlara dönüşür. Kişi ayrıntıları iletişim kutusunda açılır. Azaltılmış hareket tercihinde animasyonlar ve geçişler kapalıdır.

## Reddedilenler
- Genel bakış ve girişte büyük çizimler, geniş renk blokları ve ayrı sayaç kartları gereksiz görsel ağırlık yarattı.
- Yalnızca renk ve menü düzenini değiştirmek ekranların birbirinden ayırt edilmesini sağlamadı. Ürünler, kayıtlar ve formlar için farklı yerleşimler kullanılır.
- Yönetim bağlantılarının tamamını üst çubukta sıralamak ve aynı bağlantıları ana sayfa kartlarında tekrarlamak gezinmeyi zorlaştırdı.
- Adresleri yalnızca Siparişler sayfasında bir sekmeye yerleştirmek ekranı bulmayı zorlaştırdı. Koyu lacivert menü ve kutulu tablo düzeni fazla kurumsal bulundu.

## Bilinçli sapmalar / notlar
- "Ödemeye geç", "Uygula", "İlana geri dön" gerçek bir hedefe gitmez (yerel klon).
- Taksit tutarları yakalanan anın statik değerleridir (banka promosyonuna özel),
  formülle türetilmez.
