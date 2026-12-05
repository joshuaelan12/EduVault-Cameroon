'use client';

import { useMemo, useState } from 'react';
import { deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { CheckCircle2, Inbox, Mail, MessageCircle, RotateCcw, Search, Trash2 } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { useAdminData } from '@/components/admin/AdminDataProvider';
import { EmptyState, PageHeader, Panel, RulesNotice, StatCard } from '@/components/admin/AdminUi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
import { useToast } from '@/hooks/use-toast';
import { formatDate, toDate, whatsappLink, type ContactMessage } from '@/lib/admin';
import { cn } from '@/lib/utils';

type Filter = 'new' | 'resolved' | 'all';

function replyLinks(m: ContactMessage) {
  const isEmail = /\S+@\S+\.\S+/.test(m.contact);
  const subject = encodeURIComponent(`Re: ${m.topic || 'Your message'} – Cameroon Past Questions`);
  return {
    email: isEmail ? `mailto:${m.contact}?subject=${subject}` : null,
    whatsapp: isEmail ? null : whatsappLink(m.contact),
  };
}

export default function MessagesPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const { messages } = useAdminData();
  const [filter, setFilter] = useState<Filter>('new');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const all = messages.data;
  const open = all.filter((m) => m.status !== 'resolved');
  const weekAgo = Date.now() - 7 * 86400000;
  const thisWeek = all.filter((m) => (toDate(m.createdAt)?.getTime() ?? 0) >= weekAgo).length;

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    return all
      .filter((m) => (filter === 'all' ? true : filter === 'new' ? m.status !== 'resolved' : m.status === 'resolved'))
      .filter((m) => !q || [m.name, m.contact, m.topic, m.message].some((v) => v?.toLowerCase().includes(q)));
  }, [all, filter, search]);

  const setStatus = async (m: ContactMessage, status: 'new' | 'resolved') => {
    setBusy(m.id);
    try {
      await updateDoc(doc(firestore, 'contactMessages', m.id), { status });
      toast({ title: status === 'resolved' ? 'Marked as resolved' : 'Reopened' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not update the message' });
    } finally {
      setBusy(null);
    }
  };

  const remove = async (m: ContactMessage) => {
    setBusy(m.id);
    try {
      await deleteDoc(doc(firestore, 'contactMessages', m.id));
      toast({ title: 'Message deleted' });
    } catch {
      toast({ variant: 'destructive', title: 'Could not delete the message' });
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Support Inbox" description="Messages sent through the contact form on the website." />

      {messages.error && <RulesNotice what="support messages" />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Open messages" value={open.length} icon={Inbox} tone={open.length ? 'amber' : 'green'} loading={messages.isLoading} />
        <StatCard label="Received this week" value={thisWeek} icon={Mail} tone="violet" loading={messages.isLoading} />
        <StatCard label="All messages" value={all.length} icon={CheckCircle2} tone="slate" loading={messages.isLoading} />
      </div>

      <Panel
        actions={
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center">
            <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
              <TabsList>
                <TabsTrigger value="new">Open ({open.length})</TabsTrigger>
                <TabsTrigger value="resolved">Resolved ({all.length - open.length})</TabsTrigger>
                <TabsTrigger value="all">All</TabsTrigger>
              </TabsList>
            </Tabs>
            <div className="relative sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search messages" className="pl-9" aria-label="Search messages" />
            </div>
          </div>
        }
        title="Messages"
      >
        {messages.isLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-28 animate-pulse rounded-xl bg-muted" />
            ))}
          </div>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={filter === 'new' ? 'Inbox zero' : 'No messages'}
            text={filter === 'new' ? 'There are no open messages. New messages from the contact form appear here.' : 'Nothing matches this view.'}
          />
        ) : (
          <ul className="space-y-3">
            {shown.map((m) => {
              const links = replyLinks(m);
              const resolved = m.status === 'resolved';
              return (
                <li key={m.id} className={cn('rounded-xl border p-4', resolved ? 'bg-muted/30' : 'bg-card')}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold">{m.name}</p>
                        <Badge variant={resolved ? 'secondary' : 'default'}>{resolved ? 'Resolved' : 'Open'}</Badge>
                        {m.topic && <Badge variant="outline">{m.topic}</Badge>}
                      </div>
                      <p className="break-all text-sm text-muted-foreground">{m.contact}</p>
                    </div>
                    <p className="shrink-0 text-xs text-muted-foreground">{formatDate(m.createdAt, true)}</p>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap break-words text-sm">{m.message}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {links.email && (
                      <Button asChild size="sm" variant="outline">
                        <a href={links.email}>
                          <Mail className="mr-2 h-4 w-4" /> Reply by email
                        </a>
                      </Button>
                    )}
                    {links.whatsapp && (
                      <Button asChild size="sm" variant="outline">
                        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="mr-2 h-4 w-4" /> WhatsApp
                        </a>
                      </Button>
                    )}
                    <Button size="sm" variant={resolved ? 'outline' : 'default'} disabled={busy === m.id} onClick={() => setStatus(m, resolved ? 'new' : 'resolved')}>
                      {resolved ? <RotateCcw className="mr-2 h-4 w-4" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                      {resolved ? 'Reopen' : 'Mark resolved'}
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button size="sm" variant="ghost" className="text-destructive hover:text-destructive" disabled={busy === m.id}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete this message?</AlertDialogTitle>
                          <AlertDialogDescription>The message from {m.name} will be removed permanently.</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => remove(m)}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
    </div>
  );
}
