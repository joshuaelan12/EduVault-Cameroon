import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EXAMS } from "@/lib/exams";
import ExamCard from "@/components/exams/ExamCard";
import { Button } from "@/components/ui/button";

const FEATURED = ["gce-o-level", "gce-a-level", "baccalaureat", "university-of-buea", "university-of-bamenda", "concours"];

export default function ExamCategories() {
  const featured = FEATURED.map((slug) => EXAMS.find((e) => e.slug === slug)!).filter(Boolean);

  return (
    <section id="exams" className="scroll-mt-20 py-20 sm:py-24" aria-labelledby="exams-heading">
      <div className="container">
        <div className="mb-12 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Exam guides</p>
            <h2 id="exams-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
              Know your exam before you write it
            </h2>
            <p className="mt-3 max-w-2xl text-lg text-muted-foreground">
              Free, detailed guides on the history, structure, grading and calendar of Cameroon&apos;s major exams – plus
              the past questions to practise with.
            </p>
          </div>
          <Button variant="outline" asChild>
            <Link href="/exams">
              All {EXAMS.length} exam guides <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((exam) => (
            <ExamCard key={exam.slug} exam={exam} />
          ))}
        </div>
      </div>
    </section>
  );
}
