import { UserPlus, Wallet, BookOpenCheck } from "lucide-react";

const steps = [
  {
    icon: UserPlus,
    title: "Create your free account",
    text: "Register with your name and email in less than a minute.",
  },
  {
    icon: Wallet,
    title: "Activate with Mobile Money",
    text: "Pay 500 XAF once on Fapshi's secure page with MTN MoMo or Orange Money. Activation is automatic.",
  },
  {
    icon: BookOpenCheck,
    title: "Practise and pass",
    text: "Open past questions by exam, subject and year, and ask the AI Tutor when you get stuck.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-20 bg-secondary/50 py-20 sm:py-24" aria-labelledby="how-heading">
      <div className="container">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">How it works</p>
          <h2 id="how-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Start practising in three simple steps
          </h2>
        </div>
        <ol className="relative grid gap-10 md:grid-cols-3">
          <div className="absolute left-0 right-0 top-8 hidden h-0.5 bg-gradient-to-r from-transparent via-primary/30 to-transparent md:block" aria-hidden="true" />
          {steps.map((step, i) => (
            <li key={step.title} className="relative text-center">
              <div className="relative mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
                <step.icon className="h-7 w-7" aria-hidden="true" />
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-accent text-sm font-bold text-accent-foreground">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-muted-foreground">{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
