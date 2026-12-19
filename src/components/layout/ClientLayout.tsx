'use client';

import { usePathname } from 'next/navigation';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { AccountSync } from '@/components/account/AccountSync';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const isDashboardRoute = pathname.startsWith('/dashboard');

  return (
    <div className="flex flex-col min-h-screen">
      <AccountSync />
      {!isAdminRoute && !isDashboardRoute && <Header />}
      <main className="flex-grow" id="main-content">
        {children}
      </main>
      {!isAdminRoute && !isDashboardRoute && <Footer />}
    </div>
  );
}
