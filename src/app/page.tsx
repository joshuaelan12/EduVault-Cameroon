import type { Metadata } from 'next';
import Campuses from "@/components/landing/Campuses";
import Contact from "@/components/landing/Contact";
import CtaBanner from "@/components/landing/CtaBanner";
import ExamCategories from "@/components/landing/ExamCategories";
import Faq from "@/components/landing/Faq";
import Features from "@/components/landing/Features";
import Hero from "@/components/landing/Hero";
import HowItWorks from "@/components/landing/HowItWorks";
import Pricing from "@/components/landing/Pricing";
import Stats from "@/components/landing/Stats";
import StudyTipsTeaser from "@/components/landing/StudyTipsTeaser";

export const metadata: Metadata = {
  title: 'Cameroon Past Questions – GCE & University Exam Papers',
  description: 'Download thousands of GCE O Level, A Level, University of Buea, University of Bamenda, Concours, BAC, and BEPC past questions. One-time 500 XAF activation. Instant access on any device.',
  alternates: {
    canonical: 'https://cameroonpastquestions.com',
  },
};

const organizationSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Cameroon Past Questions',
  url: 'https://cameroonpastquestions.com',
  description: 'Cameroon Past Questions provides GCE, university entrance, and national exam past papers for Cameroonian students.',
  sameAs: ['https://techknow237.com'],
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: 'techknow237@gmail.com',
      availableLanguage: ['English', 'French'],
    },
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      telephone: '+237680312275',
      contactOption: 'WhatsApp',
    },
  ],
};

const websiteSchema = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Cameroon Past Questions',
  url: 'https://cameroonpastquestions.com',
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <Hero />
      <Stats />
      <ExamCategories />
      <HowItWorks />
      <Features />
      <Campuses />
      <StudyTipsTeaser />
      <Pricing />
      <Faq />
      <Contact />
      <CtaBanner />
    </>
  );
}
