import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Info,
  Lightbulb,
  ListChecks,
} from 'lucide-react';
import { EXAMS, getExam } from '@/lib/exams';
import ExamIcon from '@/components/exams/ExamIcon';
import SafeImage from '@/components/exams/SafeImage';
import VideoEmbed from '@/components/exams/VideoEmbed';
import ExamCard from '@/components/exams/ExamCard';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';

const BASE_URL = 'https://cameroonpastquestions.com';

export function generateStaticParams() {
  return EXAMS.map((exam) => ({ slug: exam.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) return {};
  const title = `${exam.shortName}: History, Structure, Grading & Past Questions`;
  return {
    title,
    description: exam.summary,
    alternates: { canonical: `${BASE_URL}/exams/${exam.slug}` },
    openGraph: { title, description: exam.summary, url: `${BASE_URL}/exams/${exam.slug}` },
  };
}

function SectionHeading({ id, eyebrow, title }: { id: string; eyebrow: string; title: string }) {
  return (
    <div className="mb-6">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 id={id} className="mt-1 scroll-mt-24 text-2xl font-bold tracking-tight md:text-3xl">
        {title}
      </h2>
    </div>
  );
}

export default async function ExamPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exam = getExam(slug);
  if (!exam) notFound();

  const related = exam.relatedSlugs.map(getExam).filter((e): e is NonNullable<typeof e> => Boolean(e));

  const toc = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: 'History' },
    { id: 'structure', label: 'Exam structure' },
    ...(exam.grading ? [{ id: 'grading', label: 'Grading' }] : []),
    { id: 'requirements', label: 'Requirements & steps' },
    { id: 'calendar', label: 'Calendar' },
    { id: 'tips', label: 'Preparation tips' },
    ...(exam.videos.length ? [{ id: 'videos', label: 'Videos' }] : []),
    { id: 'faq', label: 'FAQ' },
    { id: 'official', label: 'Official sources' },
  ];

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: exam.faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: BASE_URL },
      { '@type': 'ListItem', position: 2, name: 'Exams', item: `${BASE_URL}/exams` },
      { '@type': 'ListItem', position: 3, name: exam.shortName, item: `${BASE_URL}/exams/${exam.slug}` },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      {/* ── Hero ── */}
      <header className={`relative overflow-hidden bg-gradient-to-br ${exam.gradient} text-white`}>
        {exam.image && (
          <SafeImage
            src={exam.image.src}
            alt={exam.image.alt}
            eager
            className="absolute inset-0 h-full w-full object-cover mix-blend-overlay"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent" aria-hidden="true" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="container relative py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-white/70">
            <Link href="/" className="hover:text-white">Home</Link>
            <ChevronRight className="h-4 w-4" />
            <Link href="/exams" className="hover:text-white">Exams</Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-white">{exam.shortName}</span>
          </nav>
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
              <ExamIcon name={exam.icon} className="h-6 w-6" />
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
              {exam.category}
            </span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider backdrop-blur">
              {exam.language}
            </span>
          </div>
          <h1 className="mt-5 max-w-4xl text-4xl font-extrabold tracking-tight md:text-6xl">{exam.name}</h1>
          <p className="mt-4 max-w-2xl text-lg text-white/85 md:text-xl">{exam.tagline}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/register">Get {exam.shortName} past questions</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white" asChild>
              <a href="#overview">Read the guide</a>
            </Button>
          </div>
        </div>
        {exam.image && (
          <p className="container relative pb-3 text-right text-[11px] text-white/60">
            Photo:{' '}
            <a href={exam.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
              {exam.image.credit}
            </a>{' '}
            · {exam.image.license} · Wikimedia Commons
          </p>
        )}
      </header>

      {/* ── Quick facts ── */}
      <section aria-label="Quick facts" className="container relative z-10 -mt-8">
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border shadow-lg md:grid-cols-4">
          {exam.quickFacts.map((fact) => (
            <div key={fact.label} className="bg-card p-5">
              <dt className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{fact.label}</dt>
              <dd className="mt-1 font-semibold leading-snug">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="container grid gap-12 py-14 lg:grid-cols-[220px_minmax(0,1fr)]">
        {/* ── Table of contents ── */}
        <aside className="hidden lg:block">
          <nav aria-label="On this page" className="sticky top-24 space-y-1 border-l pl-4 text-sm">
            <p className="mb-3 font-semibold">On this page</p>
            {toc.map((item) => (
              <a key={item.id} href={`#${item.id}`} className="block py-1 text-muted-foreground transition-colors hover:text-primary">
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <div className="min-w-0 space-y-20">
          {/* Overview */}
          <section aria-labelledby="overview">
            <SectionHeading id="overview" eyebrow="Introduction" title={`What is the ${exam.shortName}?`} />
            <div className="space-y-4 text-lg leading-relaxed text-foreground/85">
              {exam.overview.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </section>

          {/* History */}
          <section aria-labelledby="history">
            <SectionHeading id="history" eyebrow="Background" title="History" />
            <ol className="relative space-y-8 border-l-2 border-dashed border-primary/30 pl-8">
              {exam.history.map((h) => (
                <li key={h.year + h.title} className="relative">
                  <span className={`absolute -left-[42px] top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br ${exam.gradient} ring-4 ring-background`} aria-hidden="true" />
                  <p className={`text-sm font-bold uppercase tracking-wider ${exam.accent}`}>{h.year}</p>
                  <h3 className="mt-1 text-lg font-semibold">{h.title}</h3>
                  <p className="mt-1 text-muted-foreground">{h.text}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* Structure */}
          <section aria-labelledby="structure">
            <SectionHeading id="structure" eyebrow="The exam" title="How the exam is structured" />
            <div className="space-y-6">
              {exam.structure.map((block) => (
                <div key={block.title} className="rounded-2xl border bg-card p-6 shadow-sm">
                  <h3 className="text-lg font-semibold">{block.title}</h3>
                  {block.text && <p className="mt-2 text-muted-foreground">{block.text}</p>}
                  {block.items && (
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {block.items.map((item) => (
                        <li key={item} className="rounded-full border bg-secondary px-3 py-1.5 text-sm">
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Grading */}
          {exam.grading && (
            <section aria-labelledby="grading">
              <SectionHeading id="grading" eyebrow="Results" title="Grading" />
              <div className="overflow-hidden rounded-2xl border shadow-sm">
                <table className="w-full text-left">
                  <caption className="sr-only">{exam.grading.caption}</caption>
                  <thead className={`bg-gradient-to-r ${exam.gradient} text-white`}>
                    <tr>
                      {exam.grading.headers.map((h) => (
                        <th key={h} scope="col" className="px-5 py-3 text-sm font-semibold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y bg-card">
                    {exam.grading.rows.map((row) => (
                      <tr key={row.join()} className="even:bg-secondary/50">
                        {row.map((cell, i) => (
                          <td key={i} className={`px-5 py-3 ${i === 0 ? 'font-bold' : 'text-muted-foreground'}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {exam.grading.note && (
                <p className="mt-4 flex gap-2 text-sm text-muted-foreground">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  {exam.grading.note}
                </p>
              )}
            </section>
          )}

          {/* Requirements & steps */}
          <section aria-labelledby="requirements">
            <SectionHeading id="requirements" eyebrow="Getting ready" title="Requirements & step-by-step" />
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-2xl border bg-card p-6 shadow-sm">
                <h3 className="flex items-center gap-2 text-lg font-semibold">
                  <ListChecks className="h-5 w-5 text-primary" aria-hidden="true" />
                  Who can sit / what you need
                </h3>
                <ul className="mt-4 space-y-3">
                  {exam.requirements.map((r) => (
                    <li key={r} className="flex gap-3 text-muted-foreground">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" aria-hidden="true" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <ol className="space-y-4">
                {exam.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${exam.gradient} text-sm font-bold text-white`}>
                      {i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold">{step.title}</h3>
                      <p className="text-sm text-muted-foreground">{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* Calendar */}
          <section aria-labelledby="calendar">
            <SectionHeading id="calendar" eyebrow="Plan ahead" title="Typical yearly calendar" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {exam.calendar.map((c) => (
                <div key={c.period} className="rounded-2xl border bg-card p-5 shadow-sm">
                  <CalendarDays className={`h-6 w-6 ${exam.accent}`} aria-hidden="true" />
                  <p className="mt-3 text-sm font-bold uppercase tracking-wider">{c.period}</p>
                  <p className="mt-1 text-muted-foreground">{c.event}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 flex gap-2 text-sm text-muted-foreground">
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              These are typical periods. Exact dates change every year, so always confirm with the official sources below.
            </p>
          </section>

          {/* Tips */}
          <section aria-labelledby="tips">
            <SectionHeading id="tips" eyebrow="Succeed" title="Preparation tips" />
            <div className="grid gap-4 sm:grid-cols-2">
              {exam.tips.map((tip) => (
                <div key={tip.title} className="rounded-2xl border bg-gradient-to-br from-amber-50 to-orange-50 p-6 dark:from-amber-950/30 dark:to-orange-950/30">
                  <Lightbulb className="h-6 w-6 text-amber-600" aria-hidden="true" />
                  <h3 className="mt-3 font-semibold">{tip.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{tip.text}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Videos */}
          {exam.videos.length > 0 && (
            <section aria-labelledby="videos">
              <SectionHeading id="videos" eyebrow="Watch" title="Helpful videos" />
              <div className="grid gap-6 md:grid-cols-2">
                {exam.videos.map((v) => (
                  <VideoEmbed key={v.id} video={v} />
                ))}
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Videos are hosted on YouTube by their creators and are not produced by Cameroon Past Questions.
              </p>
            </section>
          )}

          {/* FAQ */}
          <section aria-labelledby="faq">
            <SectionHeading id="faq" eyebrow="Questions" title="Frequently asked questions" />
            <Accordion type="single" collapsible className="rounded-2xl border bg-card px-6 shadow-sm">
              {exam.faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`faq-${i}`} className={i === exam.faqs.length - 1 ? 'border-b-0' : ''}>
                  <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                  <AccordionContent className="text-base text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>

          {/* Official sources */}
          <section aria-labelledby="official">
            <SectionHeading id="official" eyebrow="Stay informed" title="Official sources" />
            <ul className="grid gap-3 sm:grid-cols-2">
              {exam.officialLinks.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-xl border bg-card p-4 font-medium shadow-sm transition hover:border-primary hover:text-primary"
                  >
                    {l.label}
                    <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Cameroon Past Questions is an independent study platform and is not affiliated with any examination body or university.
              Dates, fees and rules are set by the official bodies and can change each year.
            </p>
          </section>

          {/* CTA */}
          <section className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${exam.gradient} p-8 text-white shadow-xl md:p-12`}>
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10" aria-hidden="true" />
            <h2 className="relative text-2xl font-bold md:text-3xl">Practise with real {exam.shortName} past questions</h2>
            <p className="relative mt-2 max-w-xl text-white/85">
              One-time activation of 500 XAF gives you access to all our past papers on any device.
            </p>
            <Button size="lg" className="relative mt-6 bg-white text-slate-900 hover:bg-white/90" asChild>
              <Link href="/register">
                Get instant access <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </section>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section aria-labelledby="related" className="border-t bg-secondary/40 py-16">
          <div className="container">
            <h2 id="related" className="mb-8 text-2xl font-bold tracking-tight">Related exams</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((r) => (
                <ExamCard key={r.slug} exam={r} />
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  );
}
