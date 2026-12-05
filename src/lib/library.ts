import fs from 'node:fs';
import path from 'node:path';

// Builds a report of the past-question library at build time by reading the
// PDF files in public/documents and the paper lists used by the student dashboard.

const DOCS_ROOT = path.join(process.cwd(), 'public', 'documents');
const DASHBOARD_ROOT = path.join(process.cwd(), 'src', 'app', 'dashboard');

export type LibraryFile = { url: string; collection: string; subject: string; year: string | null; size: number };

export type CollectionReport = {
  key: string;
  label: string;
  files: number;
  size: number;
  subjects: { name: string; files: number; years: string[] }[];
  minYear: string | null;
  maxYear: string | null;
};

export type LibraryReport = {
  totalFiles: number;
  totalSize: number;
  collections: CollectionReport[];
  listedOnDashboard: number;
  broken: string[];
  unlisted: string[];
  generatedAt: string;
};

const LABELS: Record<string, string> = {
  'gce/olevel': 'GCE O Level',
  'gce/alevel': 'GCE A Level (alevel folder)',
  'gce/A-Level': 'GCE A Level (A-Level folder)',
  'francophone/francophone': 'Francophone (BAC, Probatoire, BEPC)',
};

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

function parseYear(name: string): string | null {
  const m = name.match(/(?:^|[^0-9])((?:19[89]|20[0-3])\d)(?![0-9])/);
  return m ? m[1] : null;
}

function listedPaths(): string[] {
  const out: string[] = [];
  for (const file of walk(DASHBOARD_ROOT).filter((f) => f.endsWith('.tsx'))) {
    const src = fs.readFileSync(file, 'utf8');
    for (const m of src.matchAll(/filePath:\s*'([^']+)'/g)) out.push(m[1]);
    for (const m of src.matchAll(/filePath:\s*"([^"]+)"/g)) out.push(m[1]);
  }
  return out;
}

export function buildLibraryReport(): LibraryReport {
  const files: LibraryFile[] = walk(DOCS_ROOT)
    .filter((f) => f.toLowerCase().endsWith('.pdf'))
    .map((full) => {
      const rel = path.relative(DOCS_ROOT, full).split(path.sep);
      const collection = rel.slice(0, 2).join('/');
      const subject = rel.length >= 4 ? rel[2] : 'General';
      return {
        url: `/documents/${rel.join('/')}`,
        collection,
        subject,
        year: parseYear(rel[rel.length - 1]) ?? parseYear(rel.slice(2).join("/")),
        size: fs.statSync(full).size,
      };
    });

  const byCollection = new Map<string, LibraryFile[]>();
  for (const f of files) byCollection.set(f.collection, [...(byCollection.get(f.collection) ?? []), f]);

  const collections: CollectionReport[] = [...byCollection.entries()]
    .map(([key, list]) => {
      const subjects = new Map<string, LibraryFile[]>();
      for (const f of list) subjects.set(f.subject, [...(subjects.get(f.subject) ?? []), f]);
      const years = list.map((f) => f.year).filter((y): y is string => Boolean(y)).sort();
      const [top, rest] = key.split('/');
      return {
        key,
        label: LABELS[key] ?? `${top.toUpperCase()} – ${rest}`,
        files: list.length,
        size: list.reduce((s, f) => s + f.size, 0),
        subjects: [...subjects.entries()]
          .map(([name, sf]) => ({
            name,
            files: sf.length,
            years: [...new Set(sf.map((f) => f.year).filter((y): y is string => Boolean(y)))].sort(),
          }))
          .sort((a, b) => b.files - a.files),
        minYear: years[0] ?? null,
        maxYear: years[years.length - 1] ?? null,
      };
    })
    .sort((a, b) => b.files - a.files);

  const listed = listedPaths();
  const listedSet = new Set(listed);
  const fileSet = new Set(files.map((f) => f.url));

  return {
    totalFiles: files.length,
    totalSize: files.reduce((s, f) => s + f.size, 0),
    collections,
    listedOnDashboard: listedSet.size,
    broken: [...listedSet].filter((p) => !fileSet.has(p)).sort(),
    unlisted: [...fileSet].filter((p) => !listedSet.has(p)).sort(),
    generatedAt: new Date().toISOString(),
  };
}
