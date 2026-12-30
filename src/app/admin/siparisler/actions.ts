"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";

// Only a demo snapshot. Client totals never establish payment status.
export async function recordDemoOrder(id: string, itemId: string, title: string, quantity: number, total: number, fullName = "", addressId: string | null = null) {
  if (
    typeof id !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id) ||
    typeof itemId !== "string" || !itemId.trim() || itemId.length > 128 ||
    typeof title !== "string" || !title.trim() || title.length > 500 ||
    typeof fullName !== "string" || fullName.length > 500 ||
    (addressId !== null && (typeof addressId !== "string" || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(addressId))) ||
    !Number.isSafeInteger(quantity) || quantity < 1 ||
    !Number.isFinite(total) || total < 0
  ) return false;

  const { error } = await getAdminSupabase().from("demo_orders").upsert(
    { id, item_id: itemId, title, quantity, total, full_name: fullName.trim() || null, address_id: addressId },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) return false;
  revalidatePath("/admin/siparisler");
  return true;
}

export async function deleteDemoOrder(data: FormData) {
  if (!(await getCurrentAdmin())) return;
  const id = data.get("id");
  if (typeof id !== "string" || !id) return;
  const { error } = await getAdminSupabase().from("demo_orders").delete().eq("id", id);
  if (error) throw new Error("Demo siparişi silinemedi.");
  revalidatePath("/admin/siparisler");
}
