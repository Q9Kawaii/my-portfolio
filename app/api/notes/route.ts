import { del } from "@vercel/blob";
import { FieldValue } from "firebase-admin/firestore";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";
import { isBlobPdfUrl, NOTE_CATEGORIES_COLLECTION, NOTE_LIMITS, NOTES_COLLECTION } from "@/lib/notes";
import { getAllNotes } from "@/lib/notes-server";

// Study notes. Firestore rules deny all client access to these collections; the admin panel
// goes through here (Admin SDK) and the public page reads them on the server.
const ID_RE = /^[A-Za-z0-9]{1,64}$/;
const json = (error: string, status: number) => NextResponse.json({ error }, { status });
const refreshSite = () => {
  revalidatePath("/notes");
  revalidatePath("/sitemap.xml");
};
const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const count = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? Math.round(v) : 0);

async function admin(req: Request) {
  if (!(await verifyAdmin(req))) return { error: json("Unauthorized", 401) };
  const db = getAdminDb();
  if (!db) return { error: json("Notes storage is not configured.", 503) };
  return { db };
}

/** Admin: every category and note, active or not. */
export async function GET(req: Request) {
  const r = await admin(req);
  if ("error" in r) return r.error;
  const all = await getAllNotes();
  return NextResponse.json(all ?? { categories: [], notes: [] });
}

/** Admin: add a category or a note. */
export async function POST(req: Request) {
  const r = await admin(req);
  if ("error" in r) return r.error;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return json("Invalid request.", 400);

  if (b.kind === "category") {
    const name = text(b.name, NOTE_LIMITS.category);
    if (!name) return json("Give the category a name.", 400);
    const snap = await r.db.collection(NOTE_CATEGORIES_COLLECTION).get();
    const order = snap.docs.reduce((m, d) => Math.max(m, Number(d.get("order") ?? 0)), 0) + 1;
    const ref = await r.db.collection(NOTE_CATEGORIES_COLLECTION).add({ name, active: true, order, createdAt: FieldValue.serverTimestamp() });
    refreshSite();
    return NextResponse.json({ id: ref.id });
  }

  if (b.kind === "note") {
    const title = text(b.title, NOTE_LIMITS.title);
    const categoryId = typeof b.categoryId === "string" ? b.categoryId : "";
    if (!title) return json("Give the note a title.", 400);
    if (!isBlobPdfUrl(b.url)) return json("Upload a PDF first.", 400);
    if (!ID_RE.test(categoryId) || !(await r.db.collection(NOTE_CATEGORIES_COLLECTION).doc(categoryId).get()).exists) {
      return json("Pick a category.", 400);
    }
    const ref = await r.db.collection(NOTES_COLLECTION).add({
      title,
      description: text(b.description, NOTE_LIMITS.description),
      categoryId,
      url: b.url,
      pages: count(b.pages),
      size: count(b.size),
      active: true,
      createdAt: b.createdAt && typeof b.createdAt === "string" && !Number.isNaN(Date.parse(b.createdAt)) ? new Date(b.createdAt) : FieldValue.serverTimestamp(),
    });
    refreshSite();
    return NextResponse.json({ id: ref.id });
  }
  return json("Unknown request.", 400);
}

/** Admin: rename, activate or deactivate. */
export async function PATCH(req: Request) {
  const r = await admin(req);
  if ("error" in r) return r.error;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b.id !== "string" || !ID_RE.test(b.id)) return json("Invalid id.", 400);
  const col = b.kind === "category" ? NOTE_CATEGORIES_COLLECTION : b.kind === "note" ? NOTES_COLLECTION : null;
  if (!col) return json("Unknown request.", 400);

  const update: Record<string, unknown> = {};
  if (typeof b.active === "boolean") update.active = b.active;
  if (b.kind === "category") {
    if (b.name !== undefined) {
      const name = text(b.name, NOTE_LIMITS.category);
      if (!name) return json("Give the category a name.", 400);
      update.name = name;
    }
  } else {
    if (b.title !== undefined) {
      const title = text(b.title, NOTE_LIMITS.title);
      if (!title) return json("Give the note a title.", 400);
      update.title = title;
    }
    if (b.description !== undefined) update.description = text(b.description, NOTE_LIMITS.description);
    if (b.pages !== undefined) update.pages = count(b.pages);
    if (b.categoryId !== undefined) {
      const id = typeof b.categoryId === "string" ? b.categoryId : "";
      if (!ID_RE.test(id) || !(await r.db.collection(NOTE_CATEGORIES_COLLECTION).doc(id).get()).exists) return json("Pick a category.", 400);
      update.categoryId = id;
    }
  }
  if (!Object.keys(update).length) return json("Nothing to update.", 400);
  const ref = r.db.collection(col).doc(b.id);
  if (!(await ref.get()).exists) return json("Not found.", 404);
  await ref.update(update);
  refreshSite();
  return NextResponse.json({ ok: true });
}

/** Admin: delete a note or category, but only once it has been deactivated. */
export async function DELETE(req: Request) {
  const r = await admin(req);
  if ("error" in r) return r.error;
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b.id !== "string" || !ID_RE.test(b.id)) return json("Invalid id.", 400);

  if (b.kind === "note") {
    const ref = r.db.collection(NOTES_COLLECTION).doc(b.id);
    const snap = await ref.get();
    if (!snap.exists) return json("Not found.", 404);
    if (snap.get("active") !== false) return json("Deactivate the note before deleting it.", 409);
    const url = String(snap.get("url") ?? "");
    await ref.delete();
    // The file goes too, unless another note still points at it.
    if (isBlobPdfUrl(url) && (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)) {
      const shared = await r.db.collection(NOTES_COLLECTION).where("url", "==", url).limit(1).get();
      if (shared.empty) await del(url).catch((e) => console.error("[notes] blob delete failed:", e instanceof Error ? e.message : e));
    }
    refreshSite();
    return NextResponse.json({ ok: true });
  }

  if (b.kind === "category") {
    const ref = r.db.collection(NOTE_CATEGORIES_COLLECTION).doc(b.id);
    const snap = await ref.get();
    if (!snap.exists) return json("Not found.", 404);
    if (snap.get("active") !== false) return json("Deactivate the category before deleting it.", 409);
    const inUse = await r.db.collection(NOTES_COLLECTION).where("categoryId", "==", b.id).limit(1).get();
    if (!inUse.empty) return json("Move or delete this category's notes first.", 409);
    await ref.delete();
    refreshSite();
    return NextResponse.json({ ok: true });
  }
  return json("Unknown request.", 400);
}
