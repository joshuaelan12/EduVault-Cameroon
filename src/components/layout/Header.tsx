'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, VisuallyHidden } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Menu, GraduationCap, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useUser } from '@/firebase';
import { useAdmin } from '@/hooks/use-admin';
import { EXAMS } from '@/lib/exams';
import ExamIcon from '@/components/exams/ExamIcon';
import { cn } from '@/lib/utils';

const navLinks = [
  { href: '/study-tips', label: 'Study Tips' },
  { href: '/about', label: 'About' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#faq', label: 'FAQ' },
];

export default function Header() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { user, isUserLoading } = useUser();
  const { isAdmin } = useAdmin();
  const pathname = usePathname();
  const accountHref = isAdmin ? '/admin' : '/dashboard';
  const isActive = (href: string) => !href.includes('#') && pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-8 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="font-extrabold leading-tight tracking-tight">
            Cameroon <span className="text-accent">Past Questions</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-1 text-sm font-medium lg:flex" aria-label="Main">
          <DropdownMenu>
            <DropdownMenuTrigger
              className={cn(
                'inline-flex items-center gap-1 rounded-md px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground focus:outline-none',
                pathname.startsWith('/exams') ? 'text-foreground' : 'text-foreground/70'
              )}
            >
              Exams <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-72">
              <DropdownMenuLabel>Exam guides</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {EXAMS.map((exam) => (
                <DropdownMenuItem key={exam.slug} asChild>
                  <Link href={`/exams/${exam.slug}`} className="flex cursor-pointer items-center gap-3">
                    <ExamIcon name={exam.icon} className={cn('h-4 w-4', exam.accent)} />
                    {exam.shortName}
                  </Link>
                </DropdownMenuItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/exams" className="cursor-pointer font-semibold text-primary">View all exam guides →</Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'rounded-md px-3 py-2 transition-colors hover:bg-secondary hover:text-foreground',
                isActive(link.href) ? 'text-foreground' : 'text-foreground/70'
              )}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end gap-2">
          <div className="hidden items-center gap-2 lg:flex">
            {!isUserLoading && user ? (
              <Button asChild>
                <Link href={accountHref}>My Account</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link href="/login">Login</Link>
                </Button>
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90" asChild>
                  <Link href="/register">Get Started</Link>
                </Button>
              </>
            )}
          </div>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] overflow-y-auto sm:w-[400px]">
              <VisuallyHidden>Mobile Navigation</VisuallyHidden>
              <div className="flex h-full flex-col">
                <Link href="/" className="mb-8 flex items-center gap-2" onClick={() => setIsSheetOpen(false)}>
                  <GraduationCap className="h-6 w-6 text-primary" />
                  <span className="font-bold">Cameroon Past Questions</span>
                </Link>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Exam guides</p>
                <div className="mb-6 flex flex-col">
                  {EXAMS.map((exam) => (
                    <Link
                      key={exam.slug}
                      href={`/exams/${exam.slug}`}
                      className="flex items-center gap-3 rounded-md px-2 py-2 text-foreground/80 hover:bg-secondary"
                      onClick={() => setIsSheetOpen(false)}
                    >
                      <ExamIcon name={exam.icon} className={cn('h-4 w-4', exam.accent)} />
                      {exam.shortName}
                    </Link>
                  ))}
                  <Link href="/exams" className="px-2 py-2 font-semibold text-primary" onClick={() => setIsSheetOpen(false)}>
                    All exam guides →
                  </Link>
                </div>
                <div className="flex flex-col space-y-3 border-t pt-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="text-lg font-medium text-foreground/80"
                      onClick={() => setIsSheetOpen(false)}
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
                <div className="mt-auto flex flex-col space-y-2 pt-8">
                  {!isUserLoading && user ? (
                    <Button asChild>
                      <Link href={accountHref} onClick={() => setIsSheetOpen(false)}>
                        My Account
                      </Link>
                    </Button>
                  ) : (
                    <>
                      <Button variant="outline" asChild>
                        <Link href="/login" onClick={() => setIsSheetOpen(false)}>Login</Link>
                      </Button>
                      <Button asChild>
                        <Link href="/register" onClick={() => setIsSheetOpen(false)}>Register</Link>
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
