import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, Phone } from "lucide-react";
import ContactForm from "./ContactForm";

export default function Contact() {
  return (
    <section id="contact" className="scroll-mt-20 py-20 sm:py-24" aria-labelledby="contact-heading">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-accent">Contact</p>
          <h2 id="contact-heading" className="mt-2 text-3xl md:text-4xl font-bold tracking-tight">
            Get In Touch
          </h2>
          <p className="text-lg text-muted-foreground mt-2 max-w-2xl mx-auto">
            We&apos;re here to help with any questions you may have about our services.
          </p>
        </div>
        <div className="max-w-5xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.4fr] gap-8 items-start">
          <div className="grid gap-6">
          <Card className="rounded-2xl shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <Mail className="w-6 h-6 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl">Email Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">For any support or inquiries.</p>
              <a href="mailto:techknow237@gmail.com" className="text-primary font-medium hover:underline">
                techknow237@gmail.com
              </a>
            </CardContent>
          </Card>
          <Card className="rounded-2xl shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
            <CardHeader className="flex flex-row items-center gap-4 pb-2">
              <Phone className="w-6 h-6 text-primary" aria-hidden="true" />
              <CardTitle className="text-xl">WhatsApp Us</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">For quick inquiries &amp; support.</p>
              <a href="https://wa.me/237680312275" target="_blank" rel="noopener noreferrer" className="text-primary font-medium hover:underline">
                +237 680 312 275
              </a>
            </CardContent>
          </Card>
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
