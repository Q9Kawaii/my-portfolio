import { NextResponse } from "next/server";
import { getLinkStats, parseScope, recordVisit } from "@/lib/link-stats";
import { clientIp, createRateLimiter } from "@/lib/rate-limit";

// Public beacon from the /links page: "this browser is here" (and, once per session, "this is a new visit").
// Tabs ping every 45 seconds while open, so the limit leaves room for a few tabs and no more.
const limited = createRateLimiter(240, 60 * 60 * 1000);
const ID_RE = /^[A-Za-z0-9-]{16,64}$/;
const BOT_RE = /bot|crawl|spider|slurp|preview|headless|lighthouse|monitor|curl|wget|python|node-fetch/i;
const ALLOWED_ORIGIN = /^https?:\/\/((www\.)?yashdingar\.in|localhost(:\d+)?)$/;

export async function POST(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  if (!ALLOWED_ORIGIN.test(origin) || BOT_RE.test(req.headers.get("user-agent") ?? "")) {
    return new NextResponse(null, { status: 204 });
  }
  const body = (await req.json().catch(() => null)) as { id?: unknown; view?: unknown; scope?: unknown } | null;
  if (typeof body?.id !== "string" || !ID_RE.test(body.id)) return NextResponse.json({ ok: false }, { status: 400 });
  if (limited(clientIp(req))) return NextResponse.json({ ok: false }, { status: 429 });
  try {
    const scope = parseScope(body.scope);
    const ok = await recordVisit(body.id, body.view === true, scope);
    // Send the fresh numbers back in the same response: one round trip, and never a stale edge-cached copy.
    const stats = ok ? await getLinkStats(scope).catch(() => null) : null;
    return NextResponse.json({ ok, stats }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[links] visit failed:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
