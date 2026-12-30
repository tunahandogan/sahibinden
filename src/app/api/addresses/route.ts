import { NextRequest, NextResponse } from "next/server";
import { getAdminSupabase } from "@/lib/supabase/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" } as const;

function str(v: unknown, max = 500): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Geçersiz istek." },
      { status: 400, headers: noStore },
    );
  }

  const row = {
    ...(typeof body.id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(body.id)
      ? { id: body.id } : {}),
    address_name: str(body.addressName, 120),
    first_name: str(body.firstName, 120),
    last_name: str(body.lastName, 120),
    phone: str(body.phone, 20).replace(/\D/g, "").slice(0, 10),
    il: str(body.il, 80),
    ilce: str(body.ilce, 80),
    mahalle: str(body.mahalle, 120),
    address_text: str(body.addressText, 1000),
    item_id: str(body.itemId, 64),
    session_id: str(body.sessionId, 64),
  };

  // Zorunlu alanlar eksikse kaydetme.
  if (
    !row.first_name ||
    !row.last_name ||
    row.phone.length !== 10 ||
    !row.il ||
    !row.ilce ||
    !row.mahalle ||
    !row.address_text
  ) {
    return NextResponse.json(
      { ok: false, error: "Eksik alan." },
      { status: 422, headers: noStore },
    );
  }

  try {
    const supa = getAdminSupabase();
    const { error } = await supa.from("addresses").insert(row);
    if (error) {
      return NextResponse.json(
        { ok: false, error: error.message },
        { status: 500, headers: noStore },
      );
    }
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: (e as Error).message },
      { status: 500, headers: noStore },
    );
  }

  return NextResponse.json({ ok: true }, { headers: noStore });
}
