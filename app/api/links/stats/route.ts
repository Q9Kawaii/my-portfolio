import { NextResponse } from "next/server";
import { getLinkStats } from "@/lib/link-stats";

// Public read of the visit counters shown at the bottom of /links. Cached for a few seconds at the edge.
export async function GET() {
  try {
    const stats = await getLinkStats();
    if (!stats) return NextResponse.json({ error: "Stats are not configured." }, { status: 503 });
    return NextResponse.json(stats, { headers: { "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30", "Access-Control-Allow-Origin": "*" } });
  } catch (err) {
    console.error("[links] stats failed:", err);
    return NextResponse.json({ error: "Could not load stats." }, { status: 500 });
  }
}
