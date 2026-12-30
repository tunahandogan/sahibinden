import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getOnlineSessionIds } from "@/lib/db/presence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, ids: [] },
      { status: 401, headers: noStore },
    );
  }
  const ids = await getOnlineSessionIds();
  return NextResponse.json(
    { ok: true, ids: Array.from(ids) },
    { headers: noStore },
  );
}
