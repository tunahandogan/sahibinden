import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400, headers: noStore });
  }
  const rec = (body ?? {}) as Record<string, unknown>;
  const sid =
    typeof rec.sessionId === "string" ? rec.sessionId.slice(0, 64) : "";
  const path = typeof rec.path === "string" ? rec.path.slice(0, 200) : null;
  if (!sid) {
    return NextResponse.json({ ok: false }, { status: 400, headers: noStore });
  }

  try {
    const supa = getAdminSupabase();
    await supa.from("presence").upsert(
      { session_id: sid, path, last_seen: new Date().toISOString() },
      { onConflict: "session_id" },
    );
    // Ara sıra eski kayıtları temizle (5 dk+).
    if (Math.random() < 0.1) {
      await supa
        .from("presence")
        .delete()
        .lt("last_seen", new Date(Date.now() - 5 * 60 * 1000).toISOString());
    }
  } catch {
    // sayaç kritik değil; sessizce geç
  }
  return NextResponse.json({ ok: true }, { headers: noStore });
}
