import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import sharp from "sharp";
import { verifyAdmin } from "@/lib/admin-auth";
import { getAdminDb } from "@/lib/firebase-admin";

export const runtime = "nodejs";

// A Firestore document holds at most 1 MiB, so files are kept under this.
const MAX_STORED = 900 * 1024;
const MAX_UPLOAD = 4 * 1024 * 1024;

/** Admin-only: saves a certificate (PDF or image) in Firestore and returns its public URL. */
export async function POST(req: Request) {
  if (!(await verifyAdmin(req))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getAdminDb();
  if (!db) return NextResponse.json({ error: "Database is not configured." }, { status: 503 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file provided." }, { status: 400 });
  if (file.size > MAX_UPLOAD) return NextResponse.json({ error: "File must be 4 MB or smaller." }, { status: 413 });

  const input = Buffer.from(await file.arrayBuffer());
  let data: Buffer;
  let contentType: string;
  let fileType: "pdf" | "image";

  if (file.type === "application/pdf" && input.subarray(0, 4).toString() === "%PDF") {
    if (input.length > MAX_STORED) {
      return NextResponse.json(
        { error: "PDF is over 900 KB. Compress it, or upload the certificate as an image." },
        { status: 413 },
      );
    }
    data = input;
    contentType = "application/pdf";
    fileType = "pdf";
  } else if (/^image\/(png|jpeg|webp|avif)$/.test(file.type)) {
    // Re-encode to WebP and shrink until it fits.
    let out: Buffer | null = null;
    for (const [width, quality] of [[2200, 85], [2000, 78], [1600, 70], [1200, 62]] as const) {
      const buf = await sharp(input).rotate().resize({ width, withoutEnlargement: true }).webp({ quality }).toBuffer();
      if (buf.length <= MAX_STORED) {
        out = buf;
        break;
      }
    }
    if (!out) return NextResponse.json({ error: "Image is too large to store." }, { status: 413 });
    data = out;
    contentType = "image/webp";
    fileType = "image";
  } else {
    return NextResponse.json({ error: "Use a PDF, PNG, JPEG or WebP file." }, { status: 415 });
  }

  const id = randomBytes(9).toString("hex");
  await db.collection("certFiles").doc(id).set({ data, contentType, size: data.length, createdAt: new Date() });
  return NextResponse.json({ url: `/api/cert/${id}`, fileType });
}
