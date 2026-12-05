'use client';

import { useEffect, useState } from 'react';
import { onSnapshot, type Query, type DocumentData } from 'firebase/firestore';

/**
 * Like useCollection, but a permission or index error is returned to the caller
 * instead of being thrown globally. Used by admin pages whose data depends on
 * Firestore rules that may not have been published yet.
 */
export function useSafeCollection<T>(q: Query<DocumentData> | null) {
  const [data, setData] = useState<(T & { id: string })[] | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(q));
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!q) {
      setData(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        setData(snap.docs.map((d) => ({ ...(d.data() as T), id: d.id })));
        setError(null);
        setIsLoading(false);
      },
      (err) => {
        console.warn('[admin] Firestore query failed:', err);
        setError(err);
        setData(null);
        setIsLoading(false);
      }
    );
    return () => unsubscribe();
  }, [q]);

  return { data, isLoading, error };
}
