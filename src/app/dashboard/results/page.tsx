import type { Metadata } from 'next';
import PaperBrowser from '@/components/dashboard/PaperBrowser';
import LibraryHeader, { yearRange } from '@/components/dashboard/LibraryHeader';
import { gceResults } from '@/lib/catalog';

export const metadata: Metadata = { title: 'GCE Results' };
export const dynamic = 'force-static';

export default function ResultsPage() {
  const papers = gceResults();
  return (
    <div className="space-y-6">
      <LibraryHeader
        title="GCE Results"
        description="Official results booklets published by the Cameroon GCE Board for the general (O and A Level) and technical (TVEE) examinations, with pass rates by school and centre."
        stats={[
          { label: 'Booklets', value: papers.length },
          { label: 'Examinations', value: new Set(papers.map((p) => p.subject)).size },
          { label: 'Years', value: yearRange(papers.map((p) => p.year)) },
        ]}
      />
      <PaperBrowser papers={papers} subjectLabel="Examination" searchPlaceholder="Search examination or year…" itemNoun="booklet" />
    </div>
  );
}
