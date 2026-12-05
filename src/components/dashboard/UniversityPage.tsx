import { Building2, Info } from 'lucide-react';
import type { UniversitySection } from '@/lib/catalog';
import LibraryHeader, { yearRange } from './LibraryHeader';
import { SubjectPapers, groupBySubject } from './PaperList';

export default function UniversityPage({ name, description, sections }: { name: string; description: string; sections: UniversitySection[] }) {
  const papers = sections.flatMap((s) => s.papers);
  return (
    <div className="space-y-6">
      <LibraryHeader
        title={name}
        description={description}
        stats={[
          { label: 'Papers', value: papers.length },
          { label: 'Sections', value: sections.length },
          { label: 'Years', value: yearRange(papers.map((p) => p.year)) },
        ]}
      />

      {sections.length > 1 && (
        <nav aria-label="Sections" className="flex flex-wrap gap-2">
          {sections.map((s) => (
            <a key={s.slug} href={`#${s.slug}`} className="rounded-full border bg-card px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary">
              {s.title.split(' – ')[0]}
            </a>
          ))}
        </nav>
      )}

      {sections.map((s) => (
        <section key={s.slug} id={s.slug} className="scroll-mt-20 space-y-3">
          <div className="flex gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-semibold leading-snug">{s.title}</h2>
              <p className="text-sm text-muted-foreground">{s.description}</p>
            </div>
          </div>
          <div className="grid gap-4 xl:grid-cols-2">
            {groupBySubject(s.papers).map(([subject, list]) => (
              <SubjectPapers key={subject} subject={subject} papers={list} />
            ))}
          </div>
        </section>
      ))}

      <p className="flex gap-2 rounded-xl border bg-muted/40 p-4 text-sm text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        Only faculties with papers in the library are shown. We add new entrance papers as soon as we receive them.
      </p>
    </div>
  );
}
