import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { listAllProducts } from "@/lib/db/productRepository";
import { formatTL } from "@/lib/format";
import type { Product } from "@/lib/sahibinden/product-types";
import { AdminHeader } from "../AdminHeader";
import { DeleteProductButton } from "./DeleteProductButton";

export const metadata: Metadata = { title: "Ürünler", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  let products: Product[] = [];
  let loadError: string | null = null;
  try {
    products = await listAllProducts();
  } catch (e) {
    loadError = (e as Error).message;
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="products" />

      <main className="catalog-page">
        <div className="page-title flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Ürünler</h1>
            <p className="mt-0.5 text-sm text-slate-500">
              {products.length} ürün
            </p>
          </div>
          <Link
            href="/admin/urunler/yeni"
            className="flex h-10 items-center rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            + Yeni ürün
          </Link>
        </div>

        {loadError && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            Ürün tablosu okunamadı. Supabase SQL Editor&apos;de{" "}
            <code className="font-mono">supabase/products.sql</code> çalıştırılmalı.
            <div className="mt-1 text-xs text-amber-600">({loadError})</div>
          </div>
        )}

        {!loadError && products.length === 0 && (
          <div className="rounded-xl border border-slate-200 bg-white px-5 py-10 text-center text-slate-500">
            Henüz ürün yok.{" "}
            <Link href="/admin/urunler/yeni" className="font-medium text-slate-900 underline">
              İlk ürünü ekle
            </Link>
          </div>
        )}

        {products.length > 0 && (
          <ul className="catalog-grid">
            {products.map(p => (
              <li key={p.id}>
                <div className="catalog-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.imageUrl || "/sites/sahibinden/product.jpg"} loading="lazy" alt="" />
                  <span className={p.isActive ? "published" : ""}>{p.isActive ? "Aktif" : "Pasif"}</span>
                </div>
                <div className="catalog-text">
                  <small>#{p.id}</small>
                  <h2><Link href={`/admin/urunler/${p.id}`}>{p.title}</Link></h2>
                  <strong>{formatTL(p.unitPrice)}</strong>
                </div>
                <div className="catalog-actions">
                  <Link href={`/admin/urunler/${p.id}`}>Düzenle</Link>
                  <Link href={`/param-guvende-siparis-detay?itemId=${p.id}`} target="_blank" rel="noopener noreferrer">Gör ↗</Link>
                  <DeleteProductButton id={p.id} title={p.title} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
