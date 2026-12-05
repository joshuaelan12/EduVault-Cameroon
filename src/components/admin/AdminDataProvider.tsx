'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { collection, collectionGroup, query, orderBy } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { useSafeCollection } from '@/hooks/use-safe-collection';
import type { AdminUser, ContactMessage, PaymentRecord } from '@/lib/admin';

type Source<T> = { data: T[]; isLoading: boolean; error: Error | null };

type AdminData = {
  users: Source<AdminUser>;
  payments: Source<PaymentRecord>;
  messages: Source<ContactMessage>;
};

const AdminDataContext = createContext<AdminData | null>(null);

export function AdminDataProvider({ children }: { children: ReactNode }) {
  const firestore = useFirestore();

  const usersQuery = useMemo(() => collection(firestore, 'users'), [firestore]);
  const paymentsQuery = useMemo(() => collectionGroup(firestore, 'payments'), [firestore]);
  const messagesQuery = useMemo(
    () => query(collection(firestore, 'contactMessages'), orderBy('createdAt', 'desc')),
    [firestore]
  );

  const users = useSafeCollection<AdminUser>(usersQuery);
  const payments = useSafeCollection<PaymentRecord>(paymentsQuery);
  const messages = useSafeCollection<ContactMessage>(messagesQuery);

  const value = useMemo<AdminData>(
    () => ({
      users: { data: users.data ?? [], isLoading: users.isLoading, error: users.error },
      payments: { data: payments.data ?? [], isLoading: payments.isLoading, error: payments.error },
      messages: { data: messages.data ?? [], isLoading: messages.isLoading, error: messages.error },
    }),
    [users, payments, messages]
  );

  return <AdminDataContext.Provider value={value}>{children}</AdminDataContext.Provider>;
}

export function useAdminData(): AdminData {
  const ctx = useContext(AdminDataContext);
  if (!ctx) throw new Error('useAdminData must be used inside AdminDataProvider');
  return ctx;
}
