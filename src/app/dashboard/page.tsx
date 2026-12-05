'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc } from 'firebase/firestore';
import { useStartPayment, usePendingPayment } from '@/hooks/use-fapshi-payment';
import { DAILY_DOWNLOAD_LIMIT, PRICES } from '@/lib/pricing';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { GraduationCap, LogOut, Wallet, Loader2, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { signOut } from 'firebase/auth';
import { Announcements } from '@/components/dashboard/Announcements';
import { useToast } from '@/hooks/use-toast';

// Explicitly type the user object based on your backend.json entity
type UserData = {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  isActive: boolean;
  role: string;
};

function ActivationPage({ fullName }: { fullName?: string }) {
    const { user } = useUser();
    const auth = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const { start, starting } = useStartPayment();
    // Resumes the check when the user comes back from Fapshi's checkout page.
    const { pending, outcome, cancel, clearOutcome } = usePendingPayment(['activation'], fullName);
    const status: 'idle' | 'loading' | 'pending' = pending ? 'pending' : starting ? 'loading' : 'idle';

    useEffect(() => {
        if (outcome?.kind === 'failed') {
            toast({ variant: 'destructive', title: 'Payment not completed', description: 'Your payment failed or expired. Please try again.' });
        }
        // On success the layout's real-time listener sees isActive and shows the dashboard.
        if (outcome) clearOutcome();
    }, [outcome, toast, clearOutcome]);

    const handleLogout = () => {
        signOut(auth);
        router.push('/login');
    };

    const handlePay = async () => {
        if (!user) return;
        try {
            await start('activation', { returnTo: '/dashboard' });
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Payment Error', description: err.message });
        }
    };

    if (status === 'pending') {
        return (
            <div className="container mx-auto py-12 px-4 flex items-center justify-center">
                <Card className="w-full max-w-lg text-center">
                    <CardHeader>
                        <div className="flex justify-center mb-2">
                            <CheckCircle className="w-12 h-12 text-green-500" />
                        </div>
                        <CardTitle>Checking Your Payment</CardTitle>
                        <CardDescription>
                            We are confirming your payment with Fapshi.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-lg border bg-muted p-4 text-sm text-muted-foreground space-y-2">
                            <p>1. If you have not yet confirmed, check your phone for the Mobile Money prompt.</p>
                            <p>2. Enter your PIN to confirm the <strong>500 XAF</strong> payment.</p>
                            <p>3. Your account will activate <strong>automatically</strong> — no action needed here.</p>
                        </div>
                        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Waiting for payment confirmation…
                        </div>
                    </CardContent>
                    <CardFooter className="flex gap-2">
                        <Button variant="outline" className="flex-1" onClick={cancel}>
                            Try Again
                        </Button>
                        <Button variant="outline" className="flex-1" onClick={handleLogout}>
                            <LogOut className="mr-2 h-4 w-4" />
                            Logout
                        </Button>
                    </CardFooter>
                </Card>
            </div>
        );
    }

    return (
        <div className="container mx-auto py-12 px-4 flex items-center justify-center">
            <Card className="w-full max-w-lg">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Wallet className="w-6 h-6 text-primary" />
                        Activate Your Account
                    </CardTitle>
                    <CardDescription>
                        One-time activation fee to read every past question on the website.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="text-center">
                        <p className="text-sm text-muted-foreground">One-Time Activation Fee</p>
                        <p className="text-4xl font-bold">500 XAF</p>
                    </div>
                    <p className="text-sm text-muted-foreground text-center">
                        You will be taken to Fapshi's secure payment page to pay with MTN or Orange Mobile Money.
                    </p>
                    <Button
                        className="w-full bg-green-600 hover:bg-green-700 text-white font-bold"
                        onClick={handlePay}
                        disabled={status === 'loading'}
                    >
                        {status === 'loading' ? (
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        ) : (
                            <Wallet className="mr-2 h-5 w-5" />
                        )}
                        {status === 'loading' ? 'Redirecting to payment…' : 'Pay 500 XAF'}
                    </Button>
                </CardContent>
                <CardFooter>
                    <Button variant="outline" className="w-full" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}

function UserDashboard({ user }: { user: UserData }) {
     const auth = useAuth();
    const router = useRouter();

    const handleLogout = () => {
        signOut(auth);
        router.push('/login');
    };

    return (
        <div className="space-y-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold tracking-tight">Welcome, {user.fullName}!</h1>
                <p className="text-muted-foreground">This is your dashboard. You can start searching for past questions now.</p>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <Announcements />
                </div>
                <div>
                     <Card>
                        <CardHeader>
                            <CardTitle>Your Account</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p>Status: <span className="font-semibold text-green-600">Active</span></p>
                            <p className="text-muted-foreground text-sm">You can read every paper on the website.</p>
                            <p className="mt-3 text-sm">
                                To save papers on your device: {PRICES.paper} XAF per paper, or {PRICES.pass} XAF once for the download pass
                                (any paper, up to {DAILY_DOWNLOAD_LIMIT} a day). Results booklets are free.
                            </p>
                            <Button variant="link" className="h-auto px-0" asChild>
                                <Link href="/dashboard/downloads">My Downloads</Link>
                            </Button>
                        </CardContent>
                         <CardFooter>
                            <Button variant="outline" onClick={handleLogout}>
                                <LogOut className="mr-2 h-4 w-4" />
                                Logout
                            </Button>
                        </CardFooter>
                    </Card>
                </div>
            </div>
        </div>
    )
}

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const firestore = useFirestore();

  // Memoize the document reference
  const userDocRef = useMemoFirebase(() => {
    if (!user?.uid) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user?.uid]);

  const { data: userData, isLoading: isDocLoading } = useDoc<UserData>(userDocRef);

  useEffect(() => {
    // If auth is done loading and there's no user, redirect to login
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  // Loading state
  if (isUserLoading || isDocLoading) {
    return (
        <div className="flex h-[calc(100vh-10rem)] w-full items-center justify-center bg-transparent">
            <div className="space-y-4 w-full max-w-lg p-4">
                <Skeleton className="h-12 w-1/2" />
                <Skeleton className="h-4 w-3/4" />
                <Card>
                    <CardHeader>
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-4 w-full mt-2" />
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-20 w-full" />
                    </CardContent>
                </Card>
            </div>
      </div>
    );
  }

  // If user data exists, decide which component to show
  if (userData) {
    return userData.isActive ? <UserDashboard user={userData} /> : <ActivationPage fullName={userData.fullName} />;
  }
  
  // Fallback if there's a user but no doc (this covers the admin case)
  // Admins will be redirected away by the admin layout anyway.
  return null;
}
