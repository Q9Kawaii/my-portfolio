// Study notes shown on /notes. Types and small helpers shared by the public page, the admin panel and the API.

export type NoteCategory = {
  id: string;
  name: string;
  /** Inactive categories (and their notes) are hidden from the public page. */
  active: boolean;
  order: number;
};

export type Note = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  /** Public PDF address (Vercel Blob). */
  url: string;
  /** 0 when unknown. */
  pages: number;
  /** File size in bytes, 0 when unknown. */
  size: number;
  /** Inactive notes are hidden from the public page. A note can be deleted only once inactive. */
  active: boolean;
  createdAt: string | null;
};

export const NOTE_LIMITS = { title: 120, description: 400, category: 40 } as const;
export const NOTES_COLLECTION = "notes";
export const NOTE_CATEGORIES_COLLECTION = "noteCategories";
export const MAX_PDF_BYTES = 100 * 1024 * 1024;

export function formatSize(bytes: number) {
  if (!bytes) return "";
  return bytes >= 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Only files this app stored in Vercel Blob are accepted as note PDFs. */
export function isBlobPdfUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  try {
    const u = new URL(url);
    return u.protocol === "https:" && u.hostname.endsWith(".public.blob.vercel-storage.com") && u.pathname.toLowerCase().endsWith(".pdf");
  } catch {
    return false;
  }
}
