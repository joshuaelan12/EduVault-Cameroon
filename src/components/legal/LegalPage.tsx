import type { ReactNode } from 'react';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

export type LegalSection = { id: string; title: string; body: ReactNode };

export default function LegalPage({
  title,
  intro,
  updated,
  sections,
}: {
  title: string;
  intro: ReactNode;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <>
      <header className="bg-gradient-to-br from-primary via-blue-950 to-slate-950 text-white">
        <div className="container py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1 text-sm text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="text-white">{title}</span>
          </nav>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">{title}</h1>
          <p className="mt-3 text-white/70">Last updated: {updated}</p>
        </div>
      </header>

      <div className="container grid gap-12 py-14 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="hidden lg:block">
          <nav aria-label="Contents" className="sticky top-24 space-y-1 border-l pl-4 text-sm">
            <p className="mb-3 font-semibold">Contents</p>
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="block py-1 text-muted-foreground transition-colors hover:text-primary">
                {i + 1}. {s.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 max-w-3xl">
          <div className="rounded-2xl border bg-card p-6 text-lg leading-relaxed text-foreground/85 shadow-sm">{intro}</div>
          <div className="mt-10 space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} aria-labelledby={s.id}>
                <h2 id={s.id} className="scroll-mt-24 text-2xl font-bold tracking-tight">
                  {i + 1}. {s.title}
                </h2>
                <div className="mt-3 space-y-3 leading-relaxed text-foreground/80 [&_a]:font-medium [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1 [&_strong]:text-foreground [&_ul]:space-y-2">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
