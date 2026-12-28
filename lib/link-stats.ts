import "server-only";
import { FieldPath, FieldValue, Timestamp } from "firebase-admin/firestore";
import { getAdminDb } from "./firebase-admin";

// Visit counters for /links. Firestore rules deny all client access to these collections;
// everything goes through the API routes with the Admin SDK. No personal data is stored:
// a visitor is a random id the browser makes up, and IP addresses are never saved.
// Each page or site has its own counters ("scope"). The main portfolio ("home") keeps the original
// collections; every other scope gets its own, so its unique-visitor count is its own.
export const SCOPES = ["home", "notes", "news", "design", "testperipherals"] as const;
export type Scope = (typeof SCOPES)[number];
export const parseScope = (v: unknown): Scope => (SCOPES as readonly string[]).includes(v as string) ? (v as Scope) : "home";
const names = (scope: Scope) => {
  const sfx = scope === "home" ? "" : `_${scope}`;
  return { DAYS: `linkDays${sfx}`, VISITORS: `linkVisitors${sfx}`, TOTALS: `linkStats/totals${sfx}` };
};
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000; // days roll over at midnight India time
const LIVE_WINDOW_MS = 90 * 1000;

export type LinkStats = { live: number; week: number; month: number; year: number; unique: number };

const dayKey = (t: number) => new Date(t + IST_OFFSET_MS).toISOString().slice(0, 10);

/** Counts a heartbeat or a new visit. `view` is true once per browser session. */
export async function recordVisit(id: string, view: boolean, scope: Scope = "home"): Promise<boolean> {
  const db = getAdminDb();
  if (!db) return false;
  const { DAYS, VISITORS, TOTALS } = names(scope);
  const visitor = db.collection(VISITORS).doc(id);
  const totals = db.doc(TOTALS);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(visitor);
    const now = Timestamp.now();
    if (snap.exists) {
      tx.update(visitor, { lastSeen: now });
    } else {
      tx.set(visitor, { firstSeen: now, lastSeen: now });
      tx.set(totals, { unique: FieldValue.increment(1) }, { merge: true });
    }
    if (view) tx.set(db.collection(DAYS).doc(dayKey(Date.now())), { views: FieldValue.increment(1) }, { merge: true });
  });
  return true;
}

/** Views for the last 7 days, this month and this year, people on the page right now, and all-time unique visitors. */
export async function getLinkStats(scope: Scope = "home"): Promise<LinkStats | null> {
  const db = getAdminDb();
  if (!db) return null;
  const { DAYS, VISITORS, TOTALS } = names(scope);
  const now = Date.now();
  const today = dayKey(now);
  const month = today.slice(0, 7);
  const yearStart = `${today.slice(0, 4)}-01-01`;
  const weekStart = dayKey(now - 6 * 24 * 60 * 60 * 1000);
  const from = weekStart < yearStart ? weekStart : yearStart;

  const [days, live, totals] = await Promise.all([
    db.collection(DAYS).where(FieldPath.documentId(), ">=", from).where(FieldPath.documentId(), "<=", today).get(),
    db.collection(VISITORS).where("lastSeen", ">=", Timestamp.fromMillis(now - LIVE_WINDOW_MS)).count().get(),
    db.doc(TOTALS).get(),
  ]);

  let week = 0;
  let monthViews = 0;
  let year = 0;
  for (const d of days.docs) {
    const views = Number(d.get("views") ?? 0);
    if (d.id >= weekStart) week += views;
    if (d.id.startsWith(month)) monthViews += views;
    if (d.id >= yearStart) year += views;
  }
  return { live: live.data().count, week, month: monthViews, year, unique: Number(totals.get("unique") ?? 0) };
}
