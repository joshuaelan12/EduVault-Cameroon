'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Download,
  Loader2,
  Receipt,
  Search,
  ShieldQuestion,
  TrendingUp,
  Wallet,
  XCircle,
} from 'lucide-react';
import { useAdminData } from '@/components/admin/AdminDataProvider';
import { EmptyState, PageHeader, Panel, RulesNotice, StatCard } from '@/components/admin/AdminUi';
import { DailyBarChart } from '@/components/admin/DailyBarChart';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { PURPOSE_LABELS, purposeOf, type PaymentPurpose } from '@/lib/pricing';
import { type PaymentRecord, dailySeries, downloadCsv, formatDate, formatXAF, toDate } from '@/lib/admin';

type Verification = 'checking' | 'verified' | 'mismatch' | 'failed' | 'error';

function VerificationBadge({ state }: { state?: Verification }) {
  if (!state) return <span className="text-xs text-muted-foreground">Not checked</span>;
  const map = {
    checking: { icon: Loader2, text: 'Checking…', cls: 'bg-muted text-muted-foreground', spin: true },
    verified: { icon: BadgeCheck, text: 'Verified', cls: 'bg-green-100 text-green-700', spin: false },
    mismatch: { icon: ShieldQuestion, text: 'Different user', cls: 'bg-amber-100 text-amber-800', spin: false },
    failed: { icon: XCircle, text: 'Not successful', cls: 'bg-rose-100 text-rose-700', spin: false },
    error: { icon: AlertCircle, text: 'Check failed', cls: 'bg-muted text-muted-foreground', spin: false },
  }[state];
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${map.cls}`}>
      <map.icon className={`h-3.5 w-3.5 ${map.spin ? 'animate-spin' : ''}`} aria-hidden="true" />
      {map.text}
    </span>
  );
}

export default function AdminPaymentsPage() {
  const { payments, users } = useAdminData();
  const [search, setSearch] = useState('');
  const [verification, setVerification] = useState<Record<string, Verification>>({});

  const sorted = useMemo(
    () => [...payments.data].sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0)),
    [payments.data]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return sorted;
    return sorted.filter((p) => [p.userName, p.userEmail, p.transId, p.userId].some((v) => v?.toLowerCase().includes(q)));
  }, [sorted, search]);

  const stats = useMemo(() => {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sum = (list: PaymentRecord[]) => list.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const time = (p: PaymentRecord) => toDate(p.createdAt)?.getTime() ?? 0;
    return {
      total: sum(payments.data),
      count: payments.data.length,
      month: sum(payments.data.filter((p) => time(p) >= startOfMonth)),
      today: sum(payments.data.filter((p) => time(p) >= startOfToday)),
      byType: (['activation', 'paper', 'pass'] as PaymentPurpose[]).map((t) => {
        const list = payments.data.filter((p) => purposeOf(p) === t);
        return { type: t, count: list.length, amount: sum(list) };
      }),
    };
  }, [payments.data]);

  const monthly = useMemo(() => {
    const map = new Map<string, { label: string; amount: number; count: number }>();
    for (const p of payments.data) {
      const d = toDate(p.createdAt);
      if (!d) continue;
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const entry = map.get(key) ?? { label: d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), amount: 0, count: 0 };
      entry.amount += Number(p.amount) || 0;
      entry.count += 1;
      map.set(key, entry);
    }
    return [...map.entries()].sort((a, b) => b[0].localeCompare(a[0])).slice(0, 12).map(([, v]) => v);
  }, [payments.data]);

  const series = useMemo(() => dailySeries(payments.data, (p) => toDate(p.createdAt), (p) => Number(p.amount) || 0), [payments.data]);

  const activeWithoutPayment = useMemo(() => {
    const paid = new Set(payments.data.map((p) => p.userId));
    return users.data.filter((u) => u.isActive && !paid.has(u.id));
  }, [users.data, payments.data]);

  const verify = async (p: PaymentRecord) => {
    const transId = p.transId || p.id;
    setVerification((v) => ({ ...v, [p.id]: 'checking' }));
    try {
      const res = await fetch(`/api/fapshi/check?transId=${encodeURIComponent(transId)}&uid=${encodeURIComponent(p.userId)}${p.legacyUserId ? `&alt=${encodeURIComponent(p.legacyUserId)}` : ''}`);
      const data = await res.json();
      let state: Verification = 'error';
      if (res.ok) {
        if (data.status !== 'SUCCESSFUL') state = 'failed';
        else state = data.matchesUser === false ? 'mismatch' : 'verified';
      }
      setVerification((v) => ({ ...v, [p.id]: state }));
    } catch {
      setVerification((v) => ({ ...v, [p.id]: 'error' }));
    }
  };

  const verifyVisible = async () => {
    for (const p of filtered.slice(0, 25)) {
      // Sequential to stay gentle on the payment provider's API.
      // eslint-disable-next-line no-await-in-loop
      await verify(p);
    }
  };

  const exportCsv = () =>
    downloadCsv(
      `payments-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Date', 'Name', 'Email', 'Type', 'Paper', 'Amount (XAF)', 'Method', 'Transaction ID', 'User ID'],
      filtered.map((p) => [formatDate(p.createdAt, true), p.userName, p.userEmail, PURPOSE_LABELS[purposeOf(p)], p.paperTitle ?? '', p.amount, p.medium, p.transId, p.userId])
    );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payments & Revenue"
        description="Every payment recorded by the app – activations, single paper downloads and download passes – with on-demand verification against Fapshi."
        actions={
          <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
            <Download className="mr-2 h-4 w-4" /> Export CSV
          </Button>
        }
      />

      {payments.error && <RulesNotice what="payments" />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total revenue" value={formatXAF(stats.total)} icon={Wallet} tone="amber" loading={payments.isLoading} />
        <StatCard label="This month" value={formatXAF(stats.month)} icon={CalendarDays} tone="primary" loading={payments.isLoading} />
        <StatCard label="Today" value={formatXAF(stats.today)} icon={TrendingUp} tone="green" loading={payments.isLoading} />
        <StatCard label="Payments" value={stats.count} icon={Receipt} tone="violet" loading={payments.isLoading} hint={stats.byType.map((b) => `${b.count} ${b.type === 'activation' ? 'activations' : b.type === 'paper' ? 'papers' : 'passes'}`).join(' · ')} />
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.byType.map((b) => (
          <div key={b.type} className="flex items-center justify-between rounded-xl border bg-card px-4 py-3 text-sm shadow-sm">
            <span>
              <span className="font-medium">{PURPOSE_LABELS[b.type]}</span>
              <span className="text-muted-foreground"> · {b.count}</span>
            </span>
            <span className="font-semibold tabular-nums">{formatXAF(b.amount)}</span>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Daily revenue" description="Last 30 days" className="lg:col-span-2">
          <DailyBarChart data={series} label="Revenue" formatValue={formatXAF} />
        </Panel>
        <Panel title="By month">
          {monthly.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments yet.</p>
          ) : (
            <ul className="divide-y">
              {monthly.map((m) => (
                <li key={m.label} className="flex items-center justify-between py-2.5 text-sm">
                  <span>{m.label}</span>
                  <span className="text-right">
                    <span className="font-semibold">{formatXAF(m.amount)}</span>
                    <span className="block text-xs text-muted-foreground">{m.count} payment(s)</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        title="Payment history"
        description="Use “Verify” to confirm a payment directly with Fapshi."
        actions={
          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative sm:w-64">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search payments" className="pl-9" aria-label="Search payments" />
            </div>
            <Button variant="secondary" onClick={verifyVisible} disabled={filtered.length === 0}>
              <BadgeCheck className="mr-2 h-4 w-4" /> Verify first 25
            </Button>
          </div>
        }
      >
        {payments.isLoading ? (
          <div className="h-32 animate-pulse rounded-xl bg-muted" />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Receipt} title="No payments yet" text="Payments are recorded automatically when Fapshi confirms a student’s payment." />
        ) : (
          <>
            <div className="hidden overflow-hidden rounded-xl border md:block">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Student</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Transaction</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((p) => (
                    <TableRow key={`${p.userId}-${p.id}`}>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(p.createdAt, true)}</TableCell>
                      <TableCell>
                        <p className="font-medium">{p.userName || '—'}</p>
                        <p className="text-xs text-muted-foreground">{p.userEmail}</p>
                      </TableCell>
                      <TableCell>
                        <p className="whitespace-nowrap">{PURPOSE_LABELS[purposeOf(p)]}</p>
                        {p.paperTitle && <p className="max-w-[220px] truncate text-xs text-muted-foreground">{p.paperTitle}</p>}
                      </TableCell>
                      <TableCell className="whitespace-nowrap font-semibold">{formatXAF(Number(p.amount) || 0)}</TableCell>
                      <TableCell>
                        <p className="font-mono text-xs">{p.transId || p.id}</p>
                        {p.medium && <p className="text-xs capitalize text-muted-foreground">{p.medium}</p>}
                      </TableCell>
                      <TableCell><VerificationBadge state={verification[p.id]} /></TableCell>
                      <TableCell className="text-right">
                        <Button size="sm" variant="ghost" onClick={() => verify(p)} disabled={verification[p.id] === 'checking'}>
                          Verify
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <ul className="space-y-3 md:hidden">
              {filtered.map((p) => (
                <li key={`${p.userId}-${p.id}`} className="rounded-xl border p-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{p.userName || p.userEmail || '—'}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(p.createdAt, true)}</p>
                      <p className="mt-1 text-xs">{PURPOSE_LABELS[purposeOf(p)]}{p.paperTitle ? ` · ${p.paperTitle}` : ''}</p>
                      <p className="mt-1 truncate font-mono text-xs text-muted-foreground">{p.transId || p.id}</p>
                    </div>
                    <p className="font-semibold">{formatXAF(Number(p.amount) || 0)}</p>
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <VerificationBadge state={verification[p.id]} />
                    <Button size="sm" variant="outline" onClick={() => verify(p)} disabled={verification[p.id] === 'checking'}>
                      Verify
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>

      {activeWithoutPayment.length > 0 && !payments.error && (
        <Panel
          title="Active users without a recorded payment"
          description="Activated before payment recording started, or activated manually. Worth a quick check."
        >
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {activeWithoutPayment.slice(0, 30).map((u) => (
              <li key={u.id} className="truncate rounded-lg border px-3 py-2 text-sm">
                <span className="font-medium">{u.fullName || 'Unnamed'}</span>
                <span className="block truncate text-xs text-muted-foreground">{u.email}</span>
              </li>
            ))}
          </ul>
          {activeWithoutPayment.length > 30 && (
            <p className="mt-3 text-sm text-muted-foreground">
              And {activeWithoutPayment.length - 30} more. See the <Link href="/admin/users" className="underline">users page</Link>.
            </p>
          )}
        </Panel>
      )}
    </div>
  );
}
