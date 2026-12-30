"use client";

import type { DeliveryPreview } from "@/lib/sahibinden/deliveryPreview";
import { createDeliveryPreview } from "@/lib/sahibinden/createDeliveryPreview";
import { useState, useSyncExternalStore } from "react";

const money = new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY" });

function ProductImage({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-gray-200 bg-gray-50 sm:h-32 sm:w-32">
      {src && !failed ? (
        <img src={src} alt="" width={128} height={128} referrerPolicy="no-referrer"
          className="h-full w-full object-contain" onError={() => setFailed(true)} />
      ) : (
        <span className="px-2 text-center text-xs text-gray-600">Görsel yok</span>
      )}
    </div>
  );
}

function DeliverySummary({ delivery }: { delivery?: DeliveryPreview | null }) {
  const address = delivery && [
    delivery.neighborhood && `${delivery.neighborhood} Mahallesi`,
    delivery.street,
  ].filter(Boolean).join(" · ");
  return (
    <section className="mt-6 rounded-lg bg-gray-50 p-4 text-left text-sm text-gray-900 sm:p-5">
      <h2 className="flex items-center gap-2 text-base font-bold">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" className="h-5 w-5 text-shb-blue">
          <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
          <circle cx="12" cy="10" r="2.8" />
        </svg>
        Gönderim adresi
      </h2>
      {delivery ? (
        <>
          <dl className="mt-4 grid grid-cols-1 gap-4 [overflow-wrap:anywhere] sm:grid-cols-2">
            <div>
              <dt className="text-gray-600">Alıcı</dt>
              <dd className="mt-1 font-semibold">{delivery.recipient || "Belirtilmedi"}</dd>
            </div>
            <div>
              <dt className="text-gray-600">Telefon</dt>
              <dd className="mt-1 font-semibold">{delivery.phone || "Belirtilmedi"}</dd>
            </div>
            <div className="border-t border-gray-200 pt-3 sm:col-span-2">
              <dt className="text-gray-600">Teslimat adresi</dt>
              <dd className="mt-1 leading-6">
                {address && <span className="block">{address}</span>}
                <strong>{delivery.location || (!address && "Belirtilmedi")}</strong>
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-gray-600">EFT / Havale (IBAN) gönderiminiz doğrulandığında muhasebe departmanı tarafından bilgilendirileceksiniz.</p>
        </>
      ) : (
        <p className="mt-2 text-gray-600">Bu siparişinde adres bilgisi bulunmuyor.</p>
      )}
    </section>
  );
}

function subscribe(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function readSummary(hash: string | undefined) {
  try {
    if (!hash) return null;
    const number = decodeURIComponent(hash.slice(1));
    if (!/^(?:\d{12}|DEMO-[A-Z0-9_]{1,12})$/.test(number)) return null;
    const data = sessionStorage.getItem(`demo-order:${number}`);
    if (!data) return null;
    const order = JSON.parse(data);
    if (typeof order?.title !== "string" || !Number.isInteger(order.quantity)
      || order.quantity < 1 || !Number.isFinite(order.total)) return null;
    const { details, savedAt } = order;
    const validPrices = details && [details.unitPrice, details.productTotal, details.shipping, details.service]
      .every(Number.isFinite);
    return {
      number, title: order.title, quantity: order.quantity, total: order.total,
      delivery: createDeliveryPreview(order.delivery),
      prices: validPrices ? details : null,
      image: typeof details?.imageUrl === "string" ? details.imageUrl : undefined,
      date: Number.isFinite(savedAt) ? new Date(savedAt).toLocaleString("tr-TR", {
        dateStyle: "long", timeStyle: "short",
      }) : null,
    };
  } catch {
    return null;
  }
}

export default function DemoOrderResult() {
  const hash = useSyncExternalStore(subscribe, () => location.hash, () => undefined);
  const order = readSummary(hash);

  return (
    <main className="flex min-h-dvh items-center justify-center bg-gray-50 px-4 py-10">
      <section className="w-full max-w-2xl rounded-xl border border-gray-200 bg-white p-5 text-center shadow-sm sm:p-9">
        {order ? (
          <>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="1.75" className="mx-auto mb-5 h-14 w-14 text-shb-blue">
              <circle cx="12" cy="12" r="10" />
              <path d="m7 12 3.5 3.5L17 9" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <h1 className="text-2xl font-bold text-gray-900">Siparişiniz Oluşturuldu</h1>
            <p className="mt-2 text-sm text-gray-600">
              Sipariş no <strong className="inline-block font-mono text-gray-900">{order.number}</strong>
            </p>
            {order.date && <p className="mt-1 text-sm text-gray-600">{order.date}</p>}
            <div className="mt-6 flex items-center gap-4 border-y border-gray-200 py-5 text-left sm:gap-6">
              <ProductImage key={order.number} src={order.image} />
              <div className="min-w-0 text-gray-900">
                <h2 className="font-semibold leading-snug [overflow-wrap:anywhere] sm:text-lg">{order.title}</h2>
                <p className="mt-2 text-sm text-gray-600">{order.quantity} adet</p>
                {order.prices && (
                  <p className="mt-1 text-sm text-gray-600">
                    Birim fiyat <strong className="inline-block text-gray-900">{money.format(order.prices.unitPrice)}</strong>
                  </p>
                )}
              </div>
            </div>
            <dl className="mt-5 space-y-3 text-left text-sm text-gray-700 tabular-nums">
              {order.prices && (
                <>
                  <div className="flex justify-between gap-2">
                    <dt>Ürün bedeli ({order.quantity} adet)</dt>
                    <dd>{money.format(order.prices.productTotal)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Kargo</dt>
                    <dd>{order.prices.shipping === 0 ? "Ücretsiz" : money.format(order.prices.shipping)}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt>Hizmet bedeli</dt>
                    <dd>{money.format(order.prices.service)}</dd>
                  </div>
                </>
              )}
              <div className="flex flex-wrap justify-between gap-2 border-t border-dashed border-gray-300 pt-4 text-lg font-bold text-gray-900">
                <dt>Toplam</dt>
                <dd>{money.format(order.total)}</dd>
              </div>
            </dl>
            <DeliverySummary delivery={order.delivery} />
          </>
        ) : (
          <h1 className="text-lg font-semibold text-gray-900">
            {hash === undefined ? "Sipariş özeti yükleniyor…" : "Bu sekmede demo sipariş özeti bulunamadı."}
          </h1>
        )}
      </section>
    </main>
  );
}
