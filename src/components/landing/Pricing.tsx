import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check } from "lucide-react";
import Link from "next/link";

const features = [
  "Lifetime access to all documents",
  "Unlimited downloads",
  "All exam types and subjects",
  "Regular updates with new papers",
];

const productSchema = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'Cameroon Past Questions – Lifetime Access',
  description: 'One-time activation for unlimited lifetime access to GCE, University of Buea, and University of Bamenda past questions.',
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
    <section id="pricing" className="py-20 sm:py-24 bg-primary/5" aria-labelledby="pricing-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <h2 id="pricing-heading" className="text-3xl md:text-4xl font-bold tracking-tight">
            Simple, Transparent Pricing
          </h2>
          <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
            One payment, lifetime access. No subscriptions, no hidden costs.
          </p>
        </div>
        <div className="flex flex-col items-center">
          <Card className="w-full max-w-md shadow-xl border-primary/20">
            <CardHeader className="text-center">
              <CardTitle className="text-3xl font-bold">One-Time Activation</CardTitle>
              <CardDescription className="text-lg text-muted-foreground pt-2">
                Get unlimited access to our entire library.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center">
              <div className="my-4 text-center" aria-label="Price: 500 XAF one-time">
                <span className="text-5xl font-extrabold">500</span>
                <span className="text-xl font-medium text-muted-foreground"> XAF</span>
                <p className="text-sm text-muted-foreground mt-1">one-time payment</p>
              </div>
              <ul className="space-y-3 mt-6 w-full" aria-label="What's included">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-center">
                    <Check className="h-5 w-5 text-green-500 mr-3" aria-hidden="true" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
            <CardFooter>
              <Button size="lg" className="w-full bg-accent hover:bg-accent/90 text-accent-foreground" asChild>
                <Link href="/register">Get Lifetime Access – 500 XAF</Link>
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </section>
  );
}
