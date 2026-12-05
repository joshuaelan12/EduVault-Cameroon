import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { CATEGORY_DESCRIPTIONS, EXAMS, EXAM_CATEGORY_ORDER } from '@/lib/exams';
import ExamCard from '@/components/exams/ExamCard';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'Cameroon Exams Guide – GCE, BAC, BEPC, Universities & Concours',
  description:
    'Everything about Cameroon’s official examinations: GCE O Level and A Level, TVEE, BEPC, Probatoire, Baccalauréat, University of Buea, University of Bamenda, concours and primary exams.',
  alternates: { canonical: 'https://cameroonpastquestions.com/exams' },
};

const pathway = [
  { stage: 'End of primary', anglo: 'FSLC + Common Entrance', franco: 'CEP + Concours d’entrée en 6e' },
  { stage: 'End of first cycle', anglo: 'GCE O Level (Form 5)', franco: 'BEPC (3e)' },
  { stage: 'Mid second cycle', anglo: '—', franco: 'Probatoire (1ère)' },
  { stage: 'End of secondary', anglo: 'GCE A Level (Upper Sixth)', franco: 'Baccalauréat (Terminale)' },
  { stage: 'Higher education', anglo: 'University admission & concours', franco: 'University admission & concours' },
];

export default function ExamsIndexPage() {
  return (
    <>
      <header className="relative overflow-hidden bg-gradient-to-br from-primary via-blue-900 to-slate-950 text-white">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-accent/30 blur-3xl" aria-hidden="true" />
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-sky-400/20 blur-3xl" aria-hidden="true" />
        <div className="container relative py-20 text-center md:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">Exam guides</p>
          <h1 className="mx-auto mt-3 max-w-4xl text-4xl font-extrabold tracking-tight md:text-6xl">
            Every major exam in Cameroon, explained
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-white/80">
            History, structure, grading, calendars and preparation tips for the GCE, the Baccalauréat, our universities and
            the concours – written for students and parents.
          </p>
        </div>
      </header>

      {/* Pathway */}
      <section aria-labelledby="pathway-heading" className="container py-16">
        <div className="mb-8 text-center">
          <h2 id="pathway-heading" className="text-3xl font-bold tracking-tight">Two sub-systems, one destination</h2>
          <p className="mx-auto mt-2 max-w-2xl text-muted-foreground">
            Cameroon runs an English-speaking and a French-speaking education sub-system side by side. Here is how their public
            exams line up.
          </p>
        </div>
        <div className="overflow-x-auto rounded-2xl border shadow-sm">
          <table className="w-full min-w-[560px] text-left">
            <thead className="bg-secondary">
              <tr>
                <th scope="col" className="px-5 py-4 text-sm font-semibold">Stage</th>
                <th scope="col" className="px-5 py-4 text-sm font-semibold text-blue-700">Anglophone sub-system</th>
                <th scope="col" className="px-5 py-4 text-sm font-semibold text-green-700">Francophone sub-system</th>
              </tr>
            </thead>
            <tbody className="divide-y bg-card">
              {pathway.map((row) => (
                <tr key={row.stage}>
                  <th scope="row" className="px-5 py-4 font-semibold">{row.stage}</th>
                  <td className="px-5 py-4 text-muted-foreground">{row.anglo}</td>
                  <td className="px-5 py-4 text-muted-foreground">{row.franco}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Categories */}
      <div className="container space-y-16 pb-20">
        {EXAM_CATEGORY_ORDER.map((category) => {
          const exams = EXAMS.filter((e) => e.category === category);
          if (!exams.length) return null;
          const id = category.toLowerCase().replace(/\s+/g, '-');
          return (
            <section key={category} aria-labelledby={id}>
              <div className="mb-6 flex flex-col gap-1 border-b pb-4 md:flex-row md:items-end md:justify-between">
                <h2 id={id} className="text-2xl font-bold tracking-tight">{category}</h2>
                <p className="text-muted-foreground">{CATEGORY_DESCRIPTIONS[category]}</p>
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {exams.map((exam) => (
                  <ExamCard key={exam.slug} exam={exam} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <section className="bg-secondary/50 py-16">
        <div className="container flex flex-col items-center gap-6 text-center">
          <h2 className="text-3xl font-bold tracking-tight">Ready to start practising?</h2>
          <p className="max-w-xl text-muted-foreground">
            Unlock past questions for all these exams with a one-time 500 XAF activation.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/register">Create my account <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/study-tips">Read study tips</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
