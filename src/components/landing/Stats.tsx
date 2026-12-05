import { EXAMS } from "@/lib/exams";

export default function Stats() {
  const stats = [
    { value: `${EXAMS.length}`, label: "Exam guides" },
    { value: "2", label: "Sub-systems: English & French" },
    { value: "500 XAF", label: "One-time, lifetime access" },
    { value: "24/7", label: "Access on any device" },
  ];
  return (
    <section aria-label="Key figures" className="border-b bg-card">
      <div className="container grid grid-cols-2 divide-x divide-y md:grid-cols-4 md:divide-y-0">
        {stats.map((s) => (
          <div key={s.label} className="px-4 py-8 text-center">
            <p className="text-3xl font-extrabold tracking-tight text-primary md:text-4xl">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
