'use client';

import Link from 'next/link';
import { BadgeCheck, Download, FileText, Loader2, Ticket } from 'lucide-react';
import { useEntitlements } from '@/hooks/use-entitlements';
import { useStartPayment } from '@/hooks/use-fapshi-payment';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { DAILY_DOWNLOAD_LIMIT, PRICES } from '@/lib/pricing';
import { formatDate, formatXAF } from '@/lib/admin';

export default function DownloadsPage() {
  const ent = useEntitlements();
  const { start, starting } = useStartPayment();
  const { toast } = useToast();

  async function buyPass() {
    try {
      await start('pass', { returnTo: '/dashboard/downloads' });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Payment error', description: e?.message });
    }
  }

  const purchases = [...ent.purchases].sort((a, b) => String(a.paperTitle ?? '').localeCompare(String(b.paperTitle ?? '')));

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">My Downloads</h1>
        <p className="max-w-3xl text-muted-foreground">
          Your account lets you read every paper on the website. Downloading a paper to keep on your device costs{' '}
          {formatXAF(PRICES.paper)} per paper, or {formatXAF(PRICES.pass)} once for the download pass. GCE results booklets are
          always free.
        </p>
      </div>

      <section className="rounded-2xl border bg-card p-5 shadow-sm">
        {ent.loading ? (
          <p className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…
          </p>
        ) : ent.hasPass ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                <BadgeCheck className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-semibold">You have the download pass</h2>
                <p className="text-sm text-muted-foreground">Download any paper in the library, for life, up to {DAILY_DOWNLOAD_LIMIT} a day.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-2xl font-bold tabular-nums">
                {ent.remainingToday}
                <span className="text-base font-medium text-muted-foreground"> / {DAILY_DOWNLOAD_LIMIT}</span>
              </p>
              <p className="text-xs text-muted-foreground">downloads left today</p>
            </div>
          </div>
        ) : (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Ticket className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-semibold">Download pass – {formatXAF(PRICES.pass)}, once</h2>
                <p className="text-sm text-muted-foreground">
                  Download any paper in the library, including new ones, for life. Up to {DAILY_DOWNLOAD_LIMIT} downloads a day.
                </p>
              </div>
            </div>
            <Button size="lg" onClick={buyPass} disabled={starting !== null} className="shrink-0">
              {starting === 'pass' ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Ticket className="mr-2 h-4 w-4" />}
              {starting === 'pass' ? 'Opening payment…' : `Get the pass – ${formatXAF(PRICES.pass)}`}
            </Button>
          </div>
        )}
      </section>

      <section className="rounded-2xl border bg-card shadow-sm">
        <header className="flex items-center justify-between gap-3 border-b px-5 py-3">
          <h2 className="font-semibold">Papers you bought</h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">{purchases.length}</span>
        </header>
        {purchases.length === 0 ? (
          <div className="flex flex-col items-center gap-2 px-5 py-12 text-center">
            <Download className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
            <p className="font-medium">No papers bought yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              Open any paper and press Download to buy it for {formatXAF(PRICES.paper)}.
            </p>
            <Button variant="link" asChild>
              <Link href="/dashboard/gce">Browse GCE papers</Link>
            </Button>
          </div>
        ) : (
          <ul className="divide-y">
            {purchases.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <FileText className="h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.paperTitle || p.paperId}</p>
                    <p className="text-xs text-muted-foreground">Bought {formatDate(p.createdAt)}</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <Link href={`/dashboard/paper/${p.paperId}`}>Open</Link>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
