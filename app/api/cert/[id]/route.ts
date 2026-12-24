import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

/** Public: serves a stored certificate. Add ?download=1&name=... to force a download. */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[a-f0-9]{6,40}$/.test(id)) return new Response("Not found", { status: 404 });
  const db = getAdminDb();
  if (!db) return new Response("Unavailable", { status: 503 });

  const snap = await db.collection("certFiles").doc(id).get();
  const raw = snap.get("data");
  const contentType = String(snap.get("contentType") ?? "");
  if (!snap.exists || !raw || (contentType !== "application/pdf" && !contentType.startsWith("image/"))) {
    return new Response("Not found", { status: 404 });
  }
  const bytes = Buffer.from(raw);

  const url = new URL(req.url);
  const ext = contentType === "application/pdf" ? "pdf" : "webp";
  const base =
    (url.searchParams.get("name") ?? "certificate")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "certificate";
  const disposition = url.searchParams.get("download") ? `attachment; filename="${base}.${ext}"` : "inline";

  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": contentType,
      "Content-Length": String(bytes.length),
      "Content-Disposition": disposition,
      "X-Content-Type-Options": "nosniff",
      // A replaced certificate gets a new id, so a stored file never changes.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
