import type { Metadata } from 'next';
import UniversityPage from '@/components/dashboard/UniversityPage';
import { universitySections } from '@/lib/catalog';

export const metadata: Metadata = { title: 'University of Bamenda' };
export const dynamic = 'force-static';

export default function UbaPage() {
  return (
    <UniversityPage
      name="University of Bamenda"
      description="Entrance examination practice material and official notices for University of Bamenda schools and faculties."
      sections={universitySections('uba')}
    />
  );
}
