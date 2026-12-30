import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const BUCKET = "product-images";
const MAX_BYTES = 5 * 1024 * 1024;
const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
};
const noStore = { "Cache-Control": "no-store" } as const;

export async function POST(req: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, error: "Yetkisiz." },
      { status: 401, headers: noStore },
    );
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek." },
      { status: 400, headers: noStore },
    );
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Dosya bulunamadı." },
      { status: 400, headers: noStore },
    );
  }
  const ext = EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      { ok: false, error: "Yalnızca PNG, JPG, WEBP veya GIF." },
      { status: 415, headers: noStore },
    );
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Dosya en fazla 5 MB olabilir." },
      { status: 413, headers: noStore },
    );
  }

  const path = `products/${randomUUID()}.${ext}`;
  const supa = getAdminSupabase();
  const bytes = await file.arrayBuffer();
  const { error } = await supa.storage.from(BUCKET).upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    return NextResponse.json(
      { ok: false, error: `Yüklenemedi: ${error.message}` },
      { status: 500, headers: noStore },
    );
  }
  const { data } = supa.storage.from(BUCKET).getPublicUrl(path);
  return NextResponse.json(
    { ok: true, url: data.publicUrl },
    { headers: noStore },
  );
}
