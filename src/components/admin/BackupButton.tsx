'use client';

import { useState } from 'react';
import { collection, collectionGroup, getDocs, type Firestore } from 'firebase/firestore';
import { DatabaseBackup, Loader2 } from 'lucide-react';
import { useFirestore, useUser } from '@/firebase';
import { firebaseConfig } from '@/firebase/config';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';

/** Firestore values -> plain JSON. Timestamps become {"__time": ISO string} so they can be restored exactly. */
function plain(v: unknown): unknown {
  if (v === null || typeof v !== 'object') return v;
  if (typeof (v as any).toDate === 'function' && 'seconds' in (v as any)) return { __time: (v as any).toDate().toISOString() };
  if (Array.isArray(v)) return v.map(plain);
  if ('latitude' in (v as any) && 'longitude' in (v as any)) return { __geo: [(v as any).latitude, (v as any).longitude] };
  if ('path' in (v as any) && 'firestore' in (v as any)) return { __ref: (v as any).path };
  return Object.fromEntries(Object.entries(v as Record<string, unknown>).map(([k, x]) => [k, plain(x)]));
}

async function dump(firestore: Firestore, q: ReturnType<typeof collection> | ReturnType<typeof collectionGroup>) {
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ path: d.ref.path, id: d.id, data: plain(d.data()) }));
}

/**
 * Downloads every user profile, payment record, contact message and announcement as one JSON
 * file: a backup of the Firebase data, and the input for moving to a new Firebase project.
 * Passwords are not included (Firebase never gives them to the website).
 */
export function BackupButton() {
  const firestore = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const [users, payments, messages, announcements] = await Promise.all([
        dump(firestore, collection(firestore, 'users')),
        dump(firestore, collectionGroup(firestore, 'payments')),
        dump(firestore, collection(firestore, 'contactMessages')).catch(() => []),
        dump(firestore, collection(firestore, 'announcements')).catch(() => []),
      ]);
      const backup = {
        kind: 'cameroonpastquestions-backup',
        version: 1,
        projectId: firebaseConfig.projectId,
        exportedAt: new Date().toISOString(),
        exportedBy: user?.email ?? null,
        counts: { users: users.length, payments: payments.length, contactMessages: messages.length, announcements: announcements.length },
        users,
        payments,
        contactMessages: messages,
        announcements,
      };
      const blob = new Blob([JSON.stringify(backup, null, 1)], { type: 'application/json' });
      const href = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = href;
      a.download = `cpq-backup-${firebaseConfig.projectId}-${backup.exportedAt.slice(0, 16).replace(/[:T]/g, '-')}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(href), 10_000);
      toast({
        title: 'Backup downloaded',
        description: `${users.length} users, ${payments.length} payments, ${messages.length} messages, ${announcements.length} announcements. Keep this file somewhere safe and private.`,
      });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Backup failed', description: e?.message || 'Could not read the data. Are you logged in as an admin?' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Button variant="outline" onClick={run} disabled={busy}>
      {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DatabaseBackup className="mr-2 h-4 w-4" />}
      {busy ? 'Preparing backup…' : 'Download backup'}
    </Button>
  );
}
