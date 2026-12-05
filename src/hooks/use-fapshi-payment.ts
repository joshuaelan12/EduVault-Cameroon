'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import { PRICES, isPurpose, type PaymentPurpose } from '@/lib/pricing';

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
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ uid: user.uid, email: user.email, purpose, paperId: opts.paperId, returnTo: opts.returnTo }),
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
 * Resumes a payment after the user comes back from Fapshi: polls the status every 5 seconds,
 * then records the payment (and activates the account for the activation fee).
 * `only` limits it to some payment types, so each screen handles its own.
 */
export function usePendingPayment(only: PaymentPurpose[], fullName?: string | null) {
  const { user } = useUser();
  const firestore = useFirestore();
  const [pending, setPending] = useState<PendingPayment | null>(null);
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const onlyKey = only.join(',');
  const busy = useRef(false);

  useEffect(() => {
    if (!user) return;
    const p = readPending(user.uid);
    if (p && onlyKey.split(',').includes(p.purpose)) setPending(p);
  }, [user, onlyKey]);

  const cancel = useCallback(() => {
    if (user) clearPending(user.uid);
    setPending(null);
  }, [user]);

  useEffect(() => {
    if (!pending || !user) return;
    const check = async () => {
      if (busy.current) return;
      busy.current = true;
      try {
        const res = await fetch(`/api/fapshi/check?transId=${encodeURIComponent(pending.transId)}&uid=${encodeURIComponent(user.uid)}`);
        const data = await res.json();
        if (data.status === 'SUCCESSFUL') {
          clearInterval(timer);
          const amount = typeof data.amount === 'number' ? data.amount : PRICES[pending.purpose];
          // The transaction must belong to this user and be for the full price.
          if (data.matchesUser === false || amount < PRICES[pending.purpose]) {
            clearPending(user.uid);
            setPending(null);
            setOutcome({ kind: 'failed', payment: pending });
            return;
          }
          // Purchases are kept on the user's own profile (owners may update it), so the
          // download unlocks without any special database rules.
          if (pending.purpose !== 'activation') {
            const entry = { transId: pending.transId, amount, at: Date.now() };
            try {
              await updateDoc(
                doc(firestore, 'users', user.uid),
                pending.purpose === 'pass'
                  ? { downloadPass: entry }
                  : { [`paperPurchases.${pending.paperId}`]: { ...entry, title: pending.paperTitle ?? null } }
              );
            } catch (e) {
              // Keep the pending payment so it is retried on the next visit.
              console.warn('Could not save purchase', e);
              setPending(null);
              setOutcome({ kind: 'failed', payment: pending });
              return;
            }
          }
          // A record for the admin Payments page. It must never block the student.
          try {
            await setDoc(doc(firestore, 'users', user.uid, 'payments', pending.transId), {
              userId: user.uid,
              transId: pending.transId,
              amount,
              type: pending.purpose,
              paperId: pending.paperId ?? null,
              paperTitle: pending.paperTitle ?? null,
              status: 'SUCCESSFUL',
              provider: 'fapshi',
              medium: data.medium ?? null,
              userEmail: user.email ?? null,
              userName: fullName ?? null,
              createdAt: serverTimestamp(),
            });
          } catch (e) {
            console.warn('Could not record payment', e);
          }
          if (pending.purpose === 'activation') {
            await updateDoc(doc(firestore, 'users', user.uid), { isActive: true });
          }
          clearPending(user.uid);
          setPending(null);
          setOutcome({ kind: 'confirmed', payment: pending });
        } else if (data.status === 'FAILED' || data.status === 'EXPIRED') {
          clearInterval(timer);
          clearPending(user.uid);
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
  }, [pending, user, firestore, fullName]);

  const clearOutcome = useCallback(() => setOutcome(null), []);
  return { pending, outcome, cancel, clearOutcome };
}
