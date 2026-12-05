'use client';

import { useUser, useFirestore, useDoc, useMemoFirebase, useAuth } from '@/firebase';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { doc, updateDoc, setDoc, serverTimestamp } from 'firebase/firestore';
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
    const firestore = useFirestore();
    const router = useRouter();
    const { toast } = useToast();
    const [status, setStatus] = useState<'idle' | 'loading' | 'pending'>('idle');
    const [transId, setTransId] = useState<string | null>(null);

    // When the user returns from Fapshi's checkout page, resume checking the
    // transaction (Fapshi appends transId to the redirect URL; localStorage is a fallback).
    useEffect(() => {
        if (!user) return;
        const fromUrl = new URLSearchParams(window.location.search).get('transId');
        const stored = localStorage.getItem(`fapshi_transId_${user.uid}`);
        const id = fromUrl || stored;
        if (id) {
            setTransId(id);
            setStatus('pending');
        }
    }, [user]);

    const handleLogout = () => {
        signOut(auth);
        router.push('/login');
    };

    // Poll Fapshi every 5 seconds while waiting for payment confirmation
    useEffect(() => {
        if (status !== 'pending' || !transId || !user) return;

        const interval = setInterval(async () => {
            try {
                const res = await fetch(`/api/fapshi/check?transId=${transId}`);
                const data = await res.json();
                if (data.status === 'SUCCESSFUL') {
                    clearInterval(interval);
                    localStorage.removeItem(`fapshi_transId_${user.uid}`);
                    // Keep a record of the payment for the admin panel. A failure here must not block activation.
                    try {
                        await setDoc(doc(firestore, 'users', user.uid, 'payments', transId), {
                            userId: user.uid,
                            transId,
                            amount: typeof data.amount === 'number' ? data.amount : 500,
                            status: 'SUCCESSFUL',
                            provider: 'fapshi',
                            medium: data.medium ?? null,
                            userEmail: user.email ?? null,
                            userName: fullName ?? null,
                            createdAt: serverTimestamp(),
                        });
                    } catch (e) {
                        console.warn('Could not record payment', e);
                    }
                    // User is authenticated — existing Firestore rules allow owner to update their doc
                    await updateDoc(doc(firestore, 'users', user.uid), { isActive: true });
                    // Dashboard auto-refreshes via the real-time Firestore listener in the layout
                } else if (data.status === 'FAILED' || data.status === 'EXPIRED') {
                    clearInterval(interval);
                    localStorage.removeItem(`fapshi_transId_${user.uid}`);
                    setStatus('idle');
                    setTransId(null);
                    toast({ variant: 'destructive', title: 'Payment not completed', description: 'Your payment failed or expired. Please try again.' });
                }
            } catch {
                // Keep polling silently on transient errors
            }
        }, 5000);

        return () => clearInterval(interval);
    }, [status, transId, user, firestore, toast, fullName]);

    const handlePay = async () => {
        if (!user) return;
        setStatus('loading');
        try {
            const res = await fetch('/api/fapshi/initiate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid: user.uid, email: user.email }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Payment failed');
            if (data.transId) localStorage.setItem(`fapshi_transId_${user.uid}`, data.transId);
            // Send the user to Fapshi's hosted checkout page
            window.location.href = data.link;
        } catch (err: any) {
            toast({ variant: 'destructive', title: 'Payment Error', description: err.message });
            setStatus('idle');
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
                        <Button variant="outline" className="flex-1" onClick={() => {
                            if (user) localStorage.removeItem(`fapshi_transId_${user.uid}`);
                            setTransId(null);
                            setStatus('idle');
                        }}>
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
                        One-time activation fee for unlimited access to all past questions.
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
                            <p className="text-muted-foreground text-sm">You have full access to all resources.</p>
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
