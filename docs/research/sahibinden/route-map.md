# Kaynak → Yerel rota haritası

| Kaynak | Yerel |
|---|---|
| `banaozel.sahibinden.com/param-guvende-siparis-detay?itemId=...` | `/param-guvende-siparis-detay?itemId=...` |

## Varlıklar
| Kaynak | Yerel |
|---|---|
| `i0.shbdn.com/photos/.../x5_1359105979s7b.jpg` | `public/sites/sahibinden/product.jpg` |
| `static.sahibinden.com/sui/fonts/base/SHBGroteskLegacy-{Regular,Bold}.woff2` | `public/fonts/` |
| `static.sahibinden.com/sui/fonts/icons/base/sui-icon-base.woff2` | `public/fonts/sui-icon-base.woff2` |
| `banaozel.sahibinden.com/assets/img/payment-module/{axess,maximum,worldcard,cardfinans,bonus,paraf,bankkart,advantage}.png` | `public/sites/sahibinden/banks/` |

## Sayfa bölümleri
1. Header: logo + "Güvenli ödeme"
2. H1 "Sipariş detay"
3. Ürün bilgileri kartı (görsel, ad, taksit rozeti→modal, stepper, fiyat, kargo notu)
4. S – Param Güvende kartı (4 özellik etiketi + açılır Detaylar)
5. Sipariş özeti kartı (kalemler + toplam + "Ödemeye geç")
6. Kupon kodu kartı
7. "İlana geri dön"
8. Taksit seçenekleri modalı (8 banka grubu + tablo + dipnot)

## Etkileşimler
- Taksit rozeti → modal (overlay/Esc/X ile kapanır)
- Detaylar → 4 özelliği aç/kapa (arrow_down ↔ arrow_up)
- Stepper → adet; fiyat ve özet canlı güncellenir (1'de "−" pasif)
- Kupon input + Uygula (yerel)
- "Ödemeye geç" / "İlana geri dön": yerel, gerçek hedefi yok
