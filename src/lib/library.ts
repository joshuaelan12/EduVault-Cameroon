import { allDocumentUrls, catalog } from '@/lib/catalog';

// Builds a report of the past-question library at build time from the same catalogue
// the student dashboard uses, so the report always matches what students see.

export type CollectionReport = {
  key: string;
  label: string;
  href: string;
  files: number;
  size: number;
  subjects: { name: string; files: number; years: string[] }[];
  minYear: string | null;
  maxYear: string | null;
};

export type LibraryReport = {
  totalFiles: number;
  totalSize: number;
  collections: CollectionReport[];
  listedOnDashboard: number;
  /** PDFs whose folder or file name does not follow the convention, so no page shows them. */
  unlisted: string[];
  generatedAt: string;
};

export function buildLibraryReport(): LibraryReport {
  const collections = catalog();
  const shown = new Set(collections.flatMap((c) => c.papers.map((p) => p.url)));
  const files = allDocumentUrls();

  const report: CollectionReport[] = collections.map((c) => {
    const subjects = new Map<string, { files: number; years: Set<string> }>();
    for (const p of c.papers) {
      const key = c.key === 'gce' ? `${p.subject} (${p.group})` : c.key === 'francophone' ? `${p.subject.replace(/ \(.*\)$/, '')} – ${p.group}` : p.subject;
      const s = subjects.get(key) ?? { files: 0, years: new Set<string>() };
      s.files += 1;
      p.year.split('-').forEach((y) => s.years.add(y));
      subjects.set(key, s);
    }
    const years = c.papers.flatMap((p) => p.year.split('-')).sort();
    return {
      key: c.key,
      label: c.label,
      href: c.href,
      files: c.papers.length,
      size: c.papers.reduce((sum, p) => sum + p.size, 0),
      subjects: [...subjects.entries()]
        .map(([name, s]) => ({ name, files: s.files, years: [...s.years].sort() }))
        .sort((a, b) => b.files - a.files || a.name.localeCompare(b.name)),
      minYear: years[0] ?? null,
      maxYear: years[years.length - 1] ?? null,
    };
  });

  // A shared file (e.g. health sciences practice questions) is counted once in the totals.
  const sizes = new Map(collections.flatMap((c) => c.papers.map((p) => [p.url, p.size] as const)));
  return {
    totalFiles: files.length,
    totalSize: [...sizes.values()].reduce((a, b) => a + b, 0),
    collections: report,
    listedOnDashboard: shown.size,
    unlisted: files.filter((f) => !shown.has(f)).sort(),
    generatedAt: new Date().toISOString(),
  };
}
