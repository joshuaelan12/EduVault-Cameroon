'use client';

import { useEffect, useState } from 'react';
import { sendEmailVerification } from 'firebase/auth';
import { Loader2, MailCheck } from 'lucide-react';
import { doc } from 'firebase/firestore';
import { useDoc, useFirestore, useMemoFirebase, useUser } from '@/firebase';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { syncAccount, type SyncResult } from '@/lib/legacy-login';

function announce(toast: ReturnType<typeof useToast>['toast'], r: SyncResult | null) {
  if (r?.restored || r?.migrated)
    toast({ title: 'Welcome back!', description: 'Your previous account, activation and purchases have been restored.' });
}

/** Once per visit, after login: restore an old account from the backup, refresh admin access. */
export function AccountSync() {
  const { user } = useUser();
  const { toast } = useToast();
  useEffect(() => {
    if (!user) return;
    const key = `account-synced:${user.uid}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      /* storage blocked: sync anyway */
    }
    syncAccount(user).then((r) => announce(toast, r));
  }, [user, toast]);
  return null;
}

/**
 * Asks the student to confirm their email. Confirming protects the account and is what lets us
 * restore an account from before the move to the new system.
 */
export function VerifyEmailBanner() {
  const { user } = useUser();
  const firestore = useFirestore();
  const ref = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [firestore, user]);
  const { data: profile } = useDoc<{ legacyUid?: string }>(ref);
  const { toast } = useToast();
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState<'send' | 'check' | null>(null);
  const [verified, setVerified] = useState(false);

  // Coming back from the confirmation link: the saved login still says "not confirmed" until reloaded.
  useEffect(() => {
    if (!user || user.emailVerified) return;
    let live = true;
    user
      .reload()
      .then(async () => {
        if (!live || !user.emailVerified) return;
        setVerified(true);
        const r = await syncAccount(user);
        announce(toast, r);
        if (r?.admin) window.location.reload();
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [user, toast]);

  if (!user || user.emailVerified || verified) return null;

  async function send() {
    if (!user) return;
    setBusy('send');
    try {
      await sendEmailVerification(user, { url: `${window.location.origin}/dashboard` });
      setSent(true);
      toast({ title: 'Email sent', description: `Open the link we sent to ${user.email}, then come back here.` });
    } catch (e: any) {
      toast({
        variant: 'destructive',
        title: 'Could not send the email',
        description: e?.code === 'auth/too-many-requests' ? 'Please wait a few minutes before asking again.' : e?.message,
      });
    } finally {
      setBusy(null);
    }
  }

  async function check() {
    if (!user) return;
    setBusy('check');
    try {
      await user.reload();
      if (!user.emailVerified) {
        toast({ title: 'Not confirmed yet', description: 'Open the link in the email first. Check your spam folder too.' });
        return;
      }
      setVerified(true);
      const r = await syncAccount(user);
      announce(toast, r);
      if (!r?.restored && !r?.migrated) toast({ title: 'Email confirmed', description: 'Thank you!' });
      if (r?.admin) window.location.reload();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex gap-3">
        <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
        <div className="text-sm">
          <p className="font-semibold">Please confirm your email address</p>
          <p className="text-amber-900/80">
            {sent ? (
              <>We sent a link to <span className="font-medium">{user.email}</span>. Open it, then press &ldquo;I&rsquo;ve confirmed&rdquo;.</>
            ) : (
              profile?.legacyUid ? (
                <>It keeps your account safe and lets you reset your password if you ever forget it.</>
              ) : (
                <>Had an account with us before? Confirming your email also brings back your activation and purchases.</>
              )
            )}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button size="sm" variant={sent ? 'outline' : 'default'} onClick={send} disabled={busy !== null}>
          {busy === 'send' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {sent ? 'Send again' : 'Send confirmation email'}
        </Button>
        <Button size="sm" variant={sent ? 'default' : 'outline'} onClick={check} disabled={busy !== null}>
          {busy === 'check' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          I&rsquo;ve confirmed
        </Button>
      </div>
    </div>
  );
}
