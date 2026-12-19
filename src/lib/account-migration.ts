import 'server-only';
import { FieldValue, GeoPoint, Timestamp } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase-admin';
import { fapshiStatus } from '@/lib/fapshi-server';
import { PRICES } from '@/lib/pricing';

/**
 * Moving students from the previous Firebase project to the current one.
 *
 * Two sources, same shape ("plain" JSON where timestamps are {"__time": ISO}):
 * - live: the student's own old profile and payments, read with their old login (first login), or
 * - backup: the admin's backup file, imported into legacyUsers/{email}, used once the student
 *   has confirmed that email address (for students whose old login no longer works).
 */

type Plain = Record<string, unknown>;
export type LegacyAccount = { legacyUid: string; profile: Plain | null; payments: { id: string; data: Plain }[] };

/** Plain JSON -> Firestore values (timestamps, geopoints). */
export function toFirestore(v: unknown): unknown {
  if (v === null || typeof v !== 'object') return v;
  if (Array.isArray(v)) return v.map(toFirestore);
  const o = v as Plain;
  if (typeof o.__time === 'string' && Object.keys(o).length === 1) {
    const d = new Date(o.__time);
    return isNaN(d.getTime()) ? null : Timestamp.fromDate(d);
  }
  if (Array.isArray(o.__geo) && Object.keys(o).length === 1) return new GeoPoint(Number(o.__geo[0]), Number(o.__geo[1]));
  if (typeof o.__ref === 'string' && Object.keys(o).length === 1) return o.__ref;
  return Object.fromEntries(Object.entries(o).map(([k, x]) => [k, toFirestore(x)]));
}

const asObj = (v: unknown): Plain | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Plain) : null);

/**
 * Is a purchase saved in the old project a real Fapshi payment by that old account?
 * (In the old project students could write these fields themselves.) If Fapshi cannot be
 * reached we keep the purchase, so an outage never costs a paying student.
 */
async function realPurchase(entry: Plain, legacyUid: string, minAmount: number, paperId?: string): Promise<boolean> {
  const transId = typeof entry.transId === 'string' ? entry.transId : '';
  if (!transId) return false;
  let st;
  try {
    st = await fapshiStatus(transId);
  } catch {
    return true;
  }
  if (!st) return false;
  if (st.status !== 'SUCCESSFUL') return false;
  if (st.externalId && st.externalId !== legacyUid) return false;
  if (st.amount !== null && st.amount < minAmount) return false;
  if (paperId && st.userId && st.userId !== paperId) return false;
  return true;
}

const KEEP = ['fullName', 'phone', 'locale', 'termsAccepted', 'createdAt'] as const;

/**
 * Copies an old account into users/{uid}. Never overwrites what the student already has in the
 * new project; only adds. Returns false if this profile was already linked to an old account.
 */
export async function mergeLegacyAccount(uid: string, email: string, acc: LegacyAccount, source: 'login' | 'backup'): Promise<boolean> {
  const db = adminDb();
  const ref = db.collection('users').doc(uid);
  const old = acc.profile ?? {};

  // Check purchases against Fapshi before the transaction (network calls).
  const pass = asObj(old.downloadPass);
  const passOk = pass ? await realPurchase(pass, acc.legacyUid, PRICES.pass) : false;
  const papers: Plain = {};
  for (const [paperId, p] of Object.entries(asObj(old.paperPurchases) ?? {})) {
    const entry = asObj(p);
    if (entry && /^[a-z0-9-]{1,160}$/.test(paperId) && (await realPurchase(entry, acc.legacyUid, PRICES.paper, paperId))) papers[paperId] = entry;
  }

  const linked = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const cur = snap.data();
    if (cur?.legacyUid) return false;
    const next: Plain = {
      id: uid,
      email,
      role: 'student',
      legacyUid: acc.legacyUid,
      migratedFrom: source,
      migratedAt: FieldValue.serverTimestamp(),
    };
    for (const k of KEEP) if ((cur?.[k] ?? null) === null && old[k] !== undefined && old[k] !== null) next[k] = toFirestore(old[k]);
    if (!cur) {
      next.createdAt = next.createdAt ?? FieldValue.serverTimestamp();
      next.isActive = old.isActive === true;
    } else if (old.isActive === true && cur.isActive !== true) next.isActive = true;
    if (!cur?.downloadPass && pass && passOk) next.downloadPass = toFirestore(pass);
    const mergedPapers = { ...(toFirestore(papers) as Plain), ...((cur?.paperPurchases as Plain) ?? {}) };
    if (Object.keys(mergedPapers).length) next.paperPurchases = mergedPapers;
    tx.set(ref, next, { merge: true });
    return true;
  });
  if (!linked) return false;

  // Payment history, for the admin Payments page (and so old transIds are known to be used).
  const writes = acc.payments.filter((p) => /^[A-Za-z0-9_-]{1,120}$/.test(p.id));
  for (let i = 0; i < writes.length; i += 400) {
    const batch = db.batch();
    for (const p of writes.slice(i, i + 400))
      batch.set(ref.collection('payments').doc(p.id), { ...(toFirestore(p.data) as Plain), userId: uid, legacyUserId: acc.legacyUid }, { merge: true });
    await batch.commit();
  }
  return true;
}

/* --------------------------------------------------------------- backup import */

export const legacyKey = (email: string) => email.trim().toLowerCase();

type BackupDoc = { path?: string; id?: string; data?: Plain };

/**
 * Stores one chunk of the admin's backup file: each old user (with their payments) under
 * legacyUsers/{email}, ready to be claimed; messages and announcements copied as they were.
 */
export async function importBackupChunk(chunk: { users?: BackupDoc[]; payments?: BackupDoc[]; contactMessages?: BackupDoc[]; announcements?: BackupDoc[] }) {
  const db = adminDb();
  const counts = { users: 0, skippedUsers: 0, payments: 0, contactMessages: 0, announcements: 0 };

  const payByUser = new Map<string, { id: string; data: Plain }[]>();
  for (const p of chunk.payments ?? []) {
    const m = /^users\/([^/]+)\/payments\/([^/]+)$/.exec(p.path ?? '');
    if (!m || !p.data) continue;
    payByUser.set(m[1], [...(payByUser.get(m[1]) ?? []), { id: m[2], data: p.data }]);
  }

  const ops: [FirebaseFirestore.DocumentReference, Plain][] = [];
  for (const u of chunk.users ?? []) {
    const m = /^users\/([^/]+)$/.exec(u.path ?? '');
    const email = typeof u.data?.email === 'string' ? legacyKey(u.data.email) : '';
    if (!m || !email || email.includes('/')) {
      counts.skippedUsers++;
      continue;
    }
    const payments = payByUser.get(m[1]) ?? [];
    counts.users++;
    counts.payments += payments.length;
    ops.push([
      db.collection('legacyUsers').doc(email),
      { legacyUid: m[1], email, account: JSON.stringify({ profile: u.data, payments }), importedAt: FieldValue.serverTimestamp() },
    ]);
  }
  for (const [name, list] of [['contactMessages', chunk.contactMessages], ['announcements', chunk.announcements]] as const) {
    for (const d of list ?? []) {
      if (!d.id || !d.data || !/^[A-Za-z0-9_-]{1,120}$/.test(d.id)) continue;
      ops.push([db.collection(name).doc(d.id), toFirestore(d.data) as Plain]);
      counts[name]++;
    }
  }
  for (let i = 0; i < ops.length; i += 400) {
    const batch = db.batch();
    for (const [ref, data] of ops.slice(i, i + 400)) batch.set(ref, data, { merge: true });
    await batch.commit();
  }
  return counts;
}

/** The imported backup record for an email, if any and not claimed by another account. */
export async function backupAccountFor(email: string, uid: string): Promise<LegacyAccount | null> {
  const snap = await adminDb().collection('legacyUsers').doc(legacyKey(email)).get();
  if (!snap.exists) return null;
  const d = snap.data()!;
  if (d.claimedBy && d.claimedBy !== uid) return null;
  try {
    const { profile, payments } = JSON.parse(String(d.account));
    return { legacyUid: String(d.legacyUid), profile: asObj(profile), payments: Array.isArray(payments) ? payments : [] };
  } catch {
    return null;
  }
}

export async function markBackupClaimed(email: string, uid: string) {
  const ref = adminDb().collection('legacyUsers').doc(legacyKey(email));
  const snap = await ref.get();
  if (snap.exists && !snap.data()!.claimedBy) await ref.set({ claimedBy: uid, claimedAt: FieldValue.serverTimestamp() }, { merge: true });
}
