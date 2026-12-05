import { Bot, FolderSearch, Languages, Megaphone, ShieldCheck, Smartphone } from "lucide-react";

const features = [
  { icon: FolderSearch, title: "Organised by exam & year", text: "Find the exact paper you need in seconds, sorted by exam body, subject and year." },
  { icon: Bot, title: "AI Tutor", text: "Stuck on a question? Ask the built-in AI Tutor to explain the method step by step." },
  { icon: Languages, title: "Both sub-systems", text: "Anglophone GCE and university papers, plus Francophone BEPC, Probatoire and BAC." },
  { icon: Smartphone, title: "Works on any phone", text: "Light and fast, designed for mobile data. Study at home, in class or on the road." },
  { icon: Megaphone, title: "Exam announcements", text: "Get important updates and new papers announced directly on your dashboard." },
  { icon: ShieldCheck, title: "Secure MoMo payment", text: "Payments are processed by Fapshi with MTN and Orange Mobile Money. No card needed." },
];

export default function Features() {
  return (
    <section className="py-20 sm:py-24" aria-labelledby="features-heading">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Why students choose us</p>
          <h2 id="features-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Everything you need to revise smarter
          </h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="group rounded-2xl border bg-card p-6 shadow-sm transition hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
