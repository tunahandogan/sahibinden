"use client";

import { useEffect, useState } from "react";
import type { Visitor } from "@/lib/db/presence";

function pageLabel(path: string | null): string {
  if (!path) return "—";
  if (path.startsWith("/param-guvende-odeme")) return "Ödeme";
  if (path.startsWith("/param-guvende-siparis-detay-adres")) return "Adres";
  if (path.startsWith("/param-guvende-siparis-detay")) return "Ürün bilgileri";
  if (path === "/") return "Ana sayfa";
  return path;
}

function ago(iso: string, now: number): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000));
  if (s < 5) return "şimdi";
  if (s < 60) return `${s} sn önce`;
  return `${Math.round(s / 60)} dk önce`;
}

export function VisitorsLive({ initial }: { initial: Visitor[] }) {
  const [visitors, setVisitors] = useState<Visitor[]>(initial);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    let alive = true;
    async function poll() {
      if (document.hidden) return;
      try {
        const res = await fetch("/api/admin/visitors", {
          credentials: "same-origin",
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { visitors?: Visitor[] };
        if (alive) setVisitors(data.visitors ?? []);
      } catch {
        /* yoksay */
      }
    }
    const iv = setInterval(poll, 5000);
    const tick = setInterval(() => {
      if (!document.hidden) setNow(Date.now());
    }, 1000);
    poll();
    return () => {
      alive = false;
      clearInterval(iv);
      clearInterval(tick);
    };
  }, []);

  return (
    <div>
      <div className="visitors-heading">
        <span className="live-count"><span className={visitors.length ? "live-on" : ""} aria-hidden="true" />
          <b>{visitors.length}</b> aktif ziyaretçi
        </span>
      </div>
      {visitors.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center text-sm text-slate-500">
          Şu an sitede aktif ziyaretçi yok.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-medium">Ziyaretçi</th>
                <th className="px-4 py-3 font-medium">Bulunduğu sayfa</th>
                <th className="px-4 py-3 font-medium">Son hareket</th>
              </tr>
            </thead>
            <tbody>
              {visitors.map((v) => (
                <tr
                  key={v.session_id}
                  className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50"
                >
                  <td data-label="Ziyaretçi" className="px-4 py-3 font-mono text-xs text-slate-500">
                    #{v.session_id.slice(0, 8)}
                  </td>
                  <td data-label="Sayfa" className="px-4 py-3 text-slate-800">
                    {pageLabel(v.path)}
                  </td>
                  <td data-label="Son hareket" className="whitespace-nowrap px-4 py-3 text-slate-500">
                    {ago(v.last_seen, now)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
