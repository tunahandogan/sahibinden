import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getOnlineCount } from "@/lib/db/presence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }
  const count = await getOnlineCount();
  return NextResponse.json(
    { ok: true, count },
    { headers: { "Cache-Control": "no-store" } },
  );
}
