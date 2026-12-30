"use client";

import { useId, useRef, useState } from "react";
import { recordDemoOrder } from "@/app/admin/siparisler/actions";
import { loadAddress, newRequestId, submittedAddressId } from "@/lib/sahibinden/address";
import { createDeliveryPreview } from "@/lib/sahibinden/createDeliveryPreview";



type Props = {
  itemId: string;
  title: string;
  quantity: number;
  total: number;
  details: {
    imageUrl: string;
    unitPrice: number;
    productTotal: number;
    shipping: number;
    service: number;
  };
  mobile?: boolean;
};

export function DemoOrderButton({ itemId, title, quantity, total, details, mobile }: Props) {
  const titleId = useId();
  const simulationDialog = useRef<HTMLDialogElement>(null);
  const requestId = useRef<string | null>(null);
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");

  async function submitDemo() {
    if (status === "saving") return;
    setStatus("saving");
    simulationDialog.current?.showModal();
    try {
      requestId.current ??= newRequestId();
      const address = loadAddress();
      const fullName = [address?.firstName, address?.lastName]
        .map((part) => typeof part === "string" ? part.trim() : "")
        .filter(Boolean)
        .join(" ");
      const saved = await recordDemoOrder(
        requestId.current, itemId, title, quantity, total, fullName, submittedAddressId(itemId),
      );
      if (!saved) {
        simulationDialog.current?.close();
        setStatus("error");
        return;
      }
      const number = Array.from(crypto.getRandomValues(new Uint32Array(3)),
        (value) => String(value % 10000).padStart(4, "0"),
      ).join("");
      let resultUrl = "/siparis-sonucu";
      try {
        sessionStorage.setItem(`demo-order:${number}`, JSON.stringify({
          title, quantity, total, details, savedAt: Date.now(),
          delivery: createDeliveryPreview(address),
        }));
        resultUrl += `#${encodeURIComponent(number)}`;
      } catch {
        // The order was saved even if browser storage is unavailable.
      }
      window.location.replace(resultUrl);
    } catch {
      simulationDialog.current?.close();
      setStatus("error");
    }
  }

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={submitDemo}
        disabled={status === "saving"}
        className={mobile
            ? "h-11 w-full rounded-[4px] bg-shb-blue text-[15px] font-bold text-white"
            : "mt-4 h-11 w-full rounded bg-shb-blue text-[14px] font-bold text-white transition-colors hover:bg-shb-blue-hover"}
      >
        {status === "saving" ? "Kaydediliyor…" : "Ödemeyi tamamla"}
      </button>
      {status === "error" && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          Sipariş kaydedilemedi. Lütfen tekrar deneyin.
        </p>
      )}
      <dialog
        ref={simulationDialog}
        onCancel={(event) => {
          if (status === "saving") event.preventDefault();
        }}
        aria-labelledby={titleId}
        className={mobile
            ? "fixed inset-x-0 top-auto bottom-0 m-0 w-full max-w-none rounded-t-2xl px-5 pt-7 pb-[calc(1.5rem+env(safe-area-inset-bottom))] bg-white text-center text-gray-900 shadow-xl backdrop:bg-black/50"
            : "m-auto w-[400px] max-w-[92vw] rounded-xl p-8 bg-white text-center text-gray-900 shadow-xl backdrop:bg-black/50"}
      >
        {status === "saving" && (
          <span
            aria-hidden="true"
            className="mx-auto mb-4 block size-10 rounded-full border-4 border-gray-200 border-t-shb-blue motion-safe:animate-spin"
          />
        )}
        <h2 id={titleId} aria-live="polite" className="text-lg font-bold">
          Siparişiniz oluşturuluyor…
        </h2>
      </dialog>
    </>
  );
}
