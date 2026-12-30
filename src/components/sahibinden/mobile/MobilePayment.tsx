"use client";

import { useEffect, useState } from "react";
import { DemoOrderButton } from "../DemoOrderButton";
import { useRouter } from "next/navigation";
import type { Order } from "@/lib/sahibinden/types";
import { computeSummary } from "@/lib/sahibinden/types";
import { formatTL } from "@/lib/format";
import {
  loadAddress,
  formatAddressLine,
  formatPhoneDisplay,
  type DeliveryAddress,
} from "@/lib/sahibinden/address";
import { AGREEMENTS, CERCEVE_KOSULLARI } from "@/lib/sahibinden/agreements";
import { MobileAppBar, SectionBand, MInput, MSelect } from "./ui";
import { BottomSheet } from "./BottomSheet";
import { InstallmentSheet } from "./InstallmentSheet";
import { Checkbox } from "../Checkbox";
import { IbanPanel } from "../IbanPanel";
import type { PaymentSettings } from "@/lib/db/paymentSettings";

const MONTHS = Array.from({ length: 12 }, (_, i) =>
  String(i + 1).padStart(2, "0"),
);
const YEARS = Array.from({ length: 26 }, (_, i) => String(26 + i));

type Doc = { title: string; text: string };
const DOCS: Record<string, Doc> = {
  onBilgilendirme: { title: "Ön Bilgilendirme Formu", text: AGREEMENTS[0].text },
  mesafeli: { title: AGREEMENTS[0].title, text: AGREEMENTS[0].text },
  hizmet: { title: AGREEMENTS[1].title, text: AGREEMENTS[1].text },
  cerceve: {
    title: "Ödeme Kuruluşu Çerçeve Sözleşme Koşulları",
    text: CERCEVE_KOSULLARI,
  },
};

function PinIcon() {
  // Gri daire içinde konum pini (gerçek mobil ile aynı)
  return (
    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e9eaec]">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M12 2c-3.9 0-7 3.03-7 6.77 0 4.6 5.6 10.9 6.3 11.66.38.42 1.02.42 1.4 0C13.4 19.67 19 13.37 19 8.77 19 5.03 15.9 2 12 2zm0 9.2a2.43 2.43 0 110-4.86 2.43 2.43 0 010 4.86z"
          fill="#1064bc"
        />
      </svg>
    </span>
  );
}

export function MobilePayment({
  order,
  iban,
}: {
  order: Order;
  iban: PaymentSettings;
}) {
  const router = useRouter();
  const { product } = order;
  const summary = computeSummary(
    product.unitPrice,
    order.quantity,
    order.summary.shippingFee,
  );

  // Başlangıçta mock yok: gerçek kayıt gelene kadar adres bloğu boş kalır
  const [addr, setAddr] = useState<DeliveryAddress | null>(null);
  useEffect(() => {
    const saved = loadAddress();
    if (saved && saved.addressName.trim() && saved.addressText.trim()) {
      setAddr(saved);
    }
  }, []);

  const [method, setMethod] = useState<"iban" | "card">("iban");
  const [phoneSheet, setPhoneSheet] = useState(true);
  const [taksitSheet, setTaksitSheet] = useState(false);
  const [doc, setDoc] = useState<Doc | null>(null);
  const [summaryOpen, setSummaryOpen] = useState(false);

  return (
    <div className="min-h-screen bg-white pb-[120px]">
      <MobileAppBar title="Teslimat ve ödeme" />

      {/* Teslimat adresi */}
      <SectionBand>Teslimat adresi</SectionBand>
      {addr && (
        <button
          type="button"
          onClick={() => router.push("/param-guvende-siparis-detay-adres")}
          className="flex w-full items-center gap-3 px-4 py-4 text-left"
        >
          <span className="shrink-0">
            <PinIcon />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-bold text-ink-80">
              {addr.addressName}
            </span>
            <span className="mt-1 block text-[13px] leading-5 text-ink-64">
              {formatAddressLine(addr)}
            </span>
            <span className="block text-[13px] leading-5 text-ink-64">
              {`${addr.firstName} ${addr.lastName}`.trim()}
            </span>
            <span className="block text-[13px] leading-5 text-ink-64">
              +90 {formatPhoneDisplay(addr.phone)}
            </span>
          </span>
          <svg
            className="shrink-0 text-ink-64"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
      <div className="px-4 pb-4">
        <Checkbox defaultChecked>
          Fatura adresi ile teslimat adresi aynı.
        </Checkbox>
      </div>

      {/* Ödeme yöntemi */}
      <SectionBand>Ödeme yöntemi</SectionBand>
      <div className="grid grid-cols-2 gap-3 px-4 pb-2 pt-4">
        <button
          type="button"
          onClick={() => setMethod("iban")}
          aria-pressed={method === "iban"}
          className={`flex flex-col items-start rounded-lg border px-3 py-2.5 text-left transition ${
            method === "iban"
              ? "border-shb-blue bg-shb-blue/5 ring-1 ring-shb-blue"
              : "border-shb-border bg-white"
          }`}
        >
          <span className="text-[14px] font-bold text-ink-80">Havale / EFT</span>
          <span className="text-[12px] text-ink-64">IBAN ile öde</span>
        </button>
        <button
          type="button"
          disabled
          aria-pressed={false}
          className="flex cursor-default flex-col items-start rounded-lg border border-shb-border bg-white px-3 py-2.5 text-left opacity-50"
        >
          <span className="text-[14px] font-bold text-ink-80">Kredi Kartı</span>
          <span className="text-[12px] text-ink-64">Kullanılamıyor</span>
        </button>
      </div>

      {method === "iban" ? (
        <div className="px-4 pb-6 pt-3">
          <p className="mb-3 text-sm font-semibold text-amber-900">Demo ekranıdır. Para göndermeyin.</p>
          <IbanPanel iban={iban} total={summary.grandTotal} />
        </div>
      ) : (
        <>
          {/* Kart ile öde */}
          <SectionBand
            right={
              <button
                type="button"
                onClick={() => setTaksitSheet(true)}
                className="text-[13px] font-normal text-shb-blue"
              >
                Taksit seçenekleri
              </button>
            }
          >
            Kart ile öde
          </SectionBand>
          <div className="space-y-6 px-4 pb-6 pt-4">
            <MInput placeholder="Kart üzerindeki ad soyad" />
            <MInput placeholder="Kart numarası" inputMode="numeric" />
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <MSelect placeholder="Ay" options={MONTHS} />
              </div>
              <div className="flex-1">
                <MSelect placeholder="Yıl" options={YEARS} />
              </div>
              <div className="relative flex-1">
                <MInput placeholder="CVV" inputMode="numeric" maxLength={4} />
                <svg
                  className="absolute right-0 top-0.5"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="10" fill="#1064bc" />
                  <path d="M12 10.5v6" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
                  <circle cx="12" cy="7.6" r="1.15" fill="#fff" />
                </svg>
              </div>
            </div>
            <div className="pt-1">
              <Checkbox defaultChecked disabled>
                3D Secure ile ödeme yapmak istiyorum.
              </Checkbox>
            </div>
          </div>
        </>
      )}

      {/* Sözleşmeler */}
      <SectionBand>Sözleşmeler</SectionBand>
      <div className="space-y-4 px-4 py-4">
        {AGREEMENTS.map((a) => (
          <div key={a.title} className="rounded-card border border-shb-border p-4">
            <h3 className="text-[12px] font-bold uppercase tracking-[0.3px] text-ink-64">
              {a.title}
            </h3>
            <p className="mt-2 h-[72px] overflow-y-auto whitespace-pre-line pr-2 text-[12px] leading-[18px] text-ink-64">
              {a.text}
            </p>
          </div>
        ))}
        <div className="space-y-3 pt-1">
          <Checkbox>
            <button type="button" onClick={() => setDoc(DOCS.onBilgilendirme)} className="text-shb-blue">
              Ön Bilgilendirme Formu
            </button>
            &apos;nu,{" "}
            <button type="button" onClick={() => setDoc(DOCS.mesafeli)} className="text-shb-blue">
              Mesafeli Satış Sözleşmesi
            </button>
            &apos;ni ve{" "}
            <button type="button" onClick={() => setDoc(DOCS.hizmet)} className="text-shb-blue">
              S-Param Güvende Hizmet Sözleşmesi
            </button>
            &apos;ni okudum, onaylıyorum.
          </Checkbox>
          <Checkbox>
            Ödeme Kuruluşu{" "}
            <button type="button" onClick={() => setDoc(DOCS.cerceve)} className="text-shb-blue">
              Çerçeve Sözleşme Koşulları
            </button>
            &apos;nı okudum, onaylıyorum.
          </Checkbox>
        </div>
      </div>

      {/* Açılan özette arka plan karartması */}
      {summaryOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40"
          onClick={() => setSummaryOpen(false)}
        />
      )}

      {/* Sabit alt bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 rounded-t-2xl bg-white shadow-[0_-2px_10px_rgba(0,0,0,0.1)]">
        {/* açılır özet */}
        <div
          className={`overflow-hidden transition-[max-height] duration-300 ease-out ${
            summaryOpen ? "max-h-64 border-b border-shb-border" : "max-h-0"
          }`}
        >
          <div className="space-y-3 px-4 py-4 text-[13px]">
            <Row label="Ürün bedeli" value={formatTL(summary.productTotal)} />
            <Row
              label="S-Param Güvende hizmet bedeli"
              value={formatTL(summary.paramGuvendeFee)}
            />
            <Row
              label="Kargo ücreti"
              value={
                summary.shippingFee > 0 ? formatTL(summary.shippingFee) : "Ücretsiz"
              }
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSummaryOpen((v) => !v)}
          className="flex w-full items-center justify-between px-4 pt-3"
        >
          <span className="flex items-center gap-1 text-[13px] text-ink-64">
            Toplam tutar
            <svg
              className={`transition-transform ${summaryOpen ? "rotate-180" : ""}`}
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              aria-hidden="true"
            >
              <path d="M4 10l4-4 4 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span className="text-[18px] font-bold text-shb-blue">
            {formatTL(summary.grandTotal)}
          </span>
        </button>
        <div className="px-4 pb-4 pt-3">
          <DemoOrderButton
            key={JSON.stringify([order.itemId, order.quantity, summary.grandTotal])}
            itemId={String(order.itemId)}
            title={product.title}
            details={{
              imageUrl: product.imageUrl,
              unitPrice: product.unitPrice,
              productTotal: summary.productTotal,
              shipping: summary.shippingFee,
              service: summary.paramGuvendeFee,
            }}
            quantity={order.quantity}
            total={summary.grandTotal}
            mobile
          />
        </div>
      </div>

      {/* Telefon bottom sheet */}
      <BottomSheet
        open={phoneSheet}
        onClose={() => setPhoneSheet(false)}
        title="Cep telefon numaranız kayıtlı değil"
        titleDivider
        footer={
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setPhoneSheet(false)}
              className="h-11 flex-1 rounded-[4px] border border-shb-blue text-[15px] font-bold text-shb-blue"
            >
              Daha sonra
            </button>
            <button
              type="button"
              onClick={() => setPhoneSheet(false)}
              className="h-11 flex-1 rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
            >
              Ekle
            </button>
          </div>
        }
      >
        <p className="text-center text-[14px] leading-5 text-ink-64">
          Kayıtlı kartlarınızı görüntülemek ya da yeni kart kaydedebilmek için
          önce cep telefonu numaranızı ekleyin.
        </p>
      </BottomSheet>

      {/* Taksit bottom sheet */}
      <InstallmentSheet
        open={taksitSheet}
        onClose={() => setTaksitSheet(false)}
        plans={order.installmentPlans}
      />

      {/* Sözleşme bottom sheet */}
      <BottomSheet
        open={doc !== null}
        onClose={() => setDoc(null)}
        title={doc?.title}
        footer={
          <button
            type="button"
            onClick={() => setDoc(null)}
            className="h-11 w-full rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
          >
            Kapat
          </button>
        }
      >
        <p className="whitespace-pre-line text-[13px] leading-[20px] text-ink-80">
          {doc?.text}
        </p>
      </BottomSheet>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-ink-64">{label}</span>
      <span className="shrink-0 font-bold text-ink-80">{value}</span>
    </div>
  );
}
