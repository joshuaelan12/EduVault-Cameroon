import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BedDouble,
  Brain,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FileText,
  Languages,
  PenLine,
  Repeat,
  Sigma,
  FlaskConical,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { STUDY_VIDEOS } from '@/lib/exams';
import VideoEmbed from '@/components/exams/VideoEmbed';

export const metadata: Metadata = {
  title: 'Study Tips: How to Prepare for GCE, BAC & Concours',
  description:
    'A practical study guide for Cameroonian students: how to plan revision, use past questions, practise under exam conditions and stay calm on exam day.',
  alternates: { canonical: 'https://cameroonpastquestions.com/study-tips' },
};

const methods = [
  {
    icon: CalendarCheck,
    title: '1. Make a realistic timetable',
    text: 'Count the weeks until your exam and share them between your subjects. Give more time to weak subjects and subjects with high coefficients. Plan short daily sessions instead of a few long ones.',
  },
  {
    icon: Brain,
    title: '2. Use active recall',
    text: 'Close your notes and try to write down or explain what you remember. Then check. Testing yourself builds memory far better than reading the same page again.',
  },
  {
    icon: Repeat,
    title: '3. Space your revision',
    text: 'Come back to each topic after one day, then after a week, then after a month. Spaced repetition moves knowledge into long-term memory.',
  },
  {
    icon: FileText,
    title: '4. Practise with past questions',
    text: 'Past papers show you the topics that come up most, the style of questions and the level expected. They are the closest thing to the real exam.',
  },
  {
    icon: Clock,
    title: '5. Train under exam conditions',
    text: 'Once a week, write a full paper in the real time allowed, without notes or your phone. Then mark it honestly.',
  },
  {
    icon: BedDouble,
    title: '6. Rest, eat and sleep well',
    text: 'Your brain stores what you learnt while you sleep. Seven to nine hours a night, water and regular meals all improve your results.',
  },
];

const pastPaperSteps = [
  'Pick one subject and collect at least five years of past papers.',
  'Read through them and list the topics that appear most often.',
  'Revise those topics first, then attempt the questions without help.',
  'Mark your answers and note every mistake in a “mistakes notebook”.',
  'Re-attempt the questions you got wrong a few days later.',
  'Finish with full timed papers in the last weeks before the exam.',
];

const subjects = [
  { icon: Sigma, title: 'Mathematics', text: 'Do some exercises every day. Show every step of your working: examiners award method marks even when the final answer is wrong.' },
  { icon: FlaskConical, title: 'Sciences', text: 'Learn definitions exactly, practise labelled diagrams and revise practical procedures – they come up in both practical and theory papers.' },
  { icon: Languages, title: 'Languages', text: 'Read a little every day, learn new vocabulary in context and practise comprehension and summary under time.' },
  { icon: PenLine, title: 'Essay subjects', text: 'History, literature, philosophy and economics reward structure. Plan each answer: introduction, clear points with examples, conclusion.' },
];

const examDay = [
  'Check your timetable and centre the day before.',
  'Prepare your ID card, convocation / candidate number, pens, pencil, ruler and calculator.',
  'Sleep early – avoid revising late into the night.',
  'Eat breakfast and arrive at least 30 minutes early.',
  'Read all the instructions and every question before you start.',
  'Share your time according to the marks for each question.',
  'Keep 5–10 minutes at the end to check your answers.',
  'Never take part in fraud or “leaked” papers – the penalties are severe.',
];

export default function StudyTipsPage() {
  return (
    <>
      <header className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-orange-600 to-red-700 text-white">
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-white/10 blur-2xl" aria-hidden="true" />
        <div className="container relative py-20 md:py-28">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-white/80">Study guide</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">How to prepare for your exams – and pass</h1>
          <p className="mt-5 max-w-2xl text-lg text-white/90">
            Proven methods for the GCE, the Baccalauréat, the BEPC and the concours. Simple habits that make a big difference.
          </p>
        </div>
      </header>

      <section className="container py-20" aria-labelledby="methods-heading">
        <h2 id="methods-heading" className="mb-12 text-3xl font-bold tracking-tight md:text-4xl">Six methods that work</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {methods.map((m) => (
            <div key={m.title} className="rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent/10 text-accent">
                <m.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{m.title}</h3>
              <p className="mt-2 text-muted-foreground">{m.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-secondary/50 py-20" aria-labelledby="pastpapers-heading">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">The past-paper method</p>
            <h2 id="pastpapers-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Turn past questions into marks</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Simply reading past papers is not enough. Follow these steps to get the most out of every paper you practise.
            </p>
            <Button className="mt-8 bg-accent text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/register">Get past questions <ArrowRight className="ml-2 h-4 w-4" /></Link>
            </Button>
          </div>
          <ol className="space-y-4">
            {pastPaperSteps.map((step, i) => (
              <li key={step} className="flex gap-4 rounded-xl border bg-card p-4 shadow-sm">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <span className="pt-1">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container py-20" aria-labelledby="subjects-heading">
        <h2 id="subjects-heading" className="mb-12 text-3xl font-bold tracking-tight md:text-4xl">Tips by subject</h2>
        <div className="grid gap-6 sm:grid-cols-2">
          {subjects.map((s) => (
            <div key={s.title} className="flex gap-5 rounded-2xl border bg-card p-6 shadow-sm">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <s.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-1 text-muted-foreground">{s.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-slate-950 py-20 text-white" aria-labelledby="examday-heading">
        <div className="container grid gap-12 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Checklist</p>
            <h2 id="examday-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">Exam-day checklist</h2>
            <p className="mt-4 text-lg text-white/70">Print it, screenshot it, or copy it into your notebook.</p>
          </div>
          <ul className="grid gap-3">
            {examDay.map((item) => (
              <li key={item} className="flex gap-3 rounded-xl border border-white/10 bg-white/5 p-4">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-400" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container py-20" aria-labelledby="videos-heading">
        <h2 id="videos-heading" className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">Watch and learn</h2>
        <p className="mb-10 text-muted-foreground">Short videos with more study techniques. Hosted on YouTube by their creators.</p>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {STUDY_VIDEOS.map((v) => (
            <VideoEmbed key={v.id} video={v} />
          ))}
        </div>
      </section>

      <section className="container pb-20">
        <div className="flex flex-col items-center gap-4 rounded-3xl border bg-secondary/50 p-10 text-center">
          <h2 className="text-2xl font-bold tracking-tight">Find out more about your exam</h2>
          <p className="max-w-xl text-muted-foreground">Read our guides on the GCE, BAC, BEPC, universities and concours.</p>
          <Button size="lg" asChild>
            <Link href="/exams">Browse exam guides <ArrowRight className="ml-2 h-4 w-4" /></Link>
          </Button>
        </div>
      </section>
    </>
  );
}
