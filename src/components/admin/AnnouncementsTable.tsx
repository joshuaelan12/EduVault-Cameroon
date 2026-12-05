'use client';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { Megaphone, Trash2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { deleteDoc, doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import { EmptyState } from '@/components/admin/AdminUi';
import { cn } from '@/lib/utils';

type Ts = { seconds: number; nanoseconds: number };
type Announcement = { id: string; title: string; message: string; startAt: Ts; endAt: Ts };
export type AnnouncementStatus = 'live' | 'scheduled' | 'expired';

export function announcementStatus(a: { startAt: Ts; endAt: Ts }, now = Date.now()): AnnouncementStatus {
  if (a.startAt?.seconds * 1000 > now) return 'scheduled';
  if (a.endAt?.seconds * 1000 < now) return 'expired';
  return 'live';
}

const STATUS_STYLE: Record<AnnouncementStatus, string> = {
  live: 'bg-green-100 text-green-800',
  scheduled: 'bg-violet-100 text-violet-800',
  expired: 'bg-slate-100 text-slate-600',
};

const fmt = (t: Ts) => (t?.seconds ? format(new Date(t.seconds * 1000), 'd MMM yyyy') : '—');

export function AnnouncementsTable({ announcements }: { announcements: Announcement[] }) {
  const firestore = useFirestore();
  const { toast } = useToast();

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(firestore, 'announcements', id));
      toast({ title: 'Announcement deleted' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not delete the announcement' });
    }
  };

  if (announcements.length === 0) {
    return <EmptyState icon={Megaphone} title="No announcements yet" text="Create one with the form to show it on student dashboards." />;
  }

  return (
    <ul className="space-y-3">
      {announcements.map((a) => {
        const status = announcementStatus(a);
        return (
          <li key={a.id} className={cn('rounded-xl border p-4', status === 'expired' && 'opacity-75')}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{a.title}</p>
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-medium capitalize', STATUS_STYLE[status])}>{status}</span>
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {fmt(a.startAt)} → {fmt(a.endAt)}
                </p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="ghost" size="icon" aria-label={`Delete ${a.title}`}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this announcement?</AlertDialogTitle>
                    <AlertDialogDescription>“{a.title}” will be removed from every student dashboard. This cannot be undone.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => handleDelete(a.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            <p className="mt-2 line-clamp-3 whitespace-pre-wrap break-words text-sm text-muted-foreground">{a.message}</p>
          </li>
        );
      })}
    </ul>
  );
}
