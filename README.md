# sahibinden clone

sahibinden.com "Param Güvende" sipariş detay sayfasının Next.js (App Router) +
TypeScript + Tailwind ile birebir yeniden üretimi. Gerçek fontlar, ikon fontu ve
banka logoları self-hosted; renk/ölçü/tipografi canlı sayfadan ölçülerek alındı.

## Çalıştırma
```bash
npm install
npm run dev     # http://localhost:3100
npm run build   # üretim derlemesi
```

Sayfa: `http://localhost:3100/param-guvende-siparis-detay?itemId=6b3387f8886b70bfe2da3ddb`

## Yapı
```
src/
  app/
    param-guvende-siparis-detay/page.tsx   # sipariş detay sayfası (server)
    api/orders/[itemId]/route.ts           # JSON API
    page.tsx                               # klon indeksi
    layout.tsx, globals.css                # fontlar + global stil
  components/sahibinden/
    OrderDetail.tsx        # etkileşimli görünüm (stepper, Detaylar, modal)
    InstallmentModal.tsx   # "Taksit seçenekleri" modalı
    SahibindenHeader.tsx, Card.tsx, Icon.tsx
  lib/
    db/orderRepository.ts  # DB arayüzü + in-memory impl (seed)
    sahibinden/            # types, orders (servis), installments, format
public/
  fonts/                   # SHBGroteskLegacy + sui-icon-base (gerçek woff2)
  sites/sahibinden/        # ürün görseli + banka logoları
```

Tasarım sistemi ve kararlar: [DESIGN.md](DESIGN.md).

## Backend / DB
Veri `OrderRepository` arayüzü arkasında in-memory tutuluyor. Gerçek DB
eklenince yalnızca `src/lib/db/orderRepository.ts` değişecek; UI ve servis
katmanı aynı kalacak. Şema, proje devamında netleşecek.

## Yeni sayfa ekleme
`src/app/<kaynak-pathname>/page.tsx` oluştur, paylaşılan `components/sahibinden`
bileşenlerini ve `lib/` veri katmanını kullan. Fontlar ve tokenlar global.
