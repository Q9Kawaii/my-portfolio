"use client";

import { useState } from "react";
import { uploadCertFile } from "@/lib/admin-client";

/** Uploads a certificate (PDF or image) to Firebase and reports its served URL. */
export default function CertFileField({
  value,
  onChange,
}: {
  value?: string;
  onChange: (file: string, fileType: "pdf" | "image" | "") => void;
}) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  async function pick(f: File | undefined) {
    if (!f) return;
    setBusy(true);
    setErr("");
    try {
      const r = await uploadCertFile(f);
      onChange(r.url, r.fileType);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <span className="text-sm font-medium">Certificate file (PDF or image)</span>
      <p className="mt-0.5 text-xs text-muted">Saved on Firebase and opened full screen on the site. PDFs up to 900 KB; images are compressed automatically.</p>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <input
          type="file"
          accept="application/pdf,image/png,image/jpeg,image/webp"
          disabled={busy}
          onChange={(e) => pick(e.target.files?.[0])}
          className="text-sm"
        />
        {busy && <span className="text-xs text-muted">Uploading…</span>}
        {value && !busy && (
          <>
            <a href={value} target="_blank" rel="noopener noreferrer" className="text-sm underline">
              Open current file
            </a>
            <button type="button" onClick={() => onChange("", "")} className="text-sm text-red-600 underline">
              Remove
            </button>
          </>
        )}
      </div>
      {err && <p className="mt-1 text-sm text-red-600">{err}</p>}
    </div>
  );
}
