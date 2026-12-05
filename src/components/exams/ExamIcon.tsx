import { Award, BookOpen, GraduationCap, Landmark, PenLine, School, ScrollText, Trophy, Wrench, type LucideProps } from 'lucide-react';
import type { ExamIcon as ExamIconName } from '@/lib/exams';

const ICONS = {
  book: BookOpen,
  graduation: GraduationCap,
  school: School,
  landmark: Landmark,
  award: Award,
  wrench: Wrench,
  trophy: Trophy,
  pencil: PenLine,
  scroll: ScrollText,
} as const;

export default function ExamIcon({ name, ...props }: { name: ExamIconName } & LucideProps) {
  const Icon = ICONS[name];
  return <Icon aria-hidden="true" {...props} />;
}
