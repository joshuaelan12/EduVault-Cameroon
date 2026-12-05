'use client';

import { useCallback, useMemo, useState } from 'react';
import { addDoc, collection, query, serverTimestamp, where } from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';
import { useSafeCollection } from '@/hooks/use-safe-collection';
import type { PaymentRecord } from '@/lib/admin';
import { DAILY_DOWNLOAD_LIMIT, purposeOf, startOfCameroonDay } from '@/lib/pricing';

export type DownloadablePaper = { id: string; url: string; title: string; free: boolean };

type DownloadRecord = { paperId: string; createdAt?: unknown };

export type DownloadState =
  | { can: true; reason: 'free' | 'pass' | 'purchased' }
  | { can: false; reason: 'locked' | 'limit' | 'loading' };

/** What the signed-in user has paid for, and how many paid downloads they made today. */
export function useEntitlements() {
  const { user } = useUser();
  const firestore = useFirestore();
  // Recomputed when the page is opened; the limit resets at midnight Cameroon time.
  const [dayStart] = useState(() => startOfCameroonDay());

  const paymentsQuery = useMemo(
    () => (user ? collection(firestore, 'users', user.uid, 'payments') : null),
    [firestore, user]
  );
  const todayQuery = useMemo(
    () => (user ? query(collection(firestore, 'users', user.uid, 'downloads'), where('createdAt', '>=', dayStart)) : null),
    [firestore, user, dayStart]
  );
  const payments = useSafeCollection<PaymentRecord>(paymentsQuery);
  const today = useSafeCollection<DownloadRecord>(todayQuery);

  const { hasPass, purchased, purchases } = useMemo(() => {
    const ok = (payments.data ?? []).filter((p) => p.status === 'SUCCESSFUL');
    const papers = ok.filter((p) => purposeOf(p) === 'paper' && p.paperId);
    return {
      hasPass: ok.some((p) => purposeOf(p) === 'pass'),
      purchased: new Set(papers.map((p) => p.paperId as string)),
      purchases: papers,
    };
  }, [payments.data]);

  const downloadsToday = today.data?.length ?? 0;
  const loading = payments.isLoading || today.isLoading;

  const stateFor = useCallback(
    (paper: { id: string; free: boolean }): DownloadState => {
      if (paper.free) return { can: true, reason: 'free' };
      if (loading) return { can: false, reason: 'loading' };
      if (!hasPass && !purchased.has(paper.id)) return { can: false, reason: 'locked' };
      if (downloadsToday >= DAILY_DOWNLOAD_LIMIT) return { can: false, reason: 'limit' };
      return { can: true, reason: hasPass ? 'pass' : 'purchased' };
    },
    [loading, hasPass, purchased, downloadsToday]
  );

  /** Records the download (paid files only) and saves the PDF on the device. */
  const download = useCallback(
    async (paper: DownloadablePaper) => {
      const state = stateFor(paper);
      if (!state.can) throw new Error(state.reason === 'limit' ? 'limit' : 'locked');
      if (!paper.free && user) {
        await addDoc(collection(firestore, 'users', user.uid, 'downloads'), {
          userId: user.uid,
          paperId: paper.id,
          createdAt: serverTimestamp(),
        });
      }
      const res = await fetch(paper.url);
      if (!res.ok) throw new Error('The file could not be downloaded. Please try again.');
      const blob = await res.blob();
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `${paper.title.replace(/[\\/:*?"<>|]+/g, '-')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
    },
    [stateFor, user, firestore]
  );

  return {
    loading,
    error: payments.error ?? today.error,
    hasPass,
    purchased,
    purchases,
    downloadsToday,
    remainingToday: Math.max(0, DAILY_DOWNLOAD_LIMIT - downloadsToday),
    stateFor,
    download,
  };
}
