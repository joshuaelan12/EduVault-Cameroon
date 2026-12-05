import type { ReactNode } from 'react';

export default function LibraryHeader({ title, description, stats }: { title: string; description: ReactNode; stats: { label: string; value: ReactNode }[] }) {
  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
        <p className="max-w-3xl text-muted-foreground">{description}</p>
      </div>
      <dl className="flex flex-wrap gap-x-8 gap-y-2">
        {stats.map((s) => (
          <div key={s.label}>
            <dt className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{s.label}</dt>
            <dd className="text-lg font-semibold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function yearRange(years: string[]) {
  const all = years.flatMap((y) => y.split('-')).sort();
  return all.length ? (all[0] === all[all.length - 1] ? all[0] : `${all[0]}–${all[all.length - 1]}`) : '—';
}
