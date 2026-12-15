import { Button } from "@/components/ui/button";
import { Check, ShieldCheck } from "lucide-react";
import Link from "next/link";

const features = [
  "Read every paper online, for life",
  "Download a paper for 100 XAF, or any paper with the 5,000 XAF download pass",
  "GCE results booklets free to download",
  "GCE, BAC, BEPC, university & concours papers",
  "Regular updates with new papers",
  "AI Tutor to explain difficult questions",
  "Works on phone, tablet and computer",
];

const productSchema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Cameroon Past Questions – Lifetime Access',
  description: 'One-time activation to read GCE, BAC, University of Buea and University of Bamenda past questions online, for life.',
  brand: { '@type': 'Brand', name: 'Cameroon Past Questions' },
  offers: {
    '@type': 'Offer',
    priceCurrency: 'XAF',
    price: '500',
    priceValidUntil: '2027-12-31',
    availability: 'https://schema.org/InStock',
    url: 'https://cameroonpastquestions.com/#pricing',
  },
};

export default function Pricing() {
  return (
    <section id="pricing" className="scroll-mt-20 py-20 sm:py-24" aria-labelledby="pricing-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <div className="container">
        <div className="mb-12 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Pricing</p>
          <h2 id="pricing-heading" className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-lg text-muted-foreground">
            One payment, lifetime access. No subscriptions, no hidden costs.
          </p>
        </div>
        <div className="mx-auto grid max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border bg-card shadow-2xl md:grid-cols-5">
          <div className="relative flex flex-col justify-center overflow-hidden bg-gradient-to-br from-primary via-blue-900 to-slate-950 p-6 text-center text-white sm:p-10 md:col-span-2">
            <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/30 blur-2xl" aria-hidden="true" />
            <p className="relative text-sm font-semibold uppercase tracking-widest text-white/70">One-time activation</p>
            <div className="relative my-4" aria-label="Price: 500 XAF one-time">
              <span className="text-6xl font-extrabold sm:text-7xl">500</span>
              <span className="ml-1 text-2xl font-medium text-white/70">XAF</span>
            </div>
            <p className="relative text-white/80">Pay once. Read forever.</p>
            <p className="relative mt-6 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs text-white/70">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Secure MTN &amp; Orange MoMo via Fapshi
            </p>
          </div>
          <div className="min-w-0 p-6 sm:p-10 md:col-span-3">
            <h3 className="text-xl font-bold">Everything included</h3>
            <ul className="mt-6 space-y-3" aria-label="What's included">
              {features.map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" className="mt-8 h-12 w-full bg-accent text-base text-accent-foreground hover:bg-accent/90" asChild>
              <Link href="/register">Get lifetime access – 500 XAF</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
