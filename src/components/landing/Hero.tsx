import { Button } from "@/components/ui/button";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpenCheck, CheckCircle2, Smartphone, Sparkles } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { EXAMS } from "@/lib/exams";

const highlights = [
  "GCE, BAC, BEPC & university papers",
  "Pay once with MTN or Orange MoMo",
  "Study on your phone, tablet or PC",
];

export default function Hero() {
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-students-studying");

  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-primary via-blue-950 to-slate-950 text-white"
      aria-labelledby="hero-heading"
    >
      {/* decorative blobs */}
      <div className="absolute -left-32 top-0 h-96 w-96 rounded-full bg-accent/25 blur-3xl" aria-hidden="true" />
      <div className="absolute -right-20 bottom-0 h-[28rem] w-[28rem] rounded-full bg-sky-500/20 blur-3xl" aria-hidden="true" />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)", backgroundSize: "28px 28px" }}
        aria-hidden="true"
      />

      <div className="container relative grid items-center gap-12 py-16 md:py-24 lg:grid-cols-2">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm backdrop-blur">
            <Sparkles className="h-4 w-4 text-accent" aria-hidden="true" />
            Made for Cameroonian students
          </span>
          <h1 id="hero-heading" className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight md:text-6xl">
            Pass your exams with{" "}
            <span className="bg-gradient-to-r from-accent to-amber-300 bg-clip-text text-transparent">
              real past questions
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/80 md:text-xl">
            GCE O &amp; A Level, Baccalauréat, BEPC, University of Buea, University of Bamenda and concours past papers –
            all in one place, for a one-time 500 XAF.
          </p>
          <ul className="mt-6 space-y-2">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 text-white/90">
                <CheckCircle2 className="h-5 w-5 text-green-400" aria-hidden="true" />
                {h}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button size="lg" className="h-12 bg-accent px-6 text-base text-accent-foreground shadow-lg shadow-accent/30 hover:bg-accent/90" asChild>
              <Link href="/register">
                Get instant access – 500 XAF <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button size="lg" variant="outline" className="h-12 border-white/30 bg-white/5 px-6 text-base text-white hover:bg-white/15 hover:text-white" asChild>
              <Link href="/exams">Explore exam guides</Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt="Students studying together in a library"
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
                priority
                data-ai-hint={heroImage.imageHint}
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" aria-hidden="true" />
          </div>
          {/* floating cards */}
          <div className="absolute -bottom-6 -left-4 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-xl md:-left-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-100 text-green-700">
              <BookOpenCheck className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">{EXAMS.length} exam guides</p>
              <p className="text-xs text-slate-500">From FSLC to university</p>
            </div>
          </div>
          <div className="absolute -right-3 -top-5 flex items-center gap-3 rounded-2xl bg-white p-4 text-slate-900 shadow-xl md:-right-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
              <Smartphone className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">500 XAF once</p>
              <p className="text-xs text-slate-500">Lifetime access</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
