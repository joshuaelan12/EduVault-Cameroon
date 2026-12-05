import type { Metadata } from 'next';
import UniversityPage from '@/components/dashboard/UniversityPage';
import { universitySections } from '@/lib/catalog';

export const metadata: Metadata = { title: 'University of Buea' };
export const dynamic = 'force-static';

export default function UbPage() {
  return (
    <UniversityPage
      name="University of Buea"
      description="Entrance examination past papers and practice material for University of Buea faculties."
      sections={universitySections('ub')}
    />
  );
}
