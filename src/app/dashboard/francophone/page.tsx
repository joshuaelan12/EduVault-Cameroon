import type { Metadata } from 'next';
import PaperBrowser from '@/components/dashboard/PaperBrowser';
import LibraryHeader, { yearRange } from '@/components/dashboard/LibraryHeader';
import { francophonePapers } from '@/lib/catalog';

export const metadata: Metadata = { title: 'BAC, Probatoire and BEPC' };
export const dynamic = 'force-static';

export default function FrancophonePage() {
  const papers = francophonePapers();
  return (
    <div className="space-y-6">
      <LibraryHeader
        title="BAC, Probatoire et BEPC"
        description="Sujets des examens de l’Office du Baccalauréat du Cameroun, classés par examen, matière, année et série. Past papers from the French-speaking subsystem."
        stats={[
          { label: 'Papers', value: papers.length },
          { label: 'Subjects', value: new Set(papers.map((p) => p.subject)).size },
          { label: 'Years', value: yearRange(papers.map((p) => p.year)) },
        ]}
      />
      <PaperBrowser
        papers={papers}
        groups={[
          { value: 'BAC', label: 'BAC', hint: 'Baccalauréat (Terminale)' },
          { value: 'Probatoire', label: 'Probatoire', hint: 'Première' },
          { value: 'BEPC', label: 'BEPC', hint: 'Troisième' },
        ]}
        searchPlaceholder="Rechercher : matière, année, série…"
      />
    </div>
  );
}
