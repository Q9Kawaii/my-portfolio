import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { NextResponse } from "next/server";
import { verifyAdmin } from "@/lib/admin-auth";
import { MAX_PDF_BYTES } from "@/lib/notes";

// Direct-to-Blob upload for note PDFs. The browser sends the file straight to Vercel Blob
// (functions can't take bodies over 4.5 MB); this route only hands out a short-lived token,
// and only to the signed-in admin.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as HandleUploadBody | null;
  if (!body) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  if (!(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID)) {
    return NextResponse.json({ error: "Vercel Blob is not configured." }, { status: 503 });
  }
  try {
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await verifyAdmin(req))) throw new Error("Unauthorized");
        if (!pathname.startsWith("portfolio/notes/") || !pathname.toLowerCase().endsWith(".pdf")) throw new Error("Invalid file name.");
        return { allowedContentTypes: ["application/pdf"], maximumSizeInBytes: MAX_PDF_BYTES, addRandomSuffix: true };
      },
    });
    return NextResponse.json(result);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: msg }, { status: msg === "Unauthorized" ? 401 : 400 });
  }
}
