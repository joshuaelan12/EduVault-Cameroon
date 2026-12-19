'use client';

import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { useFirestore, useUser } from '@/firebase';

interface UseAdminResult {
  isAdmin: boolean;
  isAdminLoading: boolean;
}

/**
 * Whether the signed-in user is an admin: admins/{uid} exists. Only the server creates it, for
 * confirmed email addresses listed in the ADMIN_EMAILS setting (see /api/account/sync), and the
 * Firestore rules use the same document. Loading until the answer for this user has arrived.
 */
export function useAdmin(): UseAdminResult {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const [answer, setAnswer] = useState<{ uid: string; isAdmin: boolean } | null>(null);

  useEffect(() => {
    if (!user) return;
    return onSnapshot(
      doc(firestore, 'admins', user.uid),
      (snap) => setAnswer({ uid: user.uid, isAdmin: snap.exists() }),
      () => setAnswer({ uid: user.uid, isAdmin: false })
    );
  }, [firestore, user]);

  const known = !!user && answer?.uid === user.uid;
  return {
    isAdmin: known && answer!.isAdmin,
    isAdminLoading: isUserLoading || (!!user && !known),
  };
}
