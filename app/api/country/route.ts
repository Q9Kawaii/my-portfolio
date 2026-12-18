import { NextResponse } from "next/server";

/** Visitor's country code (from the host's edge network). Used to show the USD/PayPal option outside India. */
export async function GET(req: Request) {
  const country = req.headers.get("x-vercel-ip-country") ?? "";
  return NextResponse.json({ country }, { headers: { "Cache-Control": "private, no-store" } });
}
