import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/admin/auth";
import { countAddresses } from "@/lib/db/addressRepository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, count: 0 },
      { status: 401, headers: noStore },
    );
  }
  try {
    const count = await countAddresses();
    return NextResponse.json({ ok: true, count }, { headers: noStore });
  } catch {
    return NextResponse.json(
      { ok: false, count: 0 },
      { status: 500, headers: noStore },
    );
  }
}
