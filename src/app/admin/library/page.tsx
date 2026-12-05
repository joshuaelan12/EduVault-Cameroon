import { AlertTriangle, FileText, FolderTree, HardDrive, Link2Off, FileQuestion, CheckCircle2 } from 'lucide-react';
import { PageHeader, Panel, StatCard } from '@/components/admin/AdminUi';
import { buildLibraryReport } from '@/lib/library';

// The report reads the PDF files shipped with the site, so it is computed at build time.
export const dynamic = 'force-static';

function formatSize(bytes: number) {
  if (bytes >= 1024 ** 3) return `${(bytes / 1024 ** 3).toFixed(2)} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function PathList({ paths, empty }: { paths: string[]; empty: string }) {
  if (paths.length === 0) {
    return (
      <p className="flex items-center gap-2 text-sm text-green-700">
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {empty}
      </p>
    );
  }
  return (
    <ul className="max-h-80 space-y-1 overflow-y-auto rounded-lg border bg-muted/40 p-3 text-xs">
      {paths.map((p) => (
        <li key={p} className="break-all font-mono">
          {p}
        </li>
      ))}
    </ul>
  );
}

export default function LibraryPage() {
  const report = buildLibraryReport();
  const subjectCount = report.collections.reduce((s, c) => s + c.subjects.length, 0);
  const thin = report.collections
    .flatMap((c) => c.subjects.map((s) => ({ ...s, collection: c.label })))
    .filter((s) => s.files <= 2)
    .sort((a, b) => a.files - b.files);
  const hasDuplicateALevel =
    report.collections.some((c) => c.key === 'gce/alevel') && report.collections.some((c) => c.key === 'gce/A-Level');
  const maxFiles = Math.max(1, ...report.collections.map((c) => c.files));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Content Library"
        description={`Health report of the past-question PDFs. Generated ${new Date(report.generatedAt).toLocaleString('en-GB')} (updates on every deploy).`}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="PDF papers" value={report.totalFiles.toLocaleString('en-US')} icon={FileText} />
        <StatCard label="Collections / subjects" value={`${report.collections.length} / ${subjectCount}`} icon={FolderTree} tone="violet" />
        <StatCard label="Total size" value={formatSize(report.totalSize)} icon={HardDrive} tone="slate" />
        <StatCard
          label="Link problems"
          value={report.broken.length}
          hint={`${report.unlisted.length} file(s) not shown to students`}
          icon={Link2Off}
          tone={report.broken.length ? 'rose' : 'green'}
        />
      </div>

      {hasDuplicateALevel && (
        <div className="flex gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            GCE A Level papers are split across two folders, <code>gce/alevel</code> and <code>gce/A-Level</code>. Consider
            merging them into one folder and updating the paper list so future uploads go to the same place.
          </p>
        </div>
      )}

      <Panel title="Collections" description="Number of papers, subjects and years covered in each folder.">
        <div className="space-y-4">
          {report.collections.map((c) => (
            <details key={c.key} className="group rounded-xl border p-4 open:bg-muted/30">
              <summary className="flex cursor-pointer list-none flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="font-semibold">{c.label}</p>
                  <p className="text-xs text-muted-foreground">
                    <code>{c.key}</code> · {c.subjects.length} {c.subjects.length === 1 ? "subject" : "subjects"} · {formatSize(c.size)}
                    {c.minYear && ` · ${c.minYear}–${c.maxYear}`}
                  </p>
                </div>
                <div className="flex items-center gap-3 sm:w-64">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${(c.files / maxFiles) * 100}%` }} />
                  </div>
                  <span className="w-16 text-right text-sm font-semibold tabular-nums">{c.files} PDFs</span>
                </div>
              </summary>
              <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {c.subjects.map((s) => (
                  <div key={s.name} className="rounded-lg border bg-card p-3">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{s.name}</p>
                      <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
                        {s.files}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {s.years.length ? `Years: ${s.years.join(', ')}` : 'No year in file names'}
                    </p>
                  </div>
                ))}
              </div>
            </details>
          ))}
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel
          title="Broken links"
          description="Papers listed on the student dashboard whose PDF file is missing. Students get an error when they open these."
        >
          <PathList paths={report.broken} empty="Every listed paper has a matching file." />
        </Panel>
        <Panel
          title="Files not shown to students"
          description="PDFs on the server that are not in any dashboard paper list, so students cannot find them."
        >
          <PathList paths={report.unlisted} empty="Every file is listed on the dashboard." />
        </Panel>
      </div>

      <Panel title="Thin coverage" description="Subjects with two papers or fewer – good candidates for new uploads.">
        {thin.length === 0 ? (
          <p className="text-sm text-muted-foreground">Every subject has at least three papers.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {thin.map((s) => (
              <span key={`${s.collection}-${s.name}`} className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
                <FileQuestion className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
                {s.name} <span className="text-muted-foreground">· {s.collection} · {s.files}</span>
              </span>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
