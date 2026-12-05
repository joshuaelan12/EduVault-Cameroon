import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { CAMPUS_IMAGES } from "@/lib/exams";
import SafeImage from "@/components/exams/SafeImage";

const campuses = [
  {
    name: "University of Buea",
    place: "Molyko, Buea – South West",
    text: "Cameroon's first Anglo-Saxon university, known for health sciences, engineering and translation.",
    href: "/exams/university-of-buea",
    image: CAMPUS_IMAGES.ubEntrance,
    gradient: "from-emerald-700 to-teal-900",
  },
  {
    name: "University of Bamenda",
    place: "Bambili, Bamenda – North West",
    text: "Home of NAHPI, COLTECH and the HTTC / HTTTC teacher-training colleges.",
    href: "/exams/university-of-bamenda",
    image: CAMPUS_IMAGES.ubaBambili,
    gradient: "from-rose-700 to-orange-900",
  },
];

export default function Campuses() {
  return (
    <section className="bg-slate-950 py-20 text-white sm:py-24" aria-labelledby="campuses-heading">
      <div className="container">
        <div className="mb-12 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">University entrance</p>
          <h2 id="campuses-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Aiming for university? Start with their past entrance papers.
          </h2>
        </div>
        <div className="grid gap-8 md:grid-cols-2">
          {campuses.map((c) => (
            <Link
              key={c.name}
              href={c.href}
              className={`group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl bg-gradient-to-br ${c.gradient} p-8 shadow-2xl`}
            >
              <SafeImage src={c.image.src} alt={c.image.alt} className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent" aria-hidden="true" />
              <div className="relative">
                <p className="flex items-center gap-1 text-sm text-white/70">
                  <MapPin className="h-4 w-4" aria-hidden="true" /> {c.place}
                </p>
                <h3 className="mt-2 text-2xl font-bold">{c.name}</h3>
                <p className="mt-2 max-w-md text-white/80">{c.text}</p>
                <span className="mt-4 inline-flex items-center gap-1 font-semibold text-accent">
                  Read the guide <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </span>
              </div>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-xs text-white/50">
          Photos via Wikimedia Commons:{" "}
          {campuses.map((c, i) => (
            <span key={c.name}>
              <a href={c.image.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2 hover:text-white">
                {c.image.credit}
              </a>{" "}
              ({c.image.license}){i < campuses.length - 1 ? " · " : ""}
            </span>
          ))}
        </p>
      </div>
    </section>
  );
}
