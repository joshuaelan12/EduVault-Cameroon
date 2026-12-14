'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BadgeCheck, Check, Download, Loader2, Lock, Sparkles, Ticket } from 'lucide-react';
import type { PaperEntry } from '@/lib/catalog';
import { DAILY_DOWNLOAD_LIMIT, PRICES, type PaymentPurpose } from '@/lib/pricing';
import { formatXAF } from '@/lib/admin';
import { useEntitlements } from '@/hooks/use-entitlements';
import { useStartPayment } from '@/hooks/use-fapshi-payment';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import PdfViewer from './PdfViewer';
import PaperTutor from './PaperTutor';

export type ViewerPaper = Pick<PaperEntry, 'id' | 'url' | 'title' | 'year' | 'label' | 'context' | 'free' | 'collectionLabel' | 'collectionHref'>;

function BuyOption({
  title,
  price,
  points,
  highlight,
  busy,
  disabled,
  onClick,
}: {
  title: string;
  price: number;
  points: string[];
  highlight?: boolean;
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <div className={cn('relative flex flex-col rounded-xl border p-4', highlight && 'border-primary ring-1 ring-primary')}>
      {highlight && (
        <span className="absolute -top-2.5 right-3 rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">
          Best value
        </span>
      )}
      <p className="font-semibold">{title}</p>
      <p className="mt-1 text-2xl font-bold">{formatXAF(price)}</p>
      <ul className="mt-3 flex-1 space-y-1.5 text-sm text-muted-foreground">
        {points.map((p) => (
          <li key={p} className="flex gap-2">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
            {p}
          </li>
        ))}
      </ul>
      <Button className="mt-4 w-full" variant={highlight ? 'default' : 'outline'} onClick={onClick} disabled={disabled}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        {busy ? 'Opening payment…' : `Pay ${formatXAF(price)}`}
      </Button>
    </div>
  );
}

export default function PaperViewer({ paper }: { paper: ViewerPaper }) {
  const { toast } = useToast();
  const ent = useEntitlements(paper.id);
  const { start, starting } = useStartPayment();
  const [buyOpen, setBuyOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const state = ent.stateFor(paper);

  async function onDownload() {
    if (!state.can) {
      if (state.reason === 'locked') setBuyOpen(true);
      return;
    }
    setDownloading(true);
    try {
      await ent.download(paper);
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Download failed', description: e?.message === 'limit' ? 'Daily limit reached.' : e?.message });
    } finally {
      setDownloading(false);
    }
  }

  async function buy(purpose: PaymentPurpose) {
    try {
      await start(purpose, { paperId: paper.id, paperTitle: paper.title, returnTo: `/dashboard/paper/${paper.id}` });
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Payment error', description: e?.message });
    }
  }

  const hint =
    state.reason === 'free'
      ? 'Results booklets are free to download.'
      : state.reason === 'pass'
        ? `Download pass · ${ent.remainingToday} of ${DAILY_DOWNLOAD_LIMIT} downloads left today`
        : state.reason === 'purchased'
          ? `You bought this paper · ${ent.remainingToday} of ${DAILY_DOWNLOAD_LIMIT} downloads left today`
          : state.reason === 'limit'
            ? `You have used today's ${DAILY_DOWNLOAD_LIMIT} downloads. You can download again after midnight.`
            : state.reason === 'locked'
              ? `Read it here for free. Download it for ${formatXAF(PRICES.paper)}, or get every paper with the ${formatXAF(PRICES.pass)} pass.`
              : 'Checking your downloads…';

  return (
    <div className="space-y-4">
      <Link href={paper.collectionHref} className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {paper.collectionLabel}
      </Link>

      <div className="flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm md:flex-row md:items-center md:justify-between md:p-5">
        <div className="min-w-0">
          <p className="text-sm font-medium text-primary">{paper.context}</p>
          <h1 className="mt-0.5 text-xl font-bold tracking-tight md:text-2xl">{paper.title}</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            {state.reason === 'pass' || state.reason === 'purchased' ? (
              <BadgeCheck className="h-4 w-4 shrink-0 text-green-600" aria-hidden="true" />
            ) : state.reason === 'locked' ? (
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : null}
            {hint}
          </p>
        </div>
        <div className="flex shrink-0 flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
          <Button size="lg" onClick={onDownload} disabled={downloading || state.reason === 'loading' || state.reason === 'limit'}>
            {downloading || state.reason === 'loading' ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Download className="mr-2 h-4 w-4" aria-hidden="true" />
            )}
            {state.reason === 'locked' ? `Download – ${formatXAF(PRICES.paper)}` : state.reason === 'limit' ? 'Limit reached' : 'Download PDF'}
          </Button>
          {state.reason === 'locked' && (
            <Button size="lg" variant="outline" onClick={() => setBuyOpen(true)}>
              <Ticket className="mr-2 h-4 w-4" aria-hidden="true" /> Download pass
            </Button>
          )}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-4">
        <PdfViewer url={paper.url} title={paper.title} />
        <PaperTutor paper={paper} />
      </div>

      <Dialog open={buyOpen} onOpenChange={setBuyOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" /> Download papers
            </DialogTitle>
            <DialogDescription>
              Your account lets you read every paper here. To save papers on your phone or computer, choose an option. You pay
              with MTN Mobile Money or Orange Money on Fapshi&apos;s secure page.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 pt-2 sm:grid-cols-2">
            <BuyOption
              title="This paper"
              price={PRICES.paper}
              points={[paper.title, 'Download it again whenever you want', 'Yours for life']}
              busy={starting === 'paper'}
              disabled={starting !== null}
              onClick={() => buy('paper')}
            />
            <BuyOption
              title="Download pass"
              price={PRICES.pass}
              points={['Download any paper in the library', `Up to ${DAILY_DOWNLOAD_LIMIT} downloads a day`, 'Includes new papers we add', 'Yours for life']}
              highlight
              busy={starting === 'pass'}
              disabled={starting !== null}
              onClick={() => buy('pass')}
            />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
