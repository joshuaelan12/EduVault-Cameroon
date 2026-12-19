'use client';

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { sendPasswordResetEmail } from "firebase/auth";
import { authErrorMessage, sendLegacyPasswordReset, signInWithMigration, syncAccount } from "@/lib/legacy-login";
import { useAuth, useUser } from "@/firebase";
import { useAdmin } from "@/hooks/use-admin";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [moving, setMoving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resetting, setResetting] = useState(false);
  const auth = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const { isAdmin, isAdminLoading } = useAdmin();

  const authImage = PlaceHolderImages.find(p => p.id === 'auth-image');

  // Already logged in when the page opens: go straight on. (After pressing "Sign in",
  // handleLogin decides where to go once the account is up to date.)
  useEffect(() => {
    if (!loading && !isUserLoading && !isAdminLoading && user) {
      if (isAdmin) {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    }
  }, [loading, user, isUserLoading, isAdmin, isAdminLoading, router]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let moved = false;
      const cred = await signInWithMigration(auth, email.trim(), password, () => {
        moved = true;
        setMoving(true);
      });
      if (moved) toast({ title: "Welcome back!", description: "Your account, activation and purchases are now on our new system." });
      // Bring the account up to date (backup restore, admin access) before choosing where to go.
      const synced = await syncAccount(cred.user);
      try {
        sessionStorage.setItem(`account-synced:${cred.user.uid}`, '1');
      } catch {
        /* ignore */
      }
      if (synced?.restored) toast({ title: "Welcome back!", description: "Your previous account, activation and purchases have been restored." });
      router.push(synced?.admin ? '/admin' : '/dashboard');
    } catch (err: any) {
      setError(authErrorMessage(err));
      setLoading(false);
      setMoving(false);
    }
  };

  const handleReset = async () => {
    const address = email.trim();
    if (!address) {
      setError('Type your email address above first, then press "Forgot password?" again.');
      return;
    }
    setResetting(true);
    setError(null);
    // Accounts not yet moved to the new system get the email from the old one; their next
    // login with the new password moves them.
    await Promise.allSettled([
      sendPasswordResetEmail(auth, address, { url: `${window.location.origin}/login` }),
      sendLegacyPasswordReset(address),
    ]);
    setResetting(false);
    toast({
      title: "Check your email",
      description: `If an account exists for ${address}, we have sent a link to choose a new password. Check your spam folder too.`,
    });
  };

  return (
    <div className="w-full min-h-[calc(100vh-10rem)] lg:grid lg:grid-cols-2">
      <div className="relative hidden lg:block">
        {authImage && (
          <Image
            src={authImage.imageUrl}
            alt={authImage.description}
            fill
            className="object-cover"
            data-ai-hint={authImage.imageHint}
          />
        )}
         <div className="absolute inset-0 bg-primary/20"></div>
      </div>
      <div className="flex items-center justify-center py-12 px-4">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="text-2xl">Login</CardTitle>
            <CardDescription>
              Enter your email below to login to your account.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleLogin}>
            <CardContent className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" autoComplete="email" placeholder="m@example.com" required value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <div className="grid gap-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <button type="button" onClick={handleReset} disabled={resetting} className="text-sm text-muted-foreground underline-offset-4 hover:text-primary hover:underline disabled:opacity-50">
                    {resetting ? 'Sending…' : 'Forgot password?'}
                  </button>
                </div>
                <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              {error && (
                <p role="alert" className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {error}
                </p>
              )}
            </CardContent>
            <CardFooter className="flex flex-col gap-4">
              <Button className="w-full" type="submit" disabled={loading}>
                {moving ? 'Moving your account to our new system…' : loading ? 'Signing in...' : 'Sign in'}
              </Button>
              <div className="text-center text-sm">
                Don&apos;t have an account?{" "}
                <Link href="/register" className="underline">
                  Sign up
                </Link>
              </div>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}
