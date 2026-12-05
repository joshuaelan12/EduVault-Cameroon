import type { Metadata } from 'next';
import Link from 'next/link';
import LegalPage, { type LegalSection } from '@/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Cameroon Past Questions collects, uses and protects your personal data.',
  alternates: { canonical: 'https://cameroonpastquestions.com/privacy' },
};

const EMAIL = 'techknow237@gmail.com';

const sections: LegalSection[] = [
  {
    id: 'who',
    title: 'Who is responsible for your data',
    body: (
      <p>
        Cameroon Past Questions is developed and operated by Techknow, which is responsible for the personal data described in
        this policy. Contact us at <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or on WhatsApp at{' '}
        <a href="https://wa.me/237680312275">+237 680 312 275</a>.
      </p>
    ),
  },
  {
    id: 'collect',
    title: 'What we collect',
    body: (
      <>
        <p>
          <strong>When you create an account:</strong> your full name, email address and phone number, and the password you
          choose. Your password is handled by our authentication provider (Google Firebase Authentication) and is stored in a
          protected, hashed form – we cannot read it.
        </p>
        <p>
          <strong>About your account:</strong> whether your account is activated, your role (student or administrator), your
          language preference and a record that you accepted our terms.
        </p>
        <p>
          <strong>When you pay:</strong> you enter your Mobile Money number and confirm the payment on Fapshi’s secure page. We
          receive a transaction reference, the amount and the payment status from Fapshi so we can activate your account or
          unlock your downloads, and we record what you paid for (activation, a paper or the download pass). We never see or store
          your Mobile Money PIN.
        </p>
        <p>
          <strong>When you download a paid paper:</strong> we count how many papers you download each day, to apply the daily
          download limit, and keep a list of the papers you bought.
        </p>
        <p>
          <strong>When you use the AI Tutor:</strong> the question you type is sent to Google’s AI service to generate an
          answer. We do not save your AI Tutor questions in your account.
        </p>
        <p>
          <strong>On your device:</strong> your browser keeps your login session and, while a payment is being confirmed, the
          payment reference. The dashboard also uses a small cookie to remember whether the side menu is open.
        </p>
        <p>
          We do <strong>not</strong> use advertising, ad tracking or third-party analytics, and we do not ask for your exact
          location.
        </p>
      </>
    ),
  },
  {
    id: 'use',
    title: 'How we use your data',
    body: (
      <ul>
        <li>to create your account, log you in and keep it secure;</li>
        <li>to process your payments, give you access to the library and unlock the papers you pay to download;</li>
        <li>to apply the daily download limit and prevent mass downloading;</li>
        <li>to answer your questions and provide support by email or WhatsApp;</li>
        <li>to send important information about your account or the service;</li>
        <li>to prevent fraud, account sharing and misuse of the service;</li>
        <li>to meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    id: 'basis',
    title: 'Why we are allowed to use it',
    body: (
      <p>
        We use your data because it is necessary to provide the service you signed up for, because we have a legitimate interest
        in keeping the service secure and preventing fraud, because the law requires it in some cases, and, where needed, because
        you have given your consent. We process personal data in line with Cameroon’s Law No. 2024/017 of 23 December 2024 on
        the protection of personal data.
      </p>
    ),
  },
  {
    id: 'share',
    title: 'Who we share it with',
    body: (
      <>
        <p>
          We <strong>never sell</strong> your personal data. We only share it with the service providers we need to run the
          platform:
        </p>
        <ul>
          <li>
            <strong>Google Firebase</strong> – account login, database and website hosting.
          </li>
          <li>
            <strong>Fapshi</strong> – processing Mobile Money payments (with MTN and Orange as the mobile money operators).
          </li>
          <li>
            <strong>Google AI (Gemini)</strong> – generating AI Tutor answers from the questions you type.
          </li>
        </ul>
        <p>
          Some public pages also load content from other services: photos from Wikimedia Commons, fonts from Google Fonts and,
          only when you press play, videos from YouTube (through its privacy-enhanced youtube-nocookie.com player). These
          services receive basic technical information such as your IP address when your browser loads their content.
        </p>
        <p>We may also disclose data if the law requires it, for example at the request of a competent authority.</p>
      </>
    ),
  },
  {
    id: 'transfers',
    title: 'Data stored outside Cameroon',
    body: (
      <p>
        Some of our providers, such as Google, store and process data on servers outside Cameroon. We choose established
        providers that apply strong security measures to protect the data they handle for us.
      </p>
    ),
  },
  {
    id: 'retention',
    title: 'How long we keep it',
    body: (
      <p>
        We keep your account data for as long as your account exists. If you ask us to delete your account, we delete your
        personal data, except for records we must keep for legal, accounting or fraud-prevention reasons, which we keep only as
        long as necessary.
      </p>
    ),
  },
  {
    id: 'security',
    title: 'How we protect it',
    body: (
      <p>
        Data is sent over encrypted connections (HTTPS). Access to account data is restricted by security rules, so students
        can only see their own account, and only authorised administrators can view the user list. No online service is
        perfectly secure, so please use a strong password that you do not use anywhere else.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>You have the right to:</p>
        <ul>
          <li>know what personal data we hold about you and get a copy of it;</li>
          <li>correct data that is wrong or incomplete;</li>
          <li>ask us to delete your data and close your account;</li>
          <li>object to some uses of your data, or withdraw consent you gave;</li>
          <li>complain to the competent personal data protection authority in Cameroon.</li>
        </ul>
        <p>
          To use these rights, email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> from the email address on your account. We may ask
          you to confirm your identity, and we will reply as soon as possible.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children and young students',
    body: (
      <p>
        Many of our users are secondary school students. If you are under 18, please use the service with the permission of a
        parent or guardian. Parents or guardians can contact us to see, correct or delete their child’s data.
      </p>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: (
      <p>
        We may update this policy when our service or the law changes. We will change the “Last updated” date above and, for
        important changes, tell users on the website or dashboard.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        Questions about your privacy? Email <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or message us on WhatsApp at{' '}
        <a href="https://wa.me/237680312275">+237 680 312 275</a>. See also our <Link href="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="5 December 2026"
      intro={
        <p>
          Your privacy matters to us. This policy explains what personal data Cameroon Past Questions collects, why we collect
          it, who we share it with and the choices you have. In short: we collect only what we need to run your account, we
          never sell your data, and you can ask us to delete it at any time.
        </p>
      }
      sections={sections}
    />
  );
}
