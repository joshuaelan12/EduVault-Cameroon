import { FileText } from "lucide-react";
import type { Paper } from "@/lib/catalog";

export function formatSize(bytes: number) {
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

/** Sort newest year first, then by paper/series. */
export function sortPapers(papers: Paper[]) {
  return [...papers].sort(
    (a, b) =>
      b.year.localeCompare(a.year) ||
      a.order.localeCompare(b.order, "en", { numeric: true }) ||
      a.label.localeCompare(b.label),
  );
}

export function PaperChip({ paper }: { paper: Paper }) {
  return (
    <a
      href={paper.url}
      target="_blank"
      rel="noopener"
      title={`Open ${paper.title} (PDF, ${formatSize(paper.size)})`}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border bg-background px-3 py-1.5 text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <FileText
        className="h-4 w-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <span>{paper.label}</span>
      <span className="sr-only">, {paper.title}, PDF</span>
    </a>
  );
}

/** One subject: a row per year, with a button for every paper of that year. */
export function SubjectPapers({
  subject,
  papers,
  itemNoun = "paper",
}: {
  subject: string;
  papers: Paper[];
  itemNoun?: string;
}) {
  const byYear = new Map<string, Paper[]>();
  for (const p of sortPapers(papers))
    byYear.set(p.year, [...(byYear.get(p.year) ?? []), p]);

  return (
    <section className="rounded-2xl border bg-card shadow-sm">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3 md:px-5">
        <h3 className="font-semibold">{subject}</h3>
        <span className="shrink-0 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
          {papers.length} {papers.length === 1 ? itemNoun : `${itemNoun}s`}
        </span>
      </header>
      <ul className="divide-y">
        {[...byYear.entries()].map(([year, list]) => (
          <li
            key={year}
            className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center md:px-5"
          >
            <span className="w-24 shrink-0 text-sm font-semibold tabular-nums text-muted-foreground">
              {year}
            </span>
            <div className="flex flex-wrap gap-2">
              {list.map((p) => (
                <PaperChip key={p.id} paper={p} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Group papers by subject, keeping the subjects in alphabetical order. */
export function groupBySubject(papers: Paper[]) {
  const map = new Map<string, Paper[]>();
  for (const p of papers)
    map.set(p.subject, [...(map.get(p.subject) ?? []), p]);
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, "fr"));
}
