import Link from "next/link";
import { GraduationCap, Mail, MessageCircle } from "lucide-react";
import { EXAMS } from "@/lib/exams";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-slate-950 text-slate-300">
      <div className="container grid gap-10 py-16 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="font-extrabold">Cameroon Past Questions</span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Past questions and exam guides for GCE, Baccalauréat, BEPC, university entrance and concours candidates across
            Cameroon.
          </p>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Exam guides</h2>
          <ul className="space-y-2 text-sm">
            {EXAMS.slice(0, 6).map((exam) => (
              <li key={exam.slug}>
                <Link href={`/exams/${exam.slug}`} className="hover:text-white">{exam.shortName}</Link>
              </li>
            ))}
            <li>
              <Link href="/exams" className="font-medium text-accent hover:text-white">All exams →</Link>
            </li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Resources</h2>
          <ul className="space-y-2 text-sm">
            <li><Link href="/study-tips" className="hover:text-white">Study tips</Link></li>
            <li><Link href="/about" className="hover:text-white">About us</Link></li>
            <li><Link href="/#pricing" className="hover:text-white">Pricing</Link></li>
            <li><Link href="/#faq" className="hover:text-white">FAQ</Link></li>
            <li><Link href="/register" className="hover:text-white">Create an account</Link></li>
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h2>
          <ul className="space-y-3 text-sm">
            <li>
              <a href="mailto:techknow237@gmail.com" className="flex items-center gap-2 hover:text-white">
                <Mail className="h-4 w-4" aria-hidden="true" /> techknow237@gmail.com
              </a>
            </li>
            <li>
              <a href="https://wa.me/237680312275" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 hover:text-white">
                <MessageCircle className="h-4 w-4" aria-hidden="true" /> WhatsApp: +237 680 312 275
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container flex flex-col items-center justify-between gap-3 py-6 text-sm text-slate-400 md:flex-row">
          <p>
            &copy; {currentYear} Cameroon Past Questions. Developed by{" "}
            <a href="https://techknow237.com" target="_blank" rel="noopener noreferrer" className="font-medium text-slate-200 underline underline-offset-4">
              Techknow
            </a>
            .
          </p>
          <div className="flex items-center gap-4">
            <Link href="/terms" className="hover:text-white">Terms of Service</Link>
            <Link href="/privacy" className="hover:text-white">Privacy Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
