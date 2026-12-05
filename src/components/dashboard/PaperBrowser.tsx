'use client';

import { useMemo, useState } from 'react';
import { Search, SearchX, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';
import type { Paper } from '@/lib/catalog';
import { SubjectPapers, groupBySubject } from './PaperList';

const ALL = '__all__';

export type BrowserGroup = { value: string; label: string; hint?: string };

export default function PaperBrowser({
  papers,
  groups,
  subjectLabel = 'Subject',
  searchPlaceholder = 'Search subject, year or paper…',
  itemNoun = 'paper',
}: {
  papers: Paper[];
  /** Tabs shown above the filters (e.g. O-Level / A-Level). Omit for a single list. */
  groups?: BrowserGroup[];
  subjectLabel?: string;
  searchPlaceholder?: string;
  /** Singular word for one file, e.g. "paper" or "booklet". */
  itemNoun?: string;
}) {
  const [group, setGroup] = useState(groups?.[0]?.value ?? ALL);
  const [subject, setSubject] = useState(ALL);
  const [year, setYear] = useState(ALL);
  const [query, setQuery] = useState('');

  const inGroup = useMemo(() => (groups ? papers.filter((p) => p.group === group) : papers), [papers, groups, group]);
  const subjects = useMemo(() => [...new Set(inGroup.map((p) => p.subject))].sort((a, b) => a.localeCompare(b, 'fr')), [inGroup]);
  const years = useMemo(() => [...new Set(inGroup.map((p) => p.year))].sort((a, b) => b.localeCompare(a)), [inGroup]);

  const filtered = useMemo(() => {
    const words = query.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/).filter(Boolean);
    return inGroup.filter((p) => {
      if (subject !== ALL && p.subject !== subject) return false;
      if (year !== ALL && p.year !== year) return false;
      if (!words.length) return true;
      const hay = `${p.title} ${p.subject} ${p.year} ${p.label}`.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
      return words.every((w) => hay.includes(w));
    });
  }, [inGroup, subject, year, query]);

  const grouped = groupBySubject(filtered);
  const filtersActive = subject !== ALL || year !== ALL || query !== '';

  function changeGroup(value: string) {
    setGroup(value);
    setSubject(ALL);
    setYear(ALL);
  }

  function clear() {
    setSubject(ALL);
    setYear(ALL);
    setQuery('');
  }

  return (
    <div className="space-y-5">
      {groups && groups.length > 1 && (
        <div role="tablist" aria-label="Examination" className="flex flex-wrap gap-2">
          {groups.map((g) => {
            const count = papers.filter((p) => p.group === g.value).length;
            const active = g.value === group;
            return (
              <button
                key={g.value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => changeGroup(g.value)}
                className={cn(
                  'flex flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  active ? 'border-primary bg-primary text-primary-foreground shadow-sm' : 'bg-card hover:border-primary/60',
                )}
              >
                <span className="font-semibold">
                  {g.label} <span className={cn('font-normal', active ? 'opacity-80' : 'text-muted-foreground')}>· {count}</span>
                </span>
                {g.hint && <span className={cn('text-xs', active ? 'opacity-80' : 'text-muted-foreground')}>{g.hint}</span>}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid gap-3 rounded-2xl border bg-card p-4 shadow-sm md:grid-cols-[1fr_220px_160px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label="Search papers"
            className="pl-9"
          />
        </div>
        <Select value={subject} onValueChange={setSubject}>
          <SelectTrigger aria-label={subjectLabel}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All {subjectLabel.toLowerCase()}s</SelectItem>
            {subjects.map((s) => (
              <SelectItem key={s} value={s}>
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={year} onValueChange={setYear}>
          <SelectTrigger aria-label="Year">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>All years</SelectItem>
            {years.map((y) => (
              <SelectItem key={y} value={y}>
                {y}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button variant="ghost" onClick={clear} disabled={!filtersActive} className="justify-self-start">
          <X className="mr-1 h-4 w-4" aria-hidden="true" /> Clear
        </Button>
      </div>

      <p className="text-sm text-muted-foreground" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? itemNoun : `${itemNoun}s`} in {grouped.length}{' '}
        {grouped.length === 1 ? subjectLabel.toLowerCase() : `${subjectLabel.toLowerCase()}s`}
      </p>

      {grouped.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {grouped.map(([name, list]) => (
            <SubjectPapers key={name} subject={name} papers={list} itemNoun={itemNoun} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed py-14 text-center">
          <SearchX className="h-8 w-8 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">Nothing matches these filters</p>
          <Button variant="link" onClick={clear}>
            Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
