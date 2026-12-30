import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getProductById } from "@/lib/db/productRepository";
import { AdminHeader } from "../../AdminHeader";
import { ProductForm } from "../ProductForm";
import { updateProductAction } from "../actions";

export const metadata: Metadata = { title: "Ürünü düzenle", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");

  const { id } = await params;
  const product = await getProductById(id);
  if (!product) notFound();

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
        <h1 className="mb-1 mt-2 text-2xl font-bold text-slate-900">
          Ürünü düzenle
        </h1>
        <p className="mb-6 break-all font-mono text-xs text-slate-500">{product.id}</p>
        <div className="editor-body">
          <ProductForm
            action={updateProductAction}
            initial={product}
            mode="edit"
            submitLabel="Kaydet"
          />
        </div>
      </main>
    </div>
  );
}
