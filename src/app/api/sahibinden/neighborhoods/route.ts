import { NextResponse } from "next/server";
import { getNeighborhoods } from "@/lib/sahibinden/neighborhoods";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const districtId = Number(searchParams.get("districtId"));
  if (!Number.isFinite(districtId) || districtId <= 0) {
    return NextResponse.json({ error: "districtId required" }, { status: 400 });
  }
  try {
    const neighborhoods = await getNeighborhoods(districtId);
    return NextResponse.json({ neighborhoods });
  } catch {
    // Upstream başarısızsa formu kilitleme — boş liste dön
    return NextResponse.json({ neighborhoods: [] });
  }
}
