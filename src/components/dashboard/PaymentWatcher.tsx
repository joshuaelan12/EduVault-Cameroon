'use client';

import { useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { usePendingPayment } from '@/hooks/use-fapshi-payment';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { PRICES } from '@/lib/pricing';
import { formatXAF } from '@/lib/admin';

/** Confirms a paper or pass payment after the user comes back from Fapshi, on any dashboard page. */
export default function PaymentWatcher({ fullName }: { fullName?: string | null }) {
  const { pending, outcome, cancel, clearOutcome } = usePendingPayment(['paper', 'pass'], fullName);
  const { toast } = useToast();

  useEffect(() => {
    if (!outcome) return;
    const what = outcome.payment.purpose === 'pass' ? 'Your download pass' : outcome.payment.paperTitle || 'Your paper';
    if (outcome.kind === 'confirmed') {
      toast({ title: 'Payment confirmed', description: `${what} is ready. Use the Download button to save papers.` });
    } else {
      toast({
        variant: 'destructive',
        title: 'Payment not completed',
        description: 'The payment failed, expired or could not be checked. If money left your account, contact us with the transaction ID.',
      });
    }
    clearOutcome();
  }, [outcome, toast, clearOutcome]);

  if (!pending) return null;
  const amount = PRICES[pending.purpose];
  return (
    <div role="status" className="mb-4 flex flex-col gap-3 rounded-xl border border-primary/30 bg-primary/5 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
      <p className="flex items-start gap-2">
        <Loader2 className="mt-0.5 h-4 w-4 shrink-0 animate-spin text-primary" aria-hidden="true" />
        <span>
          Confirming your {formatXAF(amount)} payment for {pending.purpose === 'pass' ? 'the download pass' : pending.paperTitle || 'a paper'}. If you
          have not confirmed it yet, check your phone for the Mobile Money prompt.
        </span>
      </p>
      <Button variant="outline" size="sm" onClick={cancel} className="shrink-0">
        Stop checking
      </Button>
    </div>
  );
}
