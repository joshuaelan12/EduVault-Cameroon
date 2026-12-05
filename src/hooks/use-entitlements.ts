'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { doc, increment, updateDoc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { DAILY_DOWNLOAD_LIMIT, PRICES, startOfCameroonDay } from '@/lib/pricing';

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

type Verdict = 'ok' | 'bad' | 'checking';
const cache = new Map<string, Verdict>();

/**
 * Asks Fapshi (through our API) whether a saved purchase is a real, successful payment by this
 * user, for the right amount (and, for a single paper, the right paper). Results are remembered
 * for the visit. Network problems count as ok, so a Fapshi outage never locks out a paying student.
 */
async function verify(uid: string, p: Purchase, minAmount: number, paperId?: string): Promise<Verdict> {
  const key = `${uid}:${p.transId}:${paperId ?? 'pass'}`;
  const known = cache.get(key) ?? (typeof sessionStorage !== 'undefined' ? (sessionStorage.getItem(`ent_${key}`) as Verdict | null) : null);
  if (known === 'ok' || known === 'bad') return known;
  let verdict: Verdict = 'ok';
  try {
    const qs = new URLSearchParams({ transId: p.transId, uid, ...(paperId ? { paperId } : {}) });
    const res = await fetch(`/api/fapshi/check?${qs}`);
    if (res.status === 400 || res.status === 404) verdict = 'bad';
    else if (res.ok) {
      const data = await res.json();
      if (
        data.status !== 'SUCCESSFUL' ||
        data.matchesUser === false ||
        data.matchesPaper === false ||
        (typeof data.amount === 'number' && data.amount < minAmount)
      )
        verdict = 'bad';
    }
  } catch {
    verdict = 'ok';
  }
  cache.set(key, verdict);
  try {
    sessionStorage.setItem(`ent_${key}`, verdict);
  } catch {
    /* ignore */
  }
  return verdict;
}

/** What the signed-in user has paid to download, and how many paid downloads they made today. */
export function useEntitlements(currentPaperId?: string) {
  const { user } = useUser();
  const firestore = useFirestore();
  const ref = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: profile, isLoading } = useDoc<ProfileFields>(ref);

  const pass = profile?.downloadPass?.transId ? profile.downloadPass : null;
  const current = currentPaperId ? profile?.paperPurchases?.[currentPaperId] : undefined;
  const [passVerdict, setPassVerdict] = useState<Verdict>('checking');
  const [paperVerdict, setPaperVerdict] = useState<Verdict>('checking');

  useEffect(() => {
    if (!user || !pass) return setPassVerdict('bad');
    setPassVerdict('checking');
    let live = true;
    verify(user.uid, pass, PRICES.pass).then((v) => live && setPassVerdict(v));
    return () => {
      live = false;
    };
  }, [user, pass?.transId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!user || !current?.transId || !currentPaperId) return setPaperVerdict('bad');
    setPaperVerdict('checking');
    let live = true;
    verify(user.uid, current, PRICES.paper, currentPaperId).then((v) => live && setPaperVerdict(v));
    return () => {
      live = false;
    };
  }, [user, current?.transId, currentPaperId]); // eslint-disable-line react-hooks/exhaustive-deps

  const today = cameroonDay();
  const downloadsToday = profile?.downloadDay === today ? Number(profile?.downloadCount) || 0 : 0;
  const hasPass = passVerdict === 'ok';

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
      if (isLoading || passVerdict === 'checking') return { can: false, reason: 'loading' };
      const owned = hasPass || (paper.id === currentPaperId && paperVerdict === 'ok');
      if (!owned) {
        if (paper.id === currentPaperId && paperVerdict === 'checking') return { can: false, reason: 'loading' };
        return { can: false, reason: 'locked' };
      }
      if (downloadsToday >= DAILY_DOWNLOAD_LIMIT) return { can: false, reason: 'limit' };
      return { can: true, reason: hasPass ? 'pass' : 'purchased' };
    },
    [isLoading, passVerdict, hasPass, currentPaperId, paperVerdict, downloadsToday]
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
    loading: isLoading || passVerdict === 'checking',
    hasPass,
    purchases,
    downloadsToday,
    remainingToday: Math.max(0, DAILY_DOWNLOAD_LIMIT - downloadsToday),
    stateFor,
    download,
  };
}
