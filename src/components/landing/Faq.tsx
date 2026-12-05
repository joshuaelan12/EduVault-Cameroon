import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "What is Cameroon Past Questions?",
    answer: "Cameroon Past Questions is an online platform that provides students with access to a vast library of past examination questions from various Cameroonian examination bodies like the GCE Board, University of Buea, and University of Bamenda.",
  },
  {
    question: "How much does it cost?",
    answer: "A one-time activation fee of 500 XAF lets you read every past question on the website, for life. To save papers on your device, you pay 100 XAF per paper, or 5,000 XAF once for the download pass (any paper, up to 30 downloads a day). GCE results booklets are free to download. There are no subscriptions.",
  },
  {
    question: "How do I make the payment?",
    answer: "After registering and logging in, click \"Pay 500 XAF\" on your dashboard. You will be taken to Fapshi's secure payment page, where you enter your MTN or Orange Mobile Money number and confirm with your PIN. You are then brought back to your dashboard — no screenshot or manual proof needed.",
  },
  {
    question: "How long does account activation take?",
    answer: "Account activation is fully automatic. As soon as your Mobile Money payment is confirmed, your account is activated, usually within a few seconds. No admin review required.",
  },
  {
    question: "Can I use it on several devices?",
    answer: "Yes. Log in on your phone, tablet or computer to read every paper. Papers you bought, or downloads with your pass, work on any device you log in from.",
  },
];

const faqSchema = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((faq) => ({
    '@type': 'Question',
    name: faq.question,
    acceptedAnswer: { '@type': 'Answer', text: faq.answer },
  })),
};

export default function Faq() {
  return (
    <section id="faq" className="scroll-mt-20 bg-secondary/50 py-20 sm:py-24" aria-labelledby="faq-heading">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">FAQ</p>
          <h2 id="faq-heading" className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Frequently Asked Questions
          </h2>
          <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
            Have questions? We have answers. If you can&apos;t find what you&apos;re looking for, feel free to contact us.
          </p>
        </div>
        <div className="max-w-3xl mx-auto">
          <Accordion type="single" collapsible className="w-full rounded-2xl border bg-card px-6 shadow-sm">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className={index === faqs.length - 1 ? "border-b-0" : ""}>
                <AccordionTrigger className="text-lg text-left">{faq.question}</AccordionTrigger>
                <AccordionContent className="text-base text-muted-foreground">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
