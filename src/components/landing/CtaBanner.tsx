import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CtaBanner() {
  return (
    <section className="container py-20">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent via-orange-600 to-red-700 p-10 text-center text-white shadow-2xl md:p-16">
        <div className="absolute -left-16 -top-16 h-64 w-64 rounded-full bg-white/10" aria-hidden="true" />
        <div className="absolute -bottom-20 -right-10 h-72 w-72 rounded-full bg-white/10" aria-hidden="true" />
        <h2 className="relative text-3xl font-extrabold tracking-tight md:text-5xl">Your next exam starts today</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-white/90">
          Join students across Cameroon who revise with real past questions. One payment of 500 XAF – yours for life.
        </p>
        <Button size="lg" className="relative mt-8 h-12 bg-white px-8 text-base text-slate-900 hover:bg-white/90" asChild>
          <Link href="/register">
            Create my account <ArrowRight className="ml-2 h-5 w-5" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
