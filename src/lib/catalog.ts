import fs from 'node:fs';
import path from 'node:path';

/**
 * The past-question catalogue, built at build time from the folders in public/documents.
 *
 * Folder convention (a new paper only needs to be dropped in the right folder):
 *   gce/o-level/<subject>/<year>-paper-<n>.pdf
 *   gce/a-level/<subject>/<year>-paper-<n>.pdf
 *   gce/results/<year>-<gce-ordinary-level|gce-advanced-level|tvee-intermediate-level|tvee-advanced-level>.pdf
 *   francophone/<bac|probatoire|bepc>/<matiere>/<year>[-serie-<x>][-sujet-<n>][-compilation].pdf
 *   ub/<section>/<subject>/<year>[-<description>].pdf          (University of Buea)
 *   uba/<section>/<subject>/<year>[-<description>].pdf         (University of Bamenda)
 *   shared/<section>/<subject>/<year>[-<description>].pdf      (shown on every university that has <section>)
 */

const DOCS_ROOT = path.join(process.cwd(), 'public', 'documents');

export type Paper = {
  id: string;
  url: string;
  /** Top-level grouping used for filters: O-Level, A-Level, BAC, Probatoire, BEPC, or a university section. */
  group: string;
  subject: string;
  year: string;
  /** Short description of this paper within its subject and year, e.g. "Paper 2" or "Série C – Sujet 1". */
  label: string;
  title: string;
  /** Sort key within a subject and year. */
  order: string;
  size: number;
};

export const GCE_SUBJECTS: Record<string, string> = {
  'accounting': 'Accounting',
  'additional-mathematics': 'Additional Mathematics',
  'biology': 'Biology',
  'chemistry': 'Chemistry',
  'citizenship-education': 'Citizenship Education',
  'commerce': 'Commerce',
  'computer-science': 'Computer Science',
  'economics': 'Economics',
  'english-language': 'English Language',
  'food-science-and-nutrition': 'Food Science and Nutrition',
  'french': 'French',
  'further-mathematics': 'Further Mathematics',
  'geography': 'Geography',
  'geology': 'Geology',
  'history': 'History',
  'information-and-communication-technology': 'Information and Communication Technology (ICT)',
  'literature-in-english': 'Literature in English',
  'logic': 'Logic',
  'mathematics': 'Mathematics',
  'philosophy': 'Philosophy',
  'physics': 'Physics',
  'pure-mathematics-with-mechanics': 'Pure Mathematics with Mechanics',
  'pure-mathematics-with-statistics': 'Pure Mathematics with Statistics',
  'religious-studies': 'Religious Studies',
  'special-bilingual-french': 'Special Bilingual French',
};

export const FRANCOPHONE_SUBJECTS: Record<string, string> = {
  'allemand': 'Allemand',
  'anglais': 'Anglais',
  'chimie': 'Chimie',
  'langue-francaise': 'Langue française',
  'litterature': 'Littérature',
  'mathematiques': 'Mathématiques',
  'philosophie': 'Philosophie',
  'physique': 'Physique',
  'svt': 'SVT (Sciences de la Vie et de la Terre)',
};

const FRANCOPHONE_EXAMS: Record<string, string> = { bac: 'BAC', probatoire: 'Probatoire', bepc: 'BEPC' };

export const RESULT_KINDS: Record<string, string> = {
  'gce-ordinary-level': 'GCE Ordinary Level',
  'gce-advanced-level': 'GCE Advanced Level',
  'tvee-intermediate-level': 'Technical (TVEE) Intermediate Level',
  'tvee-advanced-level': 'Technical (TVEE) Advanced Level',
};

const UNIVERSITY_SUBJECTS: Record<string, string> = {
  'mathematics': 'Mathematics',
  'physics': 'Physics',
  'practice-questions': 'Practice questions',
  'official-notices': 'Official notices',
};

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    return e.isDirectory() ? walk(full) : [full];
  });
}

const SMALL_WORDS = new Set(['and', 'of', 'the', 'for', 'in', 'with']);

function titleCase(slug: string) {
  return slug
    .split('-')
    .map((w, i) => (i > 0 && SMALL_WORDS.has(w) ? w : w[0].toUpperCase() + w.slice(1)))
    .join(' ');
}

function name(map: Record<string, string>, slug: string) {
  return map[slug] ?? titleCase(slug);
}

/** Every PDF in a folder of public/documents, as [path segments below that folder, url, size]. */
function pdfs(folder: string): { parts: string[]; url: string; size: number }[] {
  return walk(path.join(DOCS_ROOT, folder))
    .filter((f) => f.toLowerCase().endsWith('.pdf'))
    .map((full) => {
      const rel = path.relative(DOCS_ROOT, full).split(path.sep);
      return { parts: rel.slice(folder.split('/').length), url: `/documents/${rel.join('/')}`, size: fs.statSync(full).size };
    })
    .sort((a, b) => a.url.localeCompare(b.url));
}

function idOf(url: string) {
  return url.replace(/^\/documents\//, '').replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase();
}

/* ------------------------------------------------------------------ GCE */

export function gcePapers(): Paper[] {
  const out: Paper[] = [];
  for (const [folder, group] of [
    ['gce/o-level', 'O-Level'],
    ['gce/a-level', 'A-Level'],
  ] as const) {
    for (const f of pdfs(folder)) {
      const [subjectSlug, file] = f.parts;
      const m = file.match(/^(\d{4})-paper-(\d+)\.pdf$/i);
      if (!m) continue;
      const subject = name(GCE_SUBJECTS, subjectSlug);
      out.push({
        id: idOf(f.url),
        url: f.url,
        group,
        subject,
        year: m[1],
        label: `Paper ${m[2]}`,
        title: `${subject} Paper ${m[2]} (${m[1]})`,
        order: m[2],
        size: f.size,
      });
    }
  }
  return out;
}

export function gceResults(): Paper[] {
  return pdfs('gce/results').flatMap((f) => {
    const m = f.parts[0].match(/^(\d{4})-(.+)\.pdf$/i);
    if (!m) return [];
    const kind = name(RESULT_KINDS, m[2]);
    return [{
      id: idOf(f.url),
      url: f.url,
      group: kind,
      subject: kind,
      year: m[1],
      label: `${m[1]} results`,
      title: `${m[1]} ${kind} results`,
      order: Object.keys(RESULT_KINDS).indexOf(m[2]).toString(),
      size: f.size,
    }];
  });
}

/* ------------------------------------------------------------------ Francophone */

function serieLabel(slug: string) {
  // c-d-ti-e -> C, D, TI, E ; a-abi -> A-ABI ; d-ti -> D-TI
  const parts = slug.toUpperCase().split('-');
  if (slug === 'a-abi' || slug === 'd-ti' || slug === 'c-ti') return parts.join('-');
  return parts.join(', ');
}

export function francophonePapers(): Paper[] {
  return pdfs('francophone').flatMap((f) => {
    const [examSlug, subjectSlug, file] = f.parts;
    const m = file.match(/^(\d{4}(?:-\d{4})?)(?:-serie-([a-z-]+?))?(?:-sujet-(\d+))?(-compilation)?\.pdf$/i);
    if (!m || !file) return [];
    const [, year, serie, sujet, compilation] = m;
    const exam = FRANCOPHONE_EXAMS[examSlug] ?? examSlug.toUpperCase();
    const subject = name(FRANCOPHONE_SUBJECTS, subjectSlug);
    const short = subject.replace(/ \(.*\)$/, '');
    const bits = [serie && `Série ${serieLabel(serie)}`, sujet && `Sujet ${sujet}`, compilation && 'Recueil'].filter(Boolean);
    const label = bits.length ? bits.join(' – ') : 'Épreuve';
    return [{
      id: idOf(f.url),
      url: f.url,
      group: exam,
      subject,
      year,
      label,
      title: `${short} ${exam} ${year}${bits.length ? ` – ${bits.join(' – ')}` : ''}`,
      order: `${serie ?? ''}-${sujet ?? ''}`,
      size: f.size,
    }];
  });
}

/* ------------------------------------------------------------------ Universities */

export type UniversitySection = {
  slug: string;
  title: string;
  description: string;
  papers: Paper[];
};

export type UniversityKey = 'ub' | 'uba';

/** The sections each university page shows, in order. Sections without papers are hidden. */
const UNIVERSITY_SECTIONS: Record<UniversityKey, { slug: string; title: string; description: string }[]> = {
  ub: [
    {
      slug: 'fet-engineering-entrance',
      title: 'Faculty of Engineering and Technology (FET) – Entrance examination',
      description: 'Past papers from the FET entrance examination, which tests Mathematics and Physics.',
    },
    {
      slug: 'health-sciences-entrance',
      title: 'Faculty of Health Sciences (FHS) – Medicine, Nursing and Medical Laboratory Science entrance',
      description: 'Practice material for the health sciences entrance examination.',
    },
  ],
  uba: [
    {
      slug: 'health-sciences-entrance',
      title: 'Faculty of Health Sciences (FHS) – Medicine, Nursing and Midwifery entrance',
      description: 'Practice material for the health sciences entrance examination.',
    },
    {
      slug: 'enspb-entrance',
      title: 'National Higher Polytechnic School Bamenda (ENSPB, formerly NAHPI) – Entrance examination',
      description: 'Official notices from the Ministry of Higher Education (MINESUP) about the ENSPB entrance examination.',
    },
  ],
};

function universityPapers(folder: string, section: string): Paper[] {
  return pdfs(`${folder}/${section}`).flatMap((f) => {
    const [subjectSlug, file] = f.parts;
    if (!file) return [];
    const m = file.match(/^(\d{4}(?:-\d{4})?)(?:-(.+))?\.pdf$/i);
    if (!m) return [];
    const subject = name(UNIVERSITY_SUBJECTS, subjectSlug);
    const label = m[2] ? titleCase(m[2]) : `${subject} ${m[1]}`;
    return [{
      id: idOf(f.url),
      url: f.url,
      group: section,
      subject,
      year: m[1],
      label,
      title: m[2] ? `${label} (${m[1]})` : `${subject} (${m[1]})`,
      order: m[2] ?? '',
      size: f.size,
    }];
  });
}

export function universitySections(university: UniversityKey): UniversitySection[] {
  return UNIVERSITY_SECTIONS[university]
    .map((s) => ({
      ...s,
      papers: [...universityPapers(university, s.slug), ...universityPapers('shared', s.slug)],
    }))
    .filter((s) => s.papers.length > 0);
}

/* ------------------------------------------------------------------ Whole library */

export type CatalogCollection = { key: string; label: string; href: string; papers: Paper[] };

export function catalog(): CatalogCollection[] {
  const ub = universitySections('ub');
  const uba = universitySections('uba');
  return [
    { key: 'gce', label: 'GCE O and A Level', href: '/dashboard/gce', papers: gcePapers() },
    { key: 'results', label: 'GCE Results', href: '/dashboard/results', papers: gceResults() },
    { key: 'francophone', label: 'BAC, Probatoire and BEPC', href: '/dashboard/francophone', papers: francophonePapers() },
    {
      key: 'ub',
      label: 'University of Buea',
      href: '/dashboard/ub',
      papers: ub.flatMap((s) => s.papers.map((p) => ({ ...p, group: s.title }))),
    },
    {
      key: 'uba',
      label: 'University of Bamenda',
      href: '/dashboard/uba',
      papers: uba.flatMap((s) => s.papers.map((p) => ({ ...p, group: s.title }))),
    },
  ];
}

/** All PDF files under public/documents, as URLs. */
export function allDocumentUrls(): string[] {
  return pdfs('').map((f) => f.url);
}

/** A paper with the collection it belongs to, used by the paper viewer page. */
export type PaperEntry = Paper & {
  collection: string;
  collectionLabel: string;
  collectionHref: string;
  /** Where the paper sits, e.g. "GCE O-Level · Biology". */
  context: string;
  /** Free to download (results booklets). */
  free: boolean;
};

const FREE_COLLECTIONS = new Set(['results']);

export function paperEntries(): PaperEntry[] {
  const seen = new Set<string>();
  const out: PaperEntry[] = [];
  for (const c of catalog()) {
    for (const p of c.papers) {
      if (seen.has(p.id)) continue; // shared papers appear on both universities
      seen.add(p.id);
      const context =
        c.key === 'gce'
          ? `GCE ${p.group} · ${p.subject}`
          : c.key === 'francophone'
            ? `${p.group} · ${p.subject.replace(/ \(.*\)$/, '')}`
            : c.key === 'results'
              ? 'GCE Results'
              : `${c.label} · ${p.group.split(' – ')[0]}`;
      out.push({
        ...p,
        collection: c.key,
        collectionLabel: c.label,
        collectionHref: c.href,
        context,
        free: FREE_COLLECTIONS.has(c.key),
      });
    }
  }
  return out;
}
