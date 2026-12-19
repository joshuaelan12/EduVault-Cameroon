'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Inbox,
  Percent,
  TrendingUp,
  UserPlus,
  Users,
  UserX,
  Wallet,
} from 'lucide-react';
import { useAdminData } from '@/components/admin/AdminDataProvider';
import { PageHeader, Panel, RulesNotice, StatCard } from '@/components/admin/AdminUi';
import { DailyBarChart } from '@/components/admin/DailyBarChart';
import { Button } from '@/components/ui/button';
import { BackupButton } from '@/components/admin/BackupButton';
import { ImportBackupButton } from '@/components/admin/ImportBackupButton';
import { ACTIVATION_FEE, dailySeries, formatDate, formatXAF, initials, toDate } from '@/lib/admin';

export default function AdminOverviewPage() {
  const { users, payments, messages } = useAdminData();

  const stats = useMemo(() => {
    const total = users.data.length;
    const active = users.data.filter((u) => u.isActive).length;
    const weekAgo = Date.now() - 7 * 864e5;
    const monthAgo = Date.now() - 30 * 864e5;
    const newThisWeek = users.data.filter((u) => (toDate(u.createdAt)?.getTime() ?? 0) >= weekAgo).length;
    const withDate = users.data.filter((u) => toDate(u.createdAt)).length;
    const revenue = payments.data.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const revenue30 = payments.data
      .filter((p) => (toDate(p.createdAt)?.getTime() ?? 0) >= monthAgo)
      .reduce((s, p) => s + (Number(p.amount) || 0), 0);
    const paidUserIds = new Set(payments.data.map((p) => p.userId));
    const activeWithoutPayment = users.data.filter((u) => u.isActive && !paidUserIds.has(u.id)).length;
    return {
      total,
      active,
      inactive: total - active,
      conversion: total ? Math.round((active / total) * 100) : 0,
      newThisWeek,
      withDate,
      revenue,
      revenue30,
      estimatedRevenue: active * ACTIVATION_FEE,
      activeWithoutPayment,
      openMessages: messages.data.filter((m) => m.status !== 'resolved').length,
    };
  }, [users.data, payments.data, messages.data]);

  const signupSeries = useMemo(() => dailySeries(users.data, (u) => toDate(u.createdAt), () => 1), [users.data]);
  const revenueSeries = useMemo(
    () => dailySeries(payments.data, (p) => toDate(p.createdAt), (p) => Number(p.amount) || 0),
    [payments.data]
  );

  const recentUsers = useMemo(
    () =>
      [...users.data]
        .filter((u) => toDate(u.createdAt))
        .sort((a, b) => toDate(b.createdAt)!.getTime() - toDate(a.createdAt)!.getTime())
        .slice(0, 6),
    [users.data]
  );
  const recentPayments = useMemo(
    () =>
      [...payments.data]
        .sort((a, b) => (toDate(b.createdAt)?.getTime() ?? 0) - (toDate(a.createdAt)?.getTime() ?? 0))
        .slice(0, 6),
    [payments.data]
  );

  const loading = users.isLoading;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="A live overview of your students, payments and support requests."
        actions={
          <div className="flex flex-wrap gap-2">
            <BackupButton />
            <ImportBackupButton />
            <Button asChild>
              <Link href="/admin/users">
                Manage users <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        }
      />

      {users.error && <RulesNotice what="users" />}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.total} icon={Users} loading={loading} hint={`${stats.newThisWeek} new in the last 7 days`} />
        <StatCard label="Active (paid) users" value={stats.active} icon={CheckCircle2} tone="green" loading={loading} hint={`${stats.inactive} not yet activated`} />
        <StatCard
          label="Revenue (recorded)"
          value={formatXAF(stats.revenue)}
          icon={Wallet}
          tone="amber"
          loading={payments.isLoading}
          hint={`${formatXAF(stats.revenue30)} in the last 30 days`}
        />
        <StatCard
          label="Activation rate"
          value={`${stats.conversion}%`}
          icon={Percent}
          tone="violet"
          loading={loading}
          hint="Share of registered users who paid"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Activation fees (estimate)" value={formatXAF(stats.estimatedRevenue)} icon={TrendingUp} tone="slate" loading={loading} hint={`Active users × ${ACTIVATION_FEE} XAF`} />
        <StatCard label="Inactive users" value={stats.inactive} icon={UserX} tone="rose" loading={loading} hint="Registered but not paid – follow up!" />
        <StatCard label="New this week" value={stats.newThisWeek} icon={UserPlus} tone="primary" loading={loading} hint="Users with a recorded sign-up date" />
        <StatCard label="Open support messages" value={stats.openMessages} icon={Inbox} tone="amber" loading={messages.isLoading} hint={<Link href="/admin/messages" className="underline">Open the inbox</Link>} />
      </div>

      {/* Activation progress */}
      <Panel title="Activation progress" description={`${stats.active} of ${stats.total} registered users have activated their account.`}>
        <div className="h-3 w-full overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={stats.conversion} aria-valuemin={0} aria-valuemax={100} aria-label="Activation rate">
          <div className="h-full rounded-full bg-green-600 transition-all" style={{ width: `${stats.conversion}%` }} />
        </div>
        <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm">
          <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-green-600" /> Active: {stats.active}</span>
          <span className="flex items-center gap-2 text-muted-foreground"><span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/40" /> Not activated: {stats.inactive}</span>
        </div>
        {stats.activeWithoutPayment > 0 && !payments.error && (
          <p className="mt-3 text-xs text-muted-foreground">
            {stats.activeWithoutPayment} active user(s) have no recorded payment – they were activated before payment recording
            started, or manually by an admin.
          </p>
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="New sign-ups" description="Last 30 days">
          <DailyBarChart data={signupSeries} label="Sign-ups" />
          {stats.withDate < stats.total && (
            <p className="mt-2 text-xs text-muted-foreground">
              {stats.total - stats.withDate} older account(s) have no sign-up date and are not shown.
            </p>
          )}
        </Panel>
        <Panel title="Revenue" description="Recorded payments, last 30 days">
          {payments.error ? <RulesNotice what="payments" /> : <DailyBarChart data={revenueSeries} label="Revenue" formatValue={formatXAF} />}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Latest sign-ups"
          actions={<Button variant="ghost" size="sm" asChild><Link href="/admin/users">View all</Link></Button>}
        >
          {recentUsers.length === 0 ? (
            <p className="text-sm text-muted-foreground">No dated sign-ups yet.</p>
          ) : (
            <ul className="divide-y">
              {recentUsers.map((u) => (
                <li key={u.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {initials(u.fullName)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{u.fullName || 'Unnamed'}</p>
                    <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                    <p className="mt-0.5 text-xs text-muted-foreground">{formatDate(u.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel
          title="Latest payments"
          actions={<Button variant="ghost" size="sm" asChild><Link href="/admin/payments">View all</Link></Button>}
        >
          {payments.error ? (
            <RulesNotice what="payments" />
          ) : recentPayments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No payments recorded yet. New payments appear here automatically.</p>
          ) : (
            <ul className="divide-y">
              {recentPayments.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <Wallet className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.userName || p.userEmail || p.userId}</p>
                    <p className="truncate text-xs text-muted-foreground">{formatDate(p.createdAt, true)}</p>
                  </div>
                  <p className="font-semibold">{formatXAF(Number(p.amount) || 0)}</p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </div>
  );
}
