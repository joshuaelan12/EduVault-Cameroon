'use client';

import { useMemo, useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { ChevronLeft, ChevronRight, Download, Search, Users } from 'lucide-react';
import { useFirestore } from '@/firebase';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { EmptyState } from '@/components/admin/AdminUi';
import { UserDetailsSheet } from '@/components/admin/UserDetailsSheet';
import { type AdminUser, downloadCsv, formatDate, initials, toDate } from '@/lib/admin';

type Filter = 'all' | 'active' | 'inactive';
type Sort = 'newest' | 'oldest' | 'name';
const PAGE_SIZE = 15;

export function UsersTable({ users }: { users: AdminUser[] }) {
  const firestore = useFirestore();
  const { toast } = useToast();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('newest');
  const [page, setPage] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const counts = useMemo(
    () => ({
      all: users.length,
      active: users.filter((u) => u.isActive).length,
      inactive: users.filter((u) => !u.isActive).length,
    }),
    [users]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = users.filter((u) => {
      if (filter === 'active' && !u.isActive) return false;
      if (filter === 'inactive' && u.isActive) return false;
      if (!q) return true;
      return [u.fullName, u.email, u.phone].some((v) => v?.toLowerCase().includes(q));
    });
    const time = (u: AdminUser) => toDate(u.createdAt)?.getTime() ?? 0;
    list.sort((a, b) => {
      if (sort === 'name') return (a.fullName || '').localeCompare(b.fullName || '');
      if (sort === 'oldest') return time(a) - time(b);
      return time(b) - time(a);
    });
    return list;
  }, [users, search, filter, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);
  const selected = users.find((u) => u.id === selectedId) ?? null;

  const toggle = async (u: AdminUser) => {
    setPending(u.id);
    try {
      await updateDoc(doc(firestore, 'users', u.id), { isActive: !u.isActive });
      toast({ title: !u.isActive ? 'Account activated' : 'Account deactivated', description: u.fullName || u.email });
    } catch {
      toast({ variant: 'destructive', title: 'Could not update the account' });
    } finally {
      setPending(null);
    }
  };

  const exportCsv = () => {
    downloadCsv(
      `users-${new Date().toISOString().slice(0, 10)}.csv`,
      ['Full name', 'Email', 'Phone', 'Status', 'Role', 'Joined'],
      filtered.map((u) => [u.fullName, u.email, u.phone, u.isActive ? 'Active' : 'Inactive', u.role, formatDate(u.createdAt)])
    );
  };

  const StatusBadge = ({ active }: { active?: boolean }) => (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${active ? 'bg-green-100 text-green-700' : 'bg-muted text-muted-foreground'}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-green-600' : 'bg-muted-foreground/60'}`} />
      {active ? 'Active' : 'Inactive'}
    </span>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={filter} onValueChange={(v) => { setFilter(v as Filter); setPage(0); }}>
          <TabsList>
            <TabsTrigger value="all">All ({counts.all})</TabsTrigger>
            <TabsTrigger value="active">Active ({counts.active})</TabsTrigger>
            <TabsTrigger value="inactive">Inactive ({counts.inactive})</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              placeholder="Search name, email or phone"
              className="pl-9"
              aria-label="Search users"
            />
          </div>
          <div className="flex gap-2">
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger className="w-full sm:w-36" aria-label="Sort users"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest first</SelectItem>
                <SelectItem value="oldest">Oldest first</SelectItem>
                <SelectItem value="name">Name A–Z</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={exportCsv} disabled={filtered.length === 0}>
              <Download className="mr-2 h-4 w-4" /> CSV
            </Button>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState icon={Users} title="No users found" text={search ? 'Try a different search.' : 'Users will appear here when they register.'} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border md:block">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Active</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((u) => (
                  <TableRow key={u.id} className="cursor-pointer" onClick={() => setSelectedId(u.id)}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                          {initials(u.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium">{u.fullName || 'Unnamed'}</p>
                          <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">{u.phone || '—'}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{formatDate(u.createdAt)}</TableCell>
                    <TableCell><StatusBadge active={u.isActive} /></TableCell>
                    <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                      <Switch
                        checked={Boolean(u.isActive)}
                        disabled={pending === u.id}
                        onCheckedChange={() => toggle(u)}
                        aria-label={`Toggle activation for ${u.fullName}`}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <ul className="space-y-3 md:hidden">
            {visible.map((u) => (
              <li key={u.id} className="rounded-xl border bg-card p-4">
                <div className="flex items-start gap-3">
                  <button type="button" onClick={() => setSelectedId(u.id)} className="flex min-w-0 flex-1 items-start gap-3 text-left">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                      {initials(u.fullName)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{u.fullName || 'Unnamed'}</span>
                      <span className="block truncate text-xs text-muted-foreground">{u.email}</span>
                      <span className="block text-xs text-muted-foreground">{u.phone || '—'} · {formatDate(u.createdAt)}</span>
                    </span>
                  </button>
                  <Switch
                    checked={Boolean(u.isActive)}
                    disabled={pending === u.id}
                    onCheckedChange={() => toggle(u)}
                    aria-label={`Toggle activation for ${u.fullName}`}
                  />
                </div>
                <div className="mt-3"><StatusBadge active={u.isActive} /></div>
              </li>
            ))}
          </ul>

          {/* Pagination */}
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <p>
              Showing {currentPage * PAGE_SIZE + 1}–{Math.min((currentPage + 1) * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => setPage(currentPage - 1)} disabled={currentPage === 0} aria-label="Previous page">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span>{currentPage + 1} / {pageCount}</span>
              <Button variant="outline" size="icon" onClick={() => setPage(currentPage + 1)} disabled={currentPage >= pageCount - 1} aria-label="Next page">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </>
      )}

      <UserDetailsSheet user={selected} onOpenChange={(open) => !open && setSelectedId(null)} />
    </div>
  );
}
