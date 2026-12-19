'use client';

import { useRef, useState } from 'react';
import { DatabaseZap, Loader2 } from 'lucide-react';
import { useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { legacyFirebaseConfig } from '@/firebase/legacy-config';

type Doc = { path: string; id: string; data: Record<string, unknown> };
type Backup = { kind?: string; projectId?: string; users?: Doc[]; payments?: Doc[]; contactMessages?: Doc[]; announcements?: Doc[] };

/**
 * Loads a backup file made with "Download backup" in the previous Firebase project. Students
 * whose old login no longer works get their activation and purchases back from it once they
 * confirm their email. Safe to run again: it only adds and updates.
 */
export function ImportBackupButton() {
  const { user } = useUser();
  const { toast } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<string | null>(null);

  async function onFile(file: File) {
    if (!user) return;
    let backup: Backup;
    try {
      backup = JSON.parse(await file.text());
    } catch {
      toast({ variant: 'destructive', title: 'Not a backup file', description: 'Choose the .json file made by "Download backup".' });
      return;
    }
    if (backup.kind !== 'cameroonpastquestions-backup' || !Array.isArray(backup.users)) {
      toast({ variant: 'destructive', title: 'Not a backup file', description: 'Choose the .json file made by "Download backup".' });
      return;
    }
    if (backup.projectId && backup.projectId !== legacyFirebaseConfig.projectId) {
      if (!window.confirm(`This backup is from "${backup.projectId}", not the previous project. Import it anyway?`)) return;
    }

    // Each chunk carries some users with their own payments, under Netlify's request size limit.
    const payByUser = new Map<string, Doc[]>();
    for (const p of backup.payments ?? []) {
      const uid = p.path?.split('/')[1];
      if (uid) payByUser.set(uid, [...(payByUser.get(uid) ?? []), p]);
    }
    const chunks: Backup[] = [];
    let cur: Backup = { users: [], payments: [] };
    let size = 0;
    for (const u of backup.users) {
      const pays = payByUser.get(u.id) ?? [];
      const s = JSON.stringify(u).length + JSON.stringify(pays).length;
      if (cur.users!.length && (size + s > 1_500_000 || cur.users!.length >= 300)) {
        chunks.push(cur);
        cur = { users: [], payments: [] };
        size = 0;
      }
      cur.users!.push(u);
      cur.payments!.push(...pays);
      size += s;
    }
    chunks.push({ ...cur, contactMessages: backup.contactMessages ?? [], announcements: backup.announcements ?? [] });

    const total = { users: 0, skippedUsers: 0, payments: 0, contactMessages: 0, announcements: 0 };
    try {
      for (let i = 0; i < chunks.length; i++) {
        setProgress(`Importing ${i + 1} of ${chunks.length}…`);
        const res = await fetch('/api/admin/import', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${await user.getIdToken()}` },
          body: JSON.stringify(chunks[i]),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `Import failed (${res.status})`);
        for (const k of Object.keys(total) as (keyof typeof total)[]) total[k] += Number(data[k]) || 0;
      }
      toast({
        title: 'Backup imported',
        description: `${total.users} old accounts (${total.payments} payments), ${total.contactMessages} messages and ${total.announcements} announcements.${total.skippedUsers ? ` ${total.skippedUsers} accounts without an email were skipped.` : ''}`,
      });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Import stopped', description: `${e?.message}. You can run it again safely.` });
    } finally {
      setProgress(null);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <>
      <input ref={input} type="file" accept="application/json,.json" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
      <Button variant="outline" onClick={() => input.current?.click()} disabled={progress !== null}>
        {progress ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <DatabaseZap className="mr-2 h-4 w-4" />}
        {progress ?? 'Import backup'}
      </Button>
    </>
  );
}
