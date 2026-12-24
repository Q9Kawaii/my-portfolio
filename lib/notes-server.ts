import "server-only";
import { getAdminDb } from "./firebase-admin";
import { NOTE_CATEGORIES_COLLECTION, NOTES_COLLECTION, type Note, type NoteCategory } from "./notes";

type Doc = FirebaseFirestore.QueryDocumentSnapshot;

export const toCategory = (d: Doc): NoteCategory => ({
  id: d.id,
  name: String(d.get("name") ?? ""),
  active: d.get("active") !== false,
  order: Number(d.get("order") ?? 0),
});

export const toNote = (d: Doc): Note => ({
  id: d.id,
  title: String(d.get("title") ?? ""),
  description: String(d.get("description") ?? ""),
  categoryId: String(d.get("categoryId") ?? ""),
  url: String(d.get("url") ?? ""),
  pages: Number(d.get("pages") ?? 0),
  size: Number(d.get("size") ?? 0),
  active: d.get("active") !== false,
  createdAt: d.get("createdAt")?.toDate?.().toISOString() ?? null,
});

/** Every category and note, for the admin panel. */
export async function getAllNotes() {
  const db = getAdminDb();
  if (!db) return null;
  const [cats, notes] = await Promise.all([
    db.collection(NOTE_CATEGORIES_COLLECTION).get(),
    db.collection(NOTES_COLLECTION).get(),
  ]);
  return {
    categories: cats.docs.map(toCategory).sort((a, b) => a.order - b.order),
    notes: notes.docs.map(toNote).sort((a, b) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "")),
  };
}

export type NoteGroup = { category: NoteCategory; notes: Note[] };

/** Active categories with their active notes (oldest first, so a course reads in order). Empty categories are left out. */
export async function getPublicNotes(): Promise<NoteGroup[]> {
  try {
    const all = await getAllNotes();
    if (!all) return [];
    return all.categories
      .filter((c) => c.active)
      .map((category) => ({
        category,
        notes: all.notes
          .filter((n) => n.active && n.categoryId === category.id && n.url)
          .sort((a, b) => (a.createdAt ?? "").localeCompare(b.createdAt ?? "")),
      }))
      .filter((g) => g.notes.length > 0);
  } catch (err) {
    console.error("[notes] read failed:", err instanceof Error ? err.message : err);
    return [];
  }
}
