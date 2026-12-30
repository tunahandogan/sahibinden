import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { getOnlineVisitors } from "@/lib/db/presence";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, visitors: [] },
      { status: 401, headers: noStore },
    );
  }
  const visitors = await getOnlineVisitors();
  return NextResponse.json({ ok: true, visitors }, { headers: noStore });
}
