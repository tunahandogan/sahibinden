"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import {
  createProduct,
  updateProduct,
  deleteProduct,
  productIdExists,
} from "@/lib/db/productRepository";
import type { ProductInput } from "@/lib/sahibinden/product-types";

export type FormState = { ok: boolean; error?: string };

async function ensureAdmin() {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
}

function numField(fd: FormData, name: string, fallback = 0): number {
  const raw = fd.get(name);
  if (typeof raw !== "string" || raw.trim() === "") return fallback;
  const n = Number(raw.replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}

function strField(fd: FormData, name: string): string {
  const raw = fd.get(name);
  return typeof raw === "string" ? raw.trim() : "";
}

/** Formdan ProductInput üretir. Yüzde alanları (%) ondalığa çevrilir. */
function parse(fd: FormData): ProductInput {
  return {
    id: strField(fd, "id"),
    title: strField(fd, "title"),
    imageUrl: strField(fd, "imageUrl"),
    unitPrice: numField(fd, "unitPrice"),
    paramGuvendeRate: numField(fd, "paramGuvendeRatePct", 5) / 100,
    shippingFee: numField(fd, "shippingFee"),
    installmentMonths: Math.max(1, Math.round(numField(fd, "installmentMonths", 3))),
    installmentSurchargeRate: numField(fd, "installmentSurchargePct", 8.08) / 100,
    shipsInBusinessDays: Math.max(
      0,
      Math.round(numField(fd, "shipsInBusinessDays", 1)),
    ),
    description: strField(fd, "description"),
    isActive: fd.get("isActive") === "on" || fd.get("isActive") === "true",
    sortOrder: Math.round(numField(fd, "sortOrder", 0)),
  };
}

function validate(input: ProductInput): string | null {
  if (!input.title) return "Başlık zorunlu.";
  if (input.unitPrice < 0) return "Fiyat negatif olamaz.";
  if (input.installmentMonths < 1) return "Taksit sayısı en az 1 olmalı.";
  return null;
}

export async function createProductAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await ensureAdmin();
  const input = parse(fd);
  if (!input.id) input.id = randomBytes(12).toString("hex"); // 24 haneli
  const err = validate(input);
  if (err) return { ok: false, error: err };
  try {
    if (await productIdExists(input.id)) {
      return { ok: false, error: "Bu ID zaten kullanılıyor." };
    }
    await createProduct(input);
  } catch (e) {
    return { ok: false, error: `Kaydedilemedi: ${(e as Error).message}` };
  }
  revalidatePath("/admin/urunler");
  revalidatePath("/param-guvende-siparis-detay");
  redirect("/admin/urunler");
}

export async function updateProductAction(
  _prev: FormState,
  fd: FormData,
): Promise<FormState> {
  await ensureAdmin();
  const input = parse(fd);
  if (!input.id) return { ok: false, error: "Ürün ID bulunamadı." };
  const err = validate(input);
  if (err) return { ok: false, error: err };
  try {
    await updateProduct(input.id, input);
  } catch (e) {
    return { ok: false, error: `Güncellenemedi: ${(e as Error).message}` };
  }
  revalidatePath("/admin/urunler");
  revalidatePath("/param-guvende-siparis-detay");
  redirect("/admin/urunler");
}

export async function deleteProductAction(fd: FormData): Promise<void> {
  await ensureAdmin();
  const id = strField(fd, "id");
  if (!id) return;
  await deleteProduct(id);
  revalidatePath("/admin/urunler");
}
