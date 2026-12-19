
'use client';

import { VerifyEmailBanner } from '@/components/account/AccountSync';
import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from '@/firebase';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { doc } from 'firebase/firestore';
import { BookMarked, GraduationCap, LogOut, School, BookOpen, Sparkles, Award, Download } from 'lucide-react';
import PaymentWatcher from '@/components/dashboard/PaymentWatcher';
import {
  SidebarProvider,
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarTrigger,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
  SidebarInset,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { getAuth, signOut } from 'firebase/auth';

type UserData = {
  fullName: string;
  isActive: boolean;
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const firestore = useFirestore();
  const auth = useAuth();

  const userDocRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userData, isLoading: isDocLoading } = useDoc<UserData>(userDocRef);

  useEffect(() => {
    const isLoading = isUserLoading || isDocLoading;
    if (isLoading) return; // Wait for all data to be loaded

    if (!user) {
      router.replace('/login');
      return;
    }

    if (userData && !userData.isActive && pathname !== '/dashboard') {
      router.replace('/dashboard');
    }
  }, [user, userData, isUserLoading, isDocLoading, router, pathname]);

  const handleLogout = () => {
    signOut(auth);
    router.push('/login');
  };

  const isLoading = isUserLoading || isDocLoading;
  if (isLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <GraduationCap className="h-12 w-12 animate-pulse text-primary" />
          <p className="text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }
  
  if (userData && !userData.isActive && pathname !== '/dashboard') {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <GraduationCap className="h-12 w-12 animate-pulse text-primary" />
                <p className="text-muted-foreground">Redirecting...</p>
            </div>
        </div>
    );
  }

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="font-semibold text-lg">Cameroon PQ</span>
          </div>
        </SidebarHeader>
        <SidebarContent>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/gce" || pathname.startsWith("/dashboard/gce/")}>
                <Link href="/dashboard/gce">
                  <BookOpen />
                  GCE Past Questions
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/results" || pathname.startsWith("/dashboard/results/")}>
                <Link href="/dashboard/results">
                  <Award />
                  GCE Results
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/francophone" || pathname.startsWith("/dashboard/francophone/")}>
                <Link href="/dashboard/francophone">
                  <BookMarked />
                  BAC, Probatoire, BEPC
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
                        <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/uba" || pathname.startsWith("/dashboard/uba/")}>
                <Link href="/dashboard/uba">
                  <School />
                  Univ. of Bamenda
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/ub" || pathname.startsWith("/dashboard/ub/")}>
                <Link href="/dashboard/ub">
                  <School />
                  Univ. of Buea
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/downloads"}>
                <Link href="/dashboard/downloads">
                  <Download />
                  My Downloads
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={pathname === "/dashboard/ai-tutor" || pathname.startsWith("/dashboard/ai-tutor/")}>
                <Link href="/dashboard/ai-tutor">
                  <Sparkles />
                  AI Tutor
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarContent>
        <SidebarFooter>
          <Button onClick={handleLogout} variant="outline" className="w-full justify-start gap-2">
            <LogOut />
            Logout
          </Button>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-14 items-center justify-between border-b bg-background px-4 md:justify-end">
            <Link href="/dashboard" className="flex items-center gap-2 font-semibold md:hidden">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="">Cameroon PQ</span>
            </Link>
            <SidebarTrigger className="md:hidden">
                <span className="sr-only">Toggle Menu</span>
            </SidebarTrigger>
             <div className="hidden md:flex items-center gap-4">
                <span className="font-semibold text-sm">{userData?.fullName || user?.email}</span>
                 <Button onClick={handleLogout} variant="outline" size="icon">
                    <LogOut className="h-4 w-4" />
                    <span className="sr-only">Logout</span>
                 </Button>
             </div>
        </header>
        <div className="min-w-0 flex-1 overflow-x-clip p-4 md:p-6">
          <VerifyEmailBanner />
          {userData?.isActive && <PaymentWatcher fullName={userData.fullName} />}
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
