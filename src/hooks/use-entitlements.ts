'use client';

import { useCallback, useMemo } from 'react';
import { doc, increment, updateDoc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { DAILY_DOWNLOAD_LIMIT, startOfCameroonDay } from '@/lib/pricing';

/** One purchase, as saved on the user's profile after Fapshi confirmed it. */
type Purchase = { transId: string; amount?: number; at?: number; title?: string | null };

type ProfileFields = {
  downloadPass?: Purchase | null;
  paperPurchases?: Record<string, Purchase> | null;
  /** Cameroon date (YYYY-MM-DD) of downloadCount. */
  downloadDay?: string | null;
  downloadCount?: number | null;
};

export type DownloadablePaper = { id: string; url: string; title: string; free: boolean };

export type DownloadState =
  | { can: true; reason: 'free' | 'pass' | 'purchased' }
  | { can: false; reason: 'locked' | 'limit' | 'loading' };

export type PurchasedPaper = { paperId: string; title: string | null; at: number | null };

/** Today's date in Cameroon, e.g. 2026-12-05. */
function cameroonDay(now = new Date()) {
  return new Date(startOfCameroonDay(now).getTime() + 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** What the signed-in user has paid to download, and how many paid downloads they made today. */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function useEntitlements(currentPaperId?: string) {
  const { user } = useUser();
  const firestore = useFirestore();
  const ref = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: profile, isLoading } = useDoc<ProfileFields>(ref);

  // Purchases are written only by the server, after Fapshi confirmed the payment, so the
  // profile can be trusted as it is.
  const hasPass = !!profile?.downloadPass?.transId;
  const owns = (paperId: string) => !!profile?.paperPurchases?.[paperId]?.transId;

  const today = cameroonDay();
  const downloadsToday = profile?.downloadDay === today ? Number(profile?.downloadCount) || 0 : 0;

  const purchases: PurchasedPaper[] = useMemo(
    () =>
      Object.entries(profile?.paperPurchases ?? {}).map(([paperId, p]) => ({
        paperId,
        title: p?.title ?? null,
        at: typeof p?.at === 'number' ? p.at : null,
      })),
    [profile?.paperPurchases]
  );

  const stateFor = useCallback(
    (paper: { id: string; free: boolean }): DownloadState => {
      if (paper.free) return { can: true, reason: 'free' };
      if (isLoading) return { can: false, reason: 'loading' };
      if (!hasPass && !owns(paper.id)) return { can: false, reason: 'locked' };
      if (downloadsToday >= DAILY_DOWNLOAD_LIMIT) return { can: false, reason: 'limit' };
      return { can: true, reason: hasPass ? 'pass' : 'purchased' };
    },
    [isLoading, hasPass, profile?.paperPurchases, downloadsToday] // eslint-disable-line react-hooks/exhaustive-deps
  );

  /** Counts the download (paid files only) and saves the PDF on the device. */
  const download = useCallback(
    async (paper: DownloadablePaper) => {
      const state = stateFor(paper);
      if (!state.can) throw new Error(state.reason === 'limit' ? 'limit' : 'locked');
      if (!paper.free && ref) {
        await updateDoc(
          ref,
          profile?.downloadDay === today ? { downloadCount: increment(1) } : { downloadDay: today, downloadCount: 1 }
        );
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
    [stateFor, ref, profile?.downloadDay, today]
  );

  return {
    loading: isLoading,
    hasPass,
    purchases,
    downloadsToday,
    remainingToday: Math.max(0, DAILY_DOWNLOAD_LIMIT - downloadsToday),
    stateFor,
    download,
  };
}
