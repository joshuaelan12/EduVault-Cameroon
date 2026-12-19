'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { isPurpose, type PaymentPurpose } from '@/lib/pricing';

/** A payment the user started on Fapshi's page and that we are waiting to confirm. */
export type PendingPayment = {
  transId: string;
  purpose: PaymentPurpose;
  paperId?: string;
  paperTitle?: string;
};

const key = (uid: string) => `fapshi_pending_${uid}`;
const legacyKey = (uid: string) => `fapshi_transId_${uid}`;

function readPending(uid: string): PendingPayment | null {
  try {
    const raw = localStorage.getItem(key(uid));
    if (raw) {
      const p = JSON.parse(raw);
      if (p && typeof p.transId === 'string' && isPurpose(p.purpose)) return p;
    }
    // Payments started before paper downloads existed were always activations.
    const legacy = localStorage.getItem(legacyKey(uid));
    if (legacy) return { transId: legacy, purpose: 'activation' };
  } catch {
    /* ignore unreadable storage */
  }
  return null;
}

function clearPending(uid: string) {
  localStorage.removeItem(key(uid));
  localStorage.removeItem(legacyKey(uid));
}

/** Sends the user to Fapshi's checkout page for one of the library payments. */
export function useStartPayment() {
  const { user } = useUser();
  const [starting, setStarting] = useState<PaymentPurpose | null>(null);

  const start = useCallback(
    async (purpose: PaymentPurpose, opts: { paperId?: string; paperTitle?: string; returnTo?: string } = {}) => {
      if (!user) throw new Error('Please log in again.');
      setStarting(purpose);
      try {
        const res = await fetch('/api/fapshi/initiate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` },
          body: JSON.stringify({ purpose, paperId: opts.paperId, returnTo: opts.returnTo }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Payment failed');
        if (data.transId) {
          const pending: PendingPayment = { transId: data.transId, purpose, paperId: opts.paperId, paperTitle: opts.paperTitle };
          localStorage.setItem(key(user.uid), JSON.stringify(pending));
          localStorage.removeItem(legacyKey(user.uid));
        }
        window.location.href = data.link;
      } catch (err) {
        setStarting(null);
        throw err;
      }
    },
    [user]
  );

  return { start, starting };
}

type Outcome = { kind: 'confirmed' | 'failed'; payment: PendingPayment };

/**
 * Resumes a payment after the user comes back from Fapshi: every 5 seconds asks the server to
 * confirm it. The server checks the transaction with Fapshi and unlocks what was bought (the
 * browser cannot unlock anything itself). `only` limits it to some payment types, so each
 * screen handles its own. `fullName` is kept for older callers.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function usePendingPayment(only: PaymentPurpose[], fullName?: string | null) {
  const { user } = useUser();
  const firestore = useFirestore();
  const ref = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: profile } = useDoc<{ legacyUid?: string }>(ref);
  const legacyUid = profile?.legacyUid ?? null;
  const [pending, setPending] = useState<PendingPayment | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const onlyKey = only.join(',');
  const busy = useRef(false);

  useEffect(() => {
    if (!user) return;
    // A payment started just before the move to the new system was saved under the old account id.
    const p = readPending(user.uid) ?? (legacyUid ? readPending(legacyUid) : null);
    if (p && onlyKey.split(',').includes(p.purpose)) setPending(p);
  }, [user, onlyKey, legacyUid]);

  const clearAll = useCallback(() => {
    if (!user) return;
    clearPending(user.uid);
    if (legacyUid) clearPending(legacyUid);
  }, [user, legacyUid]);

  const cancel = useCallback(() => {
    clearAll();
    setPending(null);
  }, [clearAll]);

  useEffect(() => {
    if (!pending || !user) return;
    const check = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        const res = await fetch('/api/fapshi/confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` },
          body: JSON.stringify({ transId: pending.transId, paperId: pending.paperId ?? null, paperTitle: pending.paperTitle ?? null }),
        });
        if (!res.ok) return; // session or server trouble: keep trying
        const data = await res.json();
        if (data.status === 'SUCCESSFUL') {
          clearInterval(timer);
          clearAll();
          setPending(null);
          setOutcome({ kind: 'confirmed', payment: pending });
        } else if (['FAILED', 'EXPIRED', 'MISMATCH', 'INVALID', 'UNKNOWN'].includes(data.status)) {
          clearInterval(timer);
          clearAll();
          setPending(null);
          setOutcome({ kind: 'failed', payment: pending });
        }
      } catch {
        // keep polling on network errors
      } finally {
        busy.current = false;
      }
    };
    const timer = setInterval(check, 5000);
    check();
    return () => clearInterval(timer);
  }, [pending, user, clearAll]);

  const clearOutcome = useCallback(() => setOutcome(null), []);
  return { pending, outcome, cancel, clearOutcome };
}
