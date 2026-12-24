"use client";
import { Check, ExternalLink, EyeOff, FileUp, Loader2, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  addNote,
  addNoteCategory,
  deleteNote,
  deleteNoteCategory,
  loadNotes,
  updateNote,
  updateNoteCategory,
  uploadNotePdf,
} from "@/lib/admin-client";
import { formatSize, MAX_PDF_BYTES, NOTE_LIMITS, type Note, type NoteCategory } from "@/lib/notes";
import type { Notify } from "./CollectionEditor";

const btn = "inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-text hover:border-accent disabled:opacity-60";
const field = "w-full border border-line bg-bg p-2.5 text-text focus:border-accent focus:outline-none";

/** Best-effort page count read from the PDF's own page tree; 0 when the file hides it. */
async function guessPages(file: File) {
  try {
    const text = new TextDecoder("latin1").decode(await file.arrayBuffer());
    const counts = [...text.matchAll(/\/Type\s*\/Pages\b[^>]*?\/Count\s+(\d+)/g)].map((m) => Number(m[1]));
    return counts.length ? Math.max(...counts) : 0;
  } catch {
    return 0;
  }
}

export default function NotesPanel({ notify }: { notify: Notify }) {
  const [data, setData] = useState<{ categories: NoteCategory[]; notes: Note[] } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<string | null>(null);
  const [renaming, setRenaming] = useState<{ id: string; name: string } | null>(null);
  const [editing, setEditing] = useState<{ id: string; title: string; description: string; categoryId: string; pages: string } | null>(null);
  const [newCategory, setNewCategory] = useState("");

  // Upload form
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [pages, setPages] = useState("");
  const [progress, setProgress] = useState<number | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const reload = useCallback(
    () =>
      loadNotes()
        .then(setData)
        .catch((e) => {
          setData({ categories: [], notes: [] });
          notify(e instanceof Error ? e.message : "Could not load notes.", "error");
        }),
    [notify],
  );
  useEffect(() => {
    reload();
  }, [reload]);

  const run = async (key: string, fn: () => Promise<unknown>, msg: string) => {
    setBusy(key);
    try {
      await fn();
      await reload();
      notify(msg);
    } catch (e) {
      notify(e instanceof Error ? e.message : "Something went wrong.", "error");
    } finally {
      setBusy(null);
      setConfirm(null);
    }
  };

  if (!data) {
    return (
      <p className="flex items-center gap-2 text-muted">
        <Loader2 size={18} className="animate-spin" aria-hidden /> Loading…
      </p>
    );
  }
  const { categories, notes } = data;
  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? "No category";
  const activeCats = categories.filter((c) => c.active);

  const pickFile = async (f: File | null) => {
    setFile(f);
    if (!f) return;
    if (!title) setTitle(f.name.replace(/\.pdf$/i, "").replace(/[_]+/g, " ").replace(/\s+\d{6}_\d{6}$/, "").trim());
    const n = await guessPages(f);
    setPages(n ? String(n) : "");
  };

  const submitUpload = async () => {
    if (!file) return notify("Choose a PDF first.", "error");
    if (file.type !== "application/pdf" && !/\.pdf$/i.test(file.name)) return notify("Only PDF files.", "error");
    if (file.size > MAX_PDF_BYTES) return notify("PDF must be 100 MB or smaller.", "error");
    if (!title.trim()) return notify("Give the note a title.", "error");
    if (!categoryId) return notify("Pick a category.", "error");
    setBusy("upload");
    setProgress(0);
    try {
      const url = await uploadNotePdf(file, setProgress);
      await addNote({ title, description, categoryId, url, pages: Number(pages) || 0, size: file.size });
      setFile(null);
      setTitle("");
      setDescription("");
      setPages("");
      if (fileRef.current) fileRef.current.value = "";
      await reload();
      notify("Note added: it's live on /notes.");
    } catch (e) {
      notify(e instanceof Error ? e.message : "Upload failed.", "error");
    } finally {
      setBusy(null);
      setProgress(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold text-text">
          Notes{" "}
          <span className="font-mono text-base font-normal text-muted">
            {notes.filter((n) => n.active).length} live / {notes.length} total
          </span>
        </h2>
        <div className="flex gap-2">
          <a href="/notes" target="_blank" rel="noopener noreferrer" className={btn}>
            <ExternalLink size={15} aria-hidden /> View page
          </a>
          <button type="button" onClick={() => { setData(null); reload(); }} className={btn}>
            <RefreshCw size={15} aria-hidden /> Refresh
          </button>
        </div>
      </div>

      {/* Upload */}
      <section className="border-2 border-line bg-surface p-5 shadow-hard" aria-label="Upload a note">
        <h3 className="font-display text-lg font-semibold text-text">Upload a PDF</h3>
        {activeCats.length === 0 ? (
          <p className="mt-2 text-muted">Add a category below first.</p>
        ) : (
          <div className="mt-4 space-y-4">
            <label className="block text-sm text-text">
              PDF file (up to 100 MB)
              <input
                ref={fileRef}
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => pickFile(e.target.files?.[0] ?? null)}
                className="mt-1 block w-full text-sm text-muted file:mr-3 file:rounded-lg file:border file:border-line file:bg-bg file:px-3 file:py-1.5 file:text-text"
              />
              {file && <span className="mt-1 block text-xs text-muted">{file.name} · {formatSize(file.size)}</span>}
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm text-text">
                Title
                <input className={`${field} mt-1`} maxLength={NOTE_LIMITS.title} value={title} onChange={(e) => setTitle(e.target.value)} />
              </label>
              <label className="block text-sm text-text">
                Category
                <select className={`${field} mt-1`} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                  <option value="">Choose…</option>
                  {activeCats.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_8rem]">
              <label className="block text-sm text-text">
                Short description (optional)
                <input className={`${field} mt-1`} maxLength={NOTE_LIMITS.description} value={description} onChange={(e) => setDescription(e.target.value)} />
              </label>
              <label className="block text-sm text-text">
                Pages
                <input className={`${field} mt-1`} inputMode="numeric" value={pages} onChange={(e) => setPages(e.target.value.replace(/\D/g, ""))} />
              </label>
            </div>
            <button type="button" disabled={busy === "upload"} onClick={submitUpload} className={`${btn} border-accent text-accent`}>
              {busy === "upload" ? <Loader2 size={15} className="animate-spin" aria-hidden /> : <FileUp size={15} aria-hidden />}
              {busy === "upload" ? `Uploading ${progress ?? 0}%` : "Upload and publish"}
            </button>
          </div>
        )}
      </section>

      {/* Categories */}
      <section aria-label="Categories">
        <h3 className="font-display text-lg font-semibold text-text">Categories</h3>
        <form
          className="mt-3 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!newCategory.trim()) return;
            run("newcat", () => addNoteCategory(newCategory), "Category added.").then(() => setNewCategory(""));
          }}
        >
          <input className={`${field} max-w-xs`} placeholder="New category, e.g. Networking" maxLength={NOTE_LIMITS.category} value={newCategory} onChange={(e) => setNewCategory(e.target.value)} />
          <button type="submit" disabled={busy === "newcat"} className={btn}>
            <Plus size={15} aria-hidden /> Add
          </button>
        </form>
        <ul className="mt-4 space-y-2">
          {categories.map((c) => {
            const count = notes.filter((n) => n.categoryId === c.id).length;
            return (
              <li key={c.id} className={`flex flex-wrap items-center justify-between gap-3 border bg-surface p-3 ${c.active ? "border-line" : "border-line opacity-70"}`}>
                <div className="min-w-0">
                  {renaming?.id === c.id ? (
                    <input className={field} maxLength={NOTE_LIMITS.category} value={renaming.name} onChange={(e) => setRenaming({ id: c.id, name: e.target.value })} />
                  ) : (
                    <p className="font-semibold text-text">
                      {c.name}{" "}
                      <span className="font-mono text-xs font-normal text-muted">
                        {count} note{count === 1 ? "" : "s"} · {c.active ? "live" : "inactive"}
                      </span>
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {renaming?.id === c.id ? (
                    <>
                      <button type="button" className={btn} disabled={busy === c.id} onClick={() => run(c.id, () => updateNoteCategory(c.id, { name: renaming.name }), "Renamed.").then(() => setRenaming(null))}>
                        <Check size={15} aria-hidden /> Save
                      </button>
                      <button type="button" className={btn} onClick={() => setRenaming(null)}>
                        <X size={15} aria-hidden /> Cancel
                      </button>
                    </>
                  ) : (
                    <>
                      <button type="button" className={btn} onClick={() => setRenaming({ id: c.id, name: c.name })}>
                        <Pencil size={15} aria-hidden /> Rename
                      </button>
                      <button type="button" className={btn} disabled={busy === c.id} onClick={() => run(c.id, () => updateNoteCategory(c.id, { active: !c.active }), c.active ? "Category hidden from the site." : "Category is live.")}>
                        {c.active ? <><EyeOff size={15} aria-hidden /> Deactivate</> : <><Check size={15} aria-hidden /> Activate</>}
                      </button>
                      {!c.active &&
                        (confirm === c.id ? (
                          <>
                            <button type="button" className={`${btn} border-danger text-danger`} disabled={busy === c.id} onClick={() => run(c.id, () => deleteNoteCategory(c.id), "Category deleted.")}>
                              <Trash2 size={15} aria-hidden /> Confirm delete
                            </button>
                            <button type="button" className={btn} onClick={() => setConfirm(null)}>
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button type="button" className={btn} onClick={() => setConfirm(c.id)}>
                            <Trash2 size={15} aria-hidden /> Delete
                          </button>
                        ))}
                    </>
                  )}
                </div>
              </li>
            );
          })}
          {categories.length === 0 && <li className="text-muted">No categories yet.</li>}
        </ul>
      </section>

      {/* Notes */}
      <section aria-label="All notes">
        <h3 className="font-display text-lg font-semibold text-text">All notes</h3>
        <ul className="mt-4 space-y-3">
          {notes.map((n) => (
            <li key={n.id} className={`border-2 bg-surface p-4 shadow-hard ${n.active ? "border-line" : "border-line opacity-70"}`}>
              {editing?.id === n.id ? (
                <div className="space-y-3">
                  <input className={field} maxLength={NOTE_LIMITS.title} value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
                  <input className={field} maxLength={NOTE_LIMITS.description} placeholder="Description" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                  <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                    <select className={field} value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                    <input className={field} inputMode="numeric" placeholder="Pages" value={editing.pages} onChange={(e) => setEditing({ ...editing, pages: e.target.value.replace(/\D/g, "") })} />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className={btn}
                      disabled={busy === n.id}
                      onClick={() => run(n.id, () => updateNote(n.id, { title: editing.title, description: editing.description, categoryId: editing.categoryId, pages: Number(editing.pages) || 0 }), "Saved.").then(() => setEditing(null))}
                    >
                      <Check size={15} aria-hidden /> Save
                    </button>
                    <button type="button" className={btn} onClick={() => setEditing(null)}>
                      <X size={15} aria-hidden /> Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-text">{n.title}</p>
                      <p className="font-mono text-xs text-muted">
                        {catName(n.categoryId)}
                        {n.pages ? ` · ${n.pages} pages` : ""}
                        {n.size ? ` · ${formatSize(n.size)}` : ""}
                      </p>
                      {n.description && <p className="mt-1 text-sm text-muted">{n.description}</p>}
                    </div>
                    <span className={`rounded-full px-2 py-0.5 font-mono text-xs font-semibold uppercase ${n.active ? "bg-accent text-bg" : "border border-line text-text"}`}>{n.active ? "live" : "inactive"}</span>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a href={n.url} target="_blank" rel="noopener noreferrer" className={btn}>
                      <ExternalLink size={15} aria-hidden /> Open PDF
                    </a>
                    <button type="button" className={btn} onClick={() => setEditing({ id: n.id, title: n.title, description: n.description, categoryId: n.categoryId, pages: n.pages ? String(n.pages) : "" })}>
                      <Pencil size={15} aria-hidden /> Edit
                    </button>
                    <button type="button" className={btn} disabled={busy === n.id} onClick={() => run(n.id, () => updateNote(n.id, { active: !n.active }), n.active ? "Hidden from the site." : "Note is live.")}>
                      {n.active ? <><EyeOff size={15} aria-hidden /> Deactivate</> : <><Check size={15} aria-hidden /> Activate</>}
                    </button>
                    {!n.active &&
                      (confirm === n.id ? (
                        <>
                          <button type="button" className={`${btn} border-danger text-danger`} disabled={busy === n.id} onClick={() => run(n.id, () => deleteNote(n.id), "Deleted, PDF removed.")}>
                            <Trash2 size={15} aria-hidden /> Delete for good
                          </button>
                          <button type="button" className={btn} onClick={() => setConfirm(null)}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button type="button" className={btn} onClick={() => setConfirm(n.id)}>
                          <Trash2 size={15} aria-hidden /> Delete
                        </button>
                      ))}
                  </div>
                </>
              )}
            </li>
          ))}
          {notes.length === 0 && <li className="text-muted">No notes yet. Upload one above.</li>}
        </ul>
      </section>
    </div>
  );
}
