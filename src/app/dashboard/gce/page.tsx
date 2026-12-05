import type { Metadata } from 'next';
import Link from 'next/link';
import PaperBrowser from '@/components/dashboard/PaperBrowser';
import LibraryHeader, { yearRange } from '@/components/dashboard/LibraryHeader';
import { gcePapers } from '@/lib/catalog';

export const metadata: Metadata = { title: 'GCE Past Questions' };
export const dynamic = 'force-static';

export default function GcePage() {
  const papers = gcePapers();
  const count = (g: string) => new Set(papers.filter((p) => p.group === g).map((p) => p.subject)).size;
  return (
    <div className="space-y-6">
      <LibraryHeader
        title="GCE Past Questions"
        description={
          <>
            Cameroon GCE Board Ordinary and Advanced Level papers, sorted by subject and year. Looking for GCE results
            booklets? They are on the <Link href="/dashboard/results" className="font-medium text-primary underline-offset-4 hover:underline">GCE Results</Link> page.
          </>
        }
        stats={[
          { label: 'Papers', value: papers.length },
          { label: 'O-Level subjects', value: count('O-Level') },
          { label: 'A-Level subjects', value: count('A-Level') },
          { label: 'Years', value: yearRange(papers.map((p) => p.year)) },
        ]}
      />
      <PaperBrowser
        papers={papers}
        groups={[
          { value: 'O-Level', label: 'O-Level', hint: 'Ordinary Level' },
          { value: 'A-Level', label: 'A-Level', hint: 'Advanced Level' },
        ]}
      />
    </div>
  );
}
