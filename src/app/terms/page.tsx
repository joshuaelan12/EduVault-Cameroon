import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { type LegalSection } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'The terms that apply when you use Cameroon Past Questions.',
  alternates: { canonical: 'https://cameroonpastquestions.com/terms' },
};

const EMAIL = 'techknow237@gmail.com';

const sections: LegalSection[] = [
  {
    id: 'about',
    title: 'Who we are',
    body: (
      <>
        <p>
          Cameroon Past Questions (“we”, “us”, “our”) is an online study platform available at cameroonpastquestions.com. It is
          developed and operated by Techknow. You can contact us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or on WhatsApp at{' '}
          <a href="https://wa.me/237680312275">+237 680 312 275</a>.
        </p>
        <p>
          We are an independent service. We are <strong>not</strong> affiliated with, endorsed by or acting for the Cameroon GCE
          Board, the Office du Baccalauréat du Cameroun, any ministry, any university or any other examination body.
        </p>
      </>
    ),
  },
  {
    id: 'acceptance',
    title: 'Accepting these terms',
    body: (
      <>
        <p>
          By creating an account or using the website, you agree to these Terms of Service and to our{' '}
          <Link href="/privacy">Privacy Policy</Link>. If you do not agree, please do not use the service.
        </p>
        <p>
          If you are under 18, you may only use the service with the permission of a parent or guardian, who should read these
          terms with you. A parent or guardian who pays for an account accepts these terms on the student’s behalf.
        </p>
      </>
    ),
  },
  {
    id: 'service',
    title: 'The service',
    body: (
      <>
        <p>Cameroon Past Questions provides:</p>
        <ul>
          <li>free exam guides and study tips that anyone can read;</li>
          <li>
            a library of past examination questions (for example GCE, BEPC, Probatoire, Baccalauréat, university and concours
            papers) that activated accounts can read on the website;
          </li>
          <li>paid downloads of papers, and free downloads of GCE results booklets;</li>
          <li>an AI Tutor that answers study questions for activated accounts;</li>
          <li>announcements posted on your dashboard.</li>
        </ul>
        <p>
          We work to keep the library complete and up to date, but we do not promise that every paper, subject or year will be
          available. We may add, change or remove content and features over time.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Your account',
    body: (
      <>
        <ul>
          <li>Give accurate information when you register, and keep your details up to date.</li>
          <li>Keep your password secret. You are responsible for everything done with your account.</li>
          <li>
            Your account is personal. Do not share it, sell it, or let other people use it. One activation covers one person.
          </li>
          <li>Tell us straight away if you think someone else has used your account.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'payment',
    title: 'Payment and activation',
    body: (
      <>
        <p>
          Reading the exam guides is free. Reading the past questions library on the website and using the AI Tutor requires a{' '}
          <strong>one-time activation fee of 500 XAF</strong>. There is no subscription and no recurring charge.
        </p>
        <p>Downloading papers to keep on your device is paid separately:</p>
        <ul>
          <li>
            <strong>Single paper – 100 XAF:</strong> lets you download that one paper, as often as you like, for as long as you
            keep your account.
          </li>
          <li>
            <strong>Download pass – 5,000 XAF, paid once:</strong> lets you download any paper in the library, including papers
            added later, for as long as you keep your account. To prevent abuse, each account can make up to 30 paid downloads per
            day (counted from midnight, Cameroon time).
          </li>
          <li>GCE results booklets are free to download for activated accounts.</li>
        </ul>
        <p>Downloads are for your personal study only. Sharing or reselling downloaded papers is not allowed.</p>
        <p>
          Payments are processed by our payment provider, Fapshi, using MTN Mobile Money or Orange Money. You pay on Fapshi’s
          secure page, and Fapshi’s own terms also apply to the payment. We never see or store your Mobile Money PIN.
        </p>
        <p>
          Your account is activated, or your download unlocked, automatically once Fapshi confirms the payment. If you paid but
          did not get what you paid for, contact us with your registered email and the payment details, and we will fix it.
        </p>
        <p>
          “Lifetime” and “for life” mean for as long as you keep your account and we operate the service. We may change our
          prices in the future; this will not affect activations, papers or passes you have already paid for.
        </p>
      </>
    ),
  },
  {
    id: 'refunds',
    title: 'Refunds',
    body: (
      <>
        <p>
          Because activations, paper downloads and download passes give immediate access to digital content, they are generally
          not refundable once they have been unlocked.
        </p>
        <p>We will refund or correct a payment if:</p>
        <ul>
          <li>you were charged more than once for the same account;</li>
          <li>you were charged but we could not activate your account or unlock what you paid for;</li>
          <li>you were charged for a paper you had already bought, or after you already had the download pass.</li>
        </ul>
        <p>
          To ask for a refund, contact us within 14 days of the payment at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with your
          registered email and the payment details.
        </p>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>You agree not to:</p>
        <ul>
          <li>copy, share, upload, sell or republish the past questions or other library content outside the service;</li>
          <li>download content in bulk with scripts, bots or scraping tools;</li>
          <li>try to get around the payment, break into other accounts, or disrupt the website;</li>
          <li>use the service, including the AI Tutor, to cheat in an examination or to share leaked examination papers;</li>
          <li>post or send anything unlawful, abusive or harmful through the service.</li>
        </ul>
        <p>
          Examination fraud is a serious offence in Cameroon. We do not sell or distribute leaked papers, and we will report
          fraud attempts where appropriate.
        </p>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Content and copyright',
    body: (
      <>
        <p>
          The design of the website, the exam guides, study tips and other content we create belong to us. You may read them and
          share links to them.
        </p>
        <p>
          Past examination papers remain the property of the examination bodies and institutions that set them. We make them
          available for <strong>personal, non-commercial study</strong> only. Some photos on the website come from Wikimedia
          Commons under the licences shown next to them, and some videos are embedded from YouTube and belong to their creators.
        </p>
        <p>
          If you own the rights to any material on the website and want it removed or credited differently, write to{' '}
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>. We will review your request promptly.
        </p>
      </>
    ),
  },
  {
    id: 'ai-tutor',
    title: 'The AI Tutor',
    body: (
      <>
        <p>
          The AI Tutor uses an artificial intelligence model to answer questions. Its answers can be incomplete or wrong. Use
          them to help you learn, and check important points with your textbooks, teachers and the official syllabus.
        </p>
        <p>Do not enter personal or sensitive information (such as passwords or ID numbers) into the AI Tutor.</p>
      </>
    ),
  },
  {
    id: 'information',
    title: 'Exam information',
    body: (
      <p>
        Our exam guides are written in good faith to help students, but examination dates, fees, rules and admission requirements
        are set by the official bodies and change from year to year. Always confirm important information with the official
        examination body, ministry or institution before you act on it. We are not responsible for decisions made only on the
        basis of our guides.
      </p>
    ),
  },
  {
    id: 'third-parties',
    title: 'Third-party services and links',
    body: (
      <p>
        The service relies on third-party providers (such as Google Firebase, Fapshi and Google’s AI services) and links to
        other websites, including official exam bodies, universities and YouTube. We are not responsible for the content or
        practices of those websites and services.
      </p>
    ),
  },
  {
    id: 'availability',
    title: 'Availability and changes to the service',
    body: (
      <p>
        We aim to keep the service available at all times, but we cannot guarantee that it will always be available, fast or free
        of errors. We may need to pause it for maintenance or for reasons outside our control, such as network or provider
        outages.
      </p>
    ),
  },
  {
    id: 'termination',
    title: 'Suspending or closing accounts',
    body: (
      <>
        <p>
          We may suspend or close an account that breaks these terms, for example by sharing the account or redistributing
          content. Where reasonable, we will contact you first. Fees are not refunded for accounts closed because the terms were
          broken.
        </p>
        <p>You can ask us to close your account at any time by contacting us.</p>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <p>
          The service is a study aid. Your examination results depend on many things, and we do not guarantee any result,
          admission or grade.
        </p>
        <p>
          As far as the law allows, we are not liable for indirect losses arising from your use of the service, and our total
          liability to you is limited to the amount you paid us. Nothing in these terms removes rights you have under Cameroonian
          consumer law that cannot be excluded.
        </p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: (
      <p>
        We may update these terms from time to time. We will change the “Last updated” date above and, for important changes,
        tell users on the website or dashboard. If you keep using the service after a change, you accept the updated terms.
      </p>
    ),
  },
  {
    id: 'law',
    title: 'Governing law',
    body: (
      <p>
        These terms are governed by the laws of the Republic of Cameroon. We will always try to resolve problems with you
        directly first. If that is not possible, disputes will be handled by the competent courts of Cameroon.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        Questions about these terms? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or message us on WhatsApp at{' '}
        <a href="https://wa.me/237680312275">+237 680 312 275</a>.
      </p>
    ),
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="5 December 2026"
      intro={
        <p>
          These terms explain the rules for using Cameroon Past Questions: what you get, what you pay, and what we expect from
          you. We have tried to write them in plain language. Please read them before creating an account.
        </p>
      }
      sections={sections}
    />
  );
}
