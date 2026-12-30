"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { saveSiteSettings } from "@/lib/db/siteSettingsAdmin";

export type SettingsFormState = { ok: boolean; error?: string; saved?: boolean };

function str(fd: FormData, k: string): string {
  return ((fd.get(k) as string) ?? "").trim();
}

export async function saveSettingsAction(
  _prev: SettingsFormState,
  fd: FormData,
): Promise<SettingsFormState> {
  const admin = await getCurrentAdmin();
  if (!admin) return { ok: false, error: "Yetkisiz." };

  try {
    await saveSiteSettings({
      title: str(fd, "title"),
      logoUrl: str(fd, "logoUrl"),
      contactPhone: str(fd, "contactPhone"),
      contactEmail: str(fd, "contactEmail"),
      maintenance: fd.get("maintenance") === "on",
    });
  } catch (e) {
    return { ok: false, error: `Kaydedilemedi: ${(e as Error).message}` };
  }
  revalidatePath("/admin/ayarlar");
  revalidatePath("/", "layout");
  return { ok: true, saved: true };
}
