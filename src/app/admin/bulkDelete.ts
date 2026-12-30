"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";

type List = "orders" | "addresses";

async function getScope(list: List, cutoff: string) {
  if (!(await getCurrentAdmin())) return null;
  if (list !== "orders" && list !== "addresses") return null;
  if (typeof cutoff !== "string" || !Number.isFinite(Date.parse(cutoff))) return null;
  const table = list === "orders" ? "demo_orders" : "addresses";
  const db = getAdminSupabase();
  const { count, error } = await db.from(table)
    .select("id", { count: "exact", head: true }).lte("created_at", cutoff);
  if (error || count == null) return null;
  return { db, table, count };
}

export async function countForDeletion(list: List, cutoff: string) {
  return (await getScope(list, cutoff))?.count ?? null;
}

export async function deleteAllRecords(list: List, cutoff: string, expected: number) {
  const scope = await getScope(list, cutoff);
  if (!scope) return "İşlem yapılamadı. Oturumunuzu kontrol edin.";
  if (!expected || scope.count !== expected) return "Liste değişti. Sayfayı yenileyip tekrar deneyin.";
  const { error } = await scope.db.from(scope.table).delete().lte("created_at", cutoff);
  if (error) return "Kayıtlar silinemedi. Lütfen tekrar deneyin.";
  revalidatePath("/admin/siparisler");
  revalidatePath("/admin/adresler");
  return null;
}
