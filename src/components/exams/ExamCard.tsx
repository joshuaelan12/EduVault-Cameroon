import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Exam } from '@/lib/exams';
import ExamIcon from './ExamIcon';

export default function ExamCard({ exam }: { exam: Exam }) {
  return (
    <Link
      href={`/exams/${exam.slug}`}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className={`relative h-28 bg-gradient-to-br ${exam.gradient} p-5 text-white`}>
        <div className="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute -bottom-10 right-10 h-24 w-24 rounded-full bg-white/5" aria-hidden="true" />
        <div className="relative flex items-start justify-between">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-white/15 backdrop-blur">
            <ExamIcon name={exam.icon} className="h-6 w-6" />
          </span>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur">{exam.language}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className={`text-xs font-semibold uppercase tracking-wider ${exam.accent}`}>{exam.category}</p>
        <h3 className="mt-1 text-lg font-bold leading-tight">{exam.shortName}</h3>
        <p className="mt-2 flex-1 text-sm text-muted-foreground">{exam.summary}</p>
        <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">
          Read the guide
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
