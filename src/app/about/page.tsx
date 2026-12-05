import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, BookOpen, HeartHandshake, Lightbulb, ShieldCheck, Target, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CAMPUS_IMAGES } from '@/lib/exams';
import SafeImage from '@/components/exams/SafeImage';

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Cameroon Past Questions helps students across Cameroon prepare for the GCE, Baccalauréat, BEPC, university entrance and concours with real past questions and clear exam guides.',
  alternates: { canonical: 'https://cameroonpastquestions.com/about' },
};

const values = [
  { icon: Target, title: 'Built for results', text: 'Everything we add has one goal: helping you write your exam with confidence.' },
  { icon: HeartHandshake, title: 'Affordable for everyone', text: 'A one-time 500 XAF fee, so no student is left behind because of cost.' },
  { icon: ShieldCheck, title: 'Honest and reliable', text: 'We point you to official sources for dates and rules, and never sell “leaked” papers.' },
  { icon: Users, title: 'For both sub-systems', text: 'Anglophone and Francophone students, from primary school to university entrance.' },
];

const offers = [
  { icon: BookOpen, title: 'A library of past questions', text: 'GCE O and A Level, BEPC, Probatoire, Baccalauréat, University of Buea, University of Bamenda and concours papers, organised by exam, subject and year.' },
  { icon: Lightbulb, title: 'Free exam guides', text: 'Clear explanations of how each exam works: its history, structure, grading and yearly calendar.' },
  { icon: Users, title: 'An AI Tutor', text: 'Activated students can ask our AI Tutor to explain a question or a method step by step.' },
];

export default function AboutPage() {
  return (
    <>
      <header className="relative overflow-hidden bg-gradient-to-br from-primary via-blue-950 to-slate-950 text-white">
        <SafeImage
          src={CAMPUS_IMAGES.ubCampusB.src}
          alt={CAMPUS_IMAGES.ubCampusB.alt}
          eager
          className="absolute inset-0 h-full w-full object-cover mix-blend-overlay"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 to-transparent" aria-hidden="true" />
        <div className="container relative py-20 md:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-accent">About us</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
            Helping every Cameroonian student walk into the exam hall prepared
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-white/80">
            Cameroon Past Questions is an online study platform built by Techknow to make quality exam preparation simple,
            affordable and available on any phone.
          </p>
        </div>
        <p className="container relative pb-3 text-right text-[11px] text-white/60">
          Photo:{' '}
          <a href={CAMPUS_IMAGES.ubCampusB.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
            {CAMPUS_IMAGES.ubCampusB.credit}
          </a>{' '}
          · {CAMPUS_IMAGES.ubCampusB.license} · Wikimedia Commons
        </p>
      </header>

      <section className="container grid gap-12 py-20 lg:grid-cols-2" aria-labelledby="story-heading">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Our story</p>
          <h2 id="story-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Why we built this</h2>
        </div>
        <div className="space-y-4 text-lg leading-relaxed text-foreground/85">
          <p>
            Every year, hundreds of thousands of students in Cameroon write the GCE, the BEPC, the Probatoire, the
            Baccalauréat and the competitive entrance examinations. Teachers and successful students all give the same advice:
            practise with past questions.
          </p>
          <p>
            Yet finding those papers is hard. They are scattered across photocopies, WhatsApp groups and expensive booklets,
            often incomplete or hard to read. We built Cameroon Past Questions to put them in one organised place that any
            student can reach from a phone, for less than the price of a single photocopied booklet.
          </p>
          <p>
            Alongside the papers, we write free guides that explain how each exam works, so students and parents can plan
            ahead with confidence.
          </p>
        </div>
      </section>

      <section className="bg-secondary/50 py-20" aria-labelledby="offer-heading">
        <div className="container">
          <h2 id="offer-heading" className="mb-12 text-center text-3xl font-bold tracking-tight md:text-4xl">What we offer</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {offers.map((o) => (
              <div key={o.title} className="rounded-2xl border bg-card p-8 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <o.icon className="h-6 w-6" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl font-semibold">{o.title}</h3>
                <p className="mt-2 text-muted-foreground">{o.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container py-20" aria-labelledby="values-heading">
        <h2 id="values-heading" className="mb-12 text-center text-3xl font-bold tracking-tight md:text-4xl">What we stand for</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => (
            <div key={v.title} className="rounded-2xl border bg-card p-6 text-center shadow-sm">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
                <v.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-semibold">{v.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{v.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-3xl text-center text-sm text-muted-foreground">
          Cameroon Past Questions is independent and is not affiliated with the Cameroon GCE Board, the Office du Baccalauréat
          du Cameroun, any ministry or any university.
        </p>
      </section>

      <section className="container pb-20">
        <div className="flex flex-col items-center gap-6 rounded-3xl bg-gradient-to-br from-primary to-slate-950 p-10 text-center text-white md:p-16">
          <h2 className="text-3xl font-bold tracking-tight">Have a question or a suggestion?</h2>
          <p className="max-w-xl text-white/80">We would love to hear from students, parents and teachers.</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button size="lg" className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/#contact">Contact us <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white" asChild>
              <Link href="/register">Create an account</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
