import type { Metadata, Viewport } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"
import { FirebaseClientProvider } from '@/firebase/client-provider';
import ClientLayout from '@/components/layout/ClientLayout';

const APP_URL = 'https://cameroonpastquestions.com';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1a56db',
  // Phones resize the page (not cover it) when the keyboard opens, so chat boxes stay in view.
  interactiveWidget: 'resizes-content',
};

export const metadata: Metadata = {
  metadataBase: new URL(APP_URL),
  title: {
    default: 'Cameroon Past Questions – GCE & University Exam Papers',
    template: '%s | Cameroon Past Questions',
  },
  description: 'Access thousands of GCE O Level, A Level, University of Buea, and University of Bamenda past questions. One-time 500 XAF activation. Instant download on any device.',
  keywords: [
    'Cameroon past questions', 'GCE past papers', 'GCE O Level past questions',
    'GCE A Level past questions', 'University of Buea past questions',
    'University of Bamenda past questions', 'concours Cameroon', 'past papers Cameroon',
    'BAC Cameroon past questions', 'BEPC past questions Cameroon',
  ],
  authors: [{ name: 'Techknow', url: 'https://techknow237.com' }],
  creator: 'Techknow',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: APP_URL,
    siteName: 'Cameroon Past Questions',
    title: 'Cameroon Past Questions – GCE & University Exam Papers',
    description: 'Access thousands of past questions from GCE, University of Buea, University of Bamenda, and more. One-time 500 XAF activation.',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Cameroon Past Questions – GCE & University Exam Papers',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cameroon Past Questions – GCE & University Exam Papers',
    description: 'Access thousands of past questions from GCE, University of Buea, University of Bamenda, and more.',
    creator: '@techknow237',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: APP_URL,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="!scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased bg-background text-foreground">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
          Skip to main content
        </a>
        <FirebaseClientProvider>
          <ClientLayout>{children}</ClientLayout>
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
