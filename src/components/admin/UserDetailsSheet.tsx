'use client';

import { useMemo, useState } from 'react';
import { collection, doc, updateDoc } from 'firebase/firestore';
import { Copy, Mail, MessageCircle, Phone, ShieldCheck, Wallet } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { useSafeCollection } from '@/hooks/use-safe-collection';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { type AdminUser, type PaymentRecord, formatDate, formatXAF, initials, whatsappLink } from '@/lib/admin';

export function UserDetailsSheet({ user, onOpenChange }: { user: AdminUser | null; onOpenChange: (open: boolean) => void }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [saving, setSaving] = useState(false);

  const paymentsQuery = useMemo(
    () => (user ? collection(firestore, 'users', user.id, 'payments') : null),
    [firestore, user]
  );
  const { data: payments, isLoading } = useSafeCollection<PaymentRecord>(paymentsQuery);

  const toggleActive = async (next: boolean) => {
    if (!user) return;
    setSaving(true);
    try {
      await updateDoc(doc(firestore, 'users', user.id), { isActive: next });
      toast({ title: next ? 'Account activated' : 'Account deactivated', description: user.fullName || user.email });
    } catch {
      toast({ variant: 'destructive', title: 'Could not update the account', description: 'Check your connection and admin rights.' });
    } finally {
      setSaving(false);
    }
  };

  const copy = (text?: string) => {
    if (!text) return;
    navigator.clipboard.writeText(text).then(() => toast({ title: 'Copied', description: text }));
  };

  const wa = whatsappLink(user?.phone);

  return (
    <Sheet open={Boolean(user)} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-md">
        {user && (
          <>
            <SheetHeader className="items-center text-center">
              <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-bold text-primary-foreground">
                {initials(user.fullName)}
              </span>
              <SheetTitle>{user.fullName || 'Unnamed user'}</SheetTitle>
              <SheetDescription>Joined {formatDate(user.createdAt)}</SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-6">
              <div className="flex items-center justify-between rounded-xl border p-4">
                <div>
                  <p className="font-medium">Account active</p>
                  <p className="text-sm text-muted-foreground">Gives access to all past questions.</p>
                </div>
                <Switch checked={Boolean(user.isActive)} disabled={saving} onCheckedChange={toggleActive} aria-label="Toggle account activation" />
              </div>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground"><Mail className="h-4 w-4" /> Email</dt>
                  <dd className="flex min-w-0 items-center gap-1">
                    <span className="truncate">{user.email || '—'}</span>
                    {user.email && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copy(user.email)} aria-label="Copy email">
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground"><Phone className="h-4 w-4" /> Phone</dt>
                  <dd className="flex items-center gap-1">
                    <span>{user.phone || '—'}</span>
                    {user.phone && (
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => copy(user.phone)} aria-label="Copy phone">
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="flex items-center gap-2 text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Role</dt>
                  <dd className="capitalize">{user.role || 'student'}</dd>
                </div>
              </dl>

              <div className="grid grid-cols-2 gap-2">
                <Button variant="outline" asChild disabled={!user.email}>
                  <a href={`mailto:${user.email}`}><Mail className="mr-2 h-4 w-4" /> Email</a>
                </Button>
                <Button variant="outline" asChild disabled={!wa}>
                  <a href={wa ?? '#'} target="_blank" rel="noopener noreferrer"><MessageCircle className="mr-2 h-4 w-4" /> WhatsApp</a>
                </Button>
              </div>

              <div>
                <h3 className="mb-2 flex items-center gap-2 font-semibold"><Wallet className="h-4 w-4" /> Payments</h3>
                {isLoading ? (
                  <div className="h-12 animate-pulse rounded-lg bg-muted" />
                ) : !payments || payments.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No recorded payments for this user.</p>
                ) : (
                  <ul className="divide-y rounded-xl border">
                    {payments.map((p) => (
                      <li key={p.id} className="flex items-center justify-between gap-3 p-3 text-sm">
                        <div className="min-w-0">
                          <p className="truncate font-mono text-xs">{p.transId || p.id}</p>
                          <p className="text-xs text-muted-foreground">{formatDate(p.createdAt, true)}</p>
                        </div>
                        <span className="font-semibold">{formatXAF(Number(p.amount) || 0)}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <p className="text-xs text-muted-foreground">User ID: <span className="font-mono">{user.id}</span></p>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
