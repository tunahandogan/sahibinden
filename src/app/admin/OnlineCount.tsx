"use client";

import { useEffect, useState } from "react";

/** Admin paneldeki canlı online ziyaretçi sayacı (8 sn'de bir günceller). */
export function OnlineCount({ initial }: { initial: number }) {
  const [count, setCount] = useState(initial);

  useEffect(() => {
    const controller = new AbortController();
    let loading = false;
    const load = async () => {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const r = await fetch("/api/admin/online", { cache: "no-store", signal: controller.signal });
        const d = (await r.json()) as { ok?: boolean; count?: number };
        if (!controller.signal.aborted && d?.ok && typeof d.count === "number") setCount(d.count);
      } catch {
        // Bağlantı kesilirse son sayıyı koru.
      } finally {
        loading = false;
      }
    };
    const iv = setInterval(load, 8000);
    return () => {
      controller.abort();
      clearInterval(iv);
    };
  }, []);

  return (
    <span className="live-count">
      <span className={count > 0 ? "live-on" : ""} aria-hidden="true" />
      <b>{count}</b> aktif ziyaretçi
    </span>
  );
}
