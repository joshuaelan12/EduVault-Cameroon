'use client';

import { useMemo } from 'react';
import { CheckCircle2, Percent, Users, Wallet } from 'lucide-react';
import { useAdminData } from '@/components/admin/AdminDataProvider';
import { PageHeader, Panel, RulesNotice, StatCard } from '@/components/admin/AdminUi';
import { UsersTable } from '@/components/admin/UsersTable';
import { Skeleton } from '@/components/ui/skeleton';
import { ACTIVATION_FEE, formatXAF } from '@/lib/admin';

export default function AdminUsersPage() {
  const { users, payments } = useAdminData();

  const stats = useMemo(() => {
    const total = users.data.length;
    const active = users.data.filter((u) => u.isActive).length;
    const recorded = payments.data.reduce((s, p) => s + (Number(p.amount) || 0), 0);
    return { total, active, inactive: total - active, rate: total ? Math.round((active / total) * 100) : 0, recorded };
  }, [users.data, payments.data]);

  return (
    <div className="space-y-6">
      <PageHeader title="User Management" description="Search, review and activate student accounts." />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total users" value={stats.total} icon={Users} loading={users.isLoading} />
        <StatCard label="Active users" value={stats.active} icon={CheckCircle2} tone="green" loading={users.isLoading} hint={`${stats.inactive} inactive`} />
        <StatCard
          label="Amount generated"
          value={formatXAF(payments.error ? stats.active * ACTIVATION_FEE : stats.recorded)}
          icon={Wallet}
          tone="amber"
          loading={users.isLoading || payments.isLoading}
          hint={payments.error ? `Estimate: active users × ${ACTIVATION_FEE} XAF` : `Estimate from active users: ${formatXAF(stats.active * ACTIVATION_FEE)}`}
        />
        <StatCard label="Activation rate" value={`${stats.rate}%`} icon={Percent} tone="violet" loading={users.isLoading} />
      </div>

      <Panel title="All users" description="Click a user to see their details, contact them or view their payments.">
        {users.error ? (
          <RulesNotice what="users" />
        ) : users.isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <UsersTable users={users.data} />
        )}
      </Panel>
    </div>
  );
}
