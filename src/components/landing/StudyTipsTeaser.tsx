import Link from "next/link";
import { ArrowRight, Brain, Clock, Repeat } from "lucide-react";
import { STUDY_VIDEOS } from "@/lib/exams";
import VideoEmbed from "@/components/exams/VideoEmbed";
import { Button } from "@/components/ui/button";

const tips = [
  { icon: Repeat, title: "Practise with past papers", text: "Questions repeat in style and topic. Five years of papers per subject is a strong start." },
  { icon: Clock, title: "Train under real time", text: "Write full papers in the time allowed so exam day feels familiar." },
  { icon: Brain, title: "Test yourself, don't just re-read", text: "Active recall builds memory far better than reading notes again." },
];

export default function StudyTipsTeaser() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="tips-heading">
      <div className="container grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Study smarter</p>
          <h2 id="tips-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Proven methods top students use
          </h2>
          <ul className="mt-8 space-y-6">
            {tips.map((t) => (
              <li key={t.title} className="flex gap-4">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent/10 text-accent">
                  <t.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="font-semibold">{t.title}</h3>
                  <p className="text-muted-foreground">{t.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <Button className="mt-8" variant="outline" asChild>
            <Link href="/study-tips">
              Read the full study guide <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
        <VideoEmbed video={STUDY_VIDEOS[0]} />
      </div>
    </section>
  );
}
