import 'server-only';
import { FieldValue } from 'firebase-admin/firestore';
import { adminDb } from '@/lib/firebase-admin';
import { PRICES, type PaymentPurpose } from '@/lib/pricing';

const BASE_URL = process.env.FAPSHI_BASE_URL || 'https://sandbox.fapshi.com';

export type FapshiStatus = {
  status: string;
  amount: number | null;
  /** What we sent as externalId: the payer's Firebase uid. */
  externalId: string | null;
  /** What we sent as userId: the paper id, for single-paper purchases. */
  userId: string | null;
  medium: string | null;
  dateConfirmed: string | null;
};

/** Asks Fapshi for a transaction. Null if Fapshi does not know it; throws if Fapshi is unreachable. */
export async function fapshiStatus(transId: string): Promise<FapshiStatus | null> {
  if (!/^[A-Za-z0-9_-]{1,80}$/.test(transId)) return null;
  const res = await fetch(`${BASE_URL}/payment-status/${encodeURIComponent(transId)}`, {
    headers: { apiuser: process.env.FAPSHI_API_USER ?? '', apikey: process.env.FAPSHI_API_KEY ?? '' },
    cache: 'no-store',
  });
  if (res.status >= 500) throw new Error(`Fapshi is unavailable (${res.status})`);
  if (!res.ok) return null;
  const d = await res.json();
  return {
    status: String(d.status ?? ''),
    amount: typeof d.amount === 'number' ? d.amount : null,
    externalId: typeof d.externalId === 'string' ? d.externalId : null,
    userId: typeof d.userId === 'string' ? d.userId : null,
    medium: typeof d.medium === 'string' ? d.medium : null,
    dateConfirmed: typeof d.dateConfirmed === 'string' ? d.dateConfirmed : null,
  };
}

/** The payment type, decided by the amount Fapshi charged (the server set it at initiation). */
export function purposeFromAmount(amount: number | null): PaymentPurpose | null {
  if (amount === null) return null;
  if (amount >= PRICES.pass) return 'pass';
  if (amount >= PRICES.activation) return 'activation';
  if (amount >= PRICES.paper) return 'paper';
  return null;
}

export type ApplyResult =
  | { status: 'SUCCESSFUL'; purpose: PaymentPurpose; paperId: string | null; already: boolean }
  | { status: 'PENDING' | 'FAILED' | 'EXPIRED' | 'UNKNOWN' | 'MISMATCH' | 'INVALID' | 'NO_PROFILE' };

/**
 * Checks a Fapshi transaction and, if it is a successful payment by this student, records it and
 * unlocks what was bought: activation, the download pass or one paper. Safe to call many times:
 * each transaction is applied once (its record is the users/{uid}/payments/{transId} document).
 * Payments made from the student's account in the previous Firebase project (legacyUid) count too.
 */
export async function applyFapshiPayment(
  transId: string,
  uid: string,
  hint: { paperTitle?: string | null; paperId?: string | null } = {}
): Promise<ApplyResult> {
  let st: FapshiStatus | null;
  try {
    st = await fapshiStatus(transId);
  } catch {
    return { status: 'PENDING' }; // Fapshi unreachable: try again later
  }
  if (!st) return { status: 'UNKNOWN' };
  if (st.status !== 'SUCCESSFUL') {
    const s = st.status.toUpperCase();
    return { status: s === 'FAILED' || s === 'EXPIRED' ? s : 'PENDING' };
  }

  const db = adminDb();
  const userRef = db.collection('users').doc(uid);
  const purpose = purposeFromAmount(st.amount);
  if (!purpose) return { status: 'INVALID' };
  // The paper is stored with the transaction (Fapshi userId); very long ids could not be, so
  // then we use the paper the student was buying (the amount is checked either way).
  const validId = (v: unknown): v is string => typeof v === 'string' && /^[a-z0-9-]{1,160}$/.test(v);
  const paperId = purpose !== 'paper' ? null : validId(st.userId) ? st.userId : validId(hint.paperId) ? hint.paperId : null;
  if (purpose === 'paper' && !paperId) return { status: 'INVALID' };

  return db.runTransaction(async (tx) => {
    const user = await tx.get(userRef);
    if (!user.exists) return { status: 'NO_PROFILE' } as ApplyResult;
    const profile = user.data()!;
    const owner = st.externalId === uid || (!!profile.legacyUid && st.externalId === profile.legacyUid);
    if (!owner) return { status: 'MISMATCH' } as ApplyResult;

    const payRef = userRef.collection('payments').doc(transId);
    if ((await tx.get(payRef)).exists) return { status: 'SUCCESSFUL', purpose, paperId, already: true } as ApplyResult;

    const amount = st.amount!;
    const title = typeof hint.paperTitle === 'string' ? hint.paperTitle.slice(0, 200) : null;
    tx.set(payRef, {
      userId: uid,
      transId,
      amount,
      type: purpose,
      paperId,
      paperTitle: purpose === 'paper' ? title : null,
      status: 'SUCCESSFUL',
      provider: 'fapshi',
      medium: st.medium,
      userEmail: profile.email ?? null,
      userName: profile.fullName ?? null,
      confirmedBy: 'server',
      createdAt: FieldValue.serverTimestamp(),
    });
    const entry = { transId, amount, at: Date.now() };
    if (purpose === 'activation') tx.set(userRef, { isActive: true }, { merge: true });
    else if (purpose === 'pass') tx.set(userRef, { downloadPass: entry }, { merge: true });
    else tx.set(userRef, { paperPurchases: { [paperId!]: { ...entry, title } } }, { merge: true });
    return { status: 'SUCCESSFUL', purpose, paperId, already: false } as ApplyResult;
  });
}

/** The account a Fapshi externalId belongs to: a current uid, or one carried over from the old project. */
export async function uidForExternalId(externalId: string): Promise<string | null> {
  const db = adminDb();
  if ((await db.collection('users').doc(externalId).get()).exists) return externalId;
  const q = await db.collection('users').where('legacyUid', '==', externalId).limit(1).get();
  return q.empty ? null : q.docs[0].id;
}
