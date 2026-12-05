'use client';

import { useMemo } from 'react';
import { collection, orderBy, query } from 'firebase/firestore';
import { CalendarClock, Megaphone, Radio, Archive } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { useSafeCollection } from '@/hooks/use-safe-collection';
import { AnnouncementForm } from '@/components/admin/AnnouncementForm';
import { AnnouncementsTable, announcementStatus } from '@/components/admin/AnnouncementsTable';
import { PageHeader, Panel, RulesNotice, StatCard } from '@/components/admin/AdminUi';

export type Announcement = {
  id: string;
  title: string;
  message: string;
  startAt: { seconds: number; nanoseconds: number };
  endAt: { seconds: number; nanoseconds: number };
};

export default function AnnouncementsPage() {
  const firestore = useFirestore();
  const q = useMemo(() => query(collection(firestore, 'announcements'), orderBy('startAt', 'desc')), [firestore]);
  const { data: raw, isLoading, error } = useSafeCollection<Announcement>(q);
  const data = useMemo(() => raw ?? [], [raw]);

  const counts = useMemo(() => {
    const c = { live: 0, scheduled: 0, expired: 0 };
    for (const a of data) c[announcementStatus(a)] += 1;
    return c;
  }, [data]);

  return (
    <div className="space-y-6">
      <PageHeader title="Announcements" description="Messages shown to students on their dashboard between the start and end dates." />

      {error && <RulesNotice what="announcements" />}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Live now" value={counts.live} icon={Radio} tone="green" loading={isLoading} />
        <StatCard label="Scheduled" value={counts.scheduled} icon={CalendarClock} tone="violet" loading={isLoading} />
        <StatCard label="Expired" value={counts.expired} icon={Archive} tone="slate" loading={isLoading} />
        <StatCard label="Total" value={data.length} icon={Megaphone} loading={isLoading} />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,380px)_1fr]">
        <Panel title="New announcement" description="Shown to every signed-in student during the dates you choose.">
          <AnnouncementForm />
        </Panel>
        <Panel title="All announcements">
          {isLoading ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : (
            <AnnouncementsTable announcements={data} />
          )}
        </Panel>
      </div>
    </div>
  );
}
