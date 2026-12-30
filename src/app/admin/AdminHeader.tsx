"use client";

import { useRef } from "react";
import Link from "next/link";
import { LogoutButton } from "./LogoutButton";
import { AddressNotifier } from "./AddressNotifier";

import "./admin.css";

const items = [
  ["home", "", "Genel bakış", "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"],
  ["orders", "/siparisler", "İşlemler", "M5 5h14v17l-3-2-4 2-4-2-3 2zM9 5V2h6v3M9 10h6m-6 5h4"],
  ["products", "/urunler", "Ürünler", "M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5"],
  ["visitors", "/ziyaretciler", "Ziyaretçiler", "M2 12h5l3-8 4 16 3-8h5"],
  ["payment", "/odeme", "Ödeme", "M3 5h18v14H3zM3 10h18M7 15h3"],
  ["settings", "/ayarlar", "Site ayarları", "M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z"],
  ["security", "/guvenlik", "Güvenlik", "M12 2l9 4v5q0 7-9 11-9-4-9-11V6zM8 12l3 3 5-6"],
] as const;

export function AdminHeader({
  username,
  active,
}: {
  username: string;
  active?: "home" | "products" | "payment" | "addresses" | "orders" | "visitors" | "security" | "settings";
}) {
  const drawer = useRef<HTMLDialogElement>(null);
  const inOrders = active === "orders" || active === "addresses";
  const brand = (
    <Link href="/admin" className="panel-brand" onClick={() => drawer.current?.close()}>
      Yönetim
    </Link>
  );
  const navigation = (
    <div className="panel-nav">
      <div className="flex items-center justify-between">
        {brand}
        <button className="p-2 text-2xl lg:hidden" aria-label="Menüyü kapat" onClick={() => drawer.current?.close()}>×</button>
      </div>
      <nav aria-label="Yönetim menüsü" onClick={e => {
        if ((e.target as Element).closest("a")) drawer.current?.close();
      }}>
        {items.map(([key, path, label, icon]) => (
          <div key={key}>
            {key === "home" && <p>Menü</p>}
            {key === "payment" && <p>Ayarlar</p>}
            {key === "orders" ? (
              <details open={inOrders}>
                <summary>
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={icon} /></svg>
                  {label}
                  <svg className="panel-chevron" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m6 3 5 5-5 5" /></svg>
                </summary>
                <div className="panel-branch">
                  <Link href="/admin/siparisler" aria-current={active === "orders" ? "page" : undefined}>Siparişler</Link>
                  <Link href="/admin/adresler" aria-current={active === "addresses" ? "page" : undefined}>Adresler</Link>
                </div>
              </details>
            ) : (
              <Link href={"/admin" + path} aria-current={key === active ? "page" : undefined}>
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={icon} /></svg>
                {label}
              </Link>
            )}
          </div>
        ))}
      </nav>
      <div className="admin-profile">
        <span className="truncate text-sm font-semibold">{username}</span>
        <LogoutButton />
      </div>
    </div>
  );

  return (
    <header className="panel-shell">
      <AddressNotifier />
      <aside className="hidden lg:block">{navigation}</aside>
      <div className="flex h-16 items-center justify-between px-4 lg:hidden">
        {brand}
        <button aria-haspopup="dialog" onClick={() => drawer.current?.showModal()} className="flex items-center gap-2 rounded-lg border border-black/10 px-3 py-2 text-sm">
          <svg width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 4h16M1 9h16M1 14h16" /></svg> Menü
        </button>
      </div>
      <dialog ref={drawer} aria-label="Ana menü" onClick={e => {
        if (e.target === e.currentTarget) drawer.current?.close();
      }} className="m-0 h-dvh max-h-none w-72 max-w-[90vw] p-0 backdrop:bg-slate-950/50">
        {navigation}
      </dialog>
    </header>
  );
}
