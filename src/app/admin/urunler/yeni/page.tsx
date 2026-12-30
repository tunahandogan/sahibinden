import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { AdminHeader } from "../../AdminHeader";
import { ProductForm } from "../ProductForm";
import { createProductAction } from "../actions";

export const metadata: Metadata = { title: "Yeni ürün", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  return (
    <div className="min-h-screen bg-slate-100">
      <AdminHeader username={admin.username} active="products" />
      <main className="editor-page">
        <Link
          href="/admin/urunler"
          className="text-sm text-slate-500 hover:text-slate-700"
        >
          ← Ürünler
        </Link>
        <h1 className="mb-6 mt-2 text-2xl font-bold text-slate-900">
          Yeni ürün
        </h1>
        <div className="editor-body">
          <ProductForm
            action={createProductAction}
            mode="create"
            submitLabel="Ürünü ekle"
          />
        </div>
      </main>
    </div>
  );
}
