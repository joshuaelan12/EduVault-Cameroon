#!/usr/bin/env python3
"""Generate TypeScript page files from docs_manifest.json"""
import json, re
from pathlib import Path

REPO = Path(r"C:\Users\Elangwe\Desktop\Cameroon Past Questions\EduVault-Cameroon")

with open(REPO / "docs_manifest.json", encoding="utf-8") as f:
    m = json.load(f)


def esc(s):
    return str(s).replace("\\", "\\\\").replace("'", "\\'").replace("\n", " ").replace("\r", "")


def doc_ts(d, level_field=True):
    lvl = d.get("level") or "O-Level"
    yr = d.get("year") or "Unknown"
    subj = esc(d.get("subject", ""))
    fp = d.get("filePath", "")
    tid = d.get("id", "")
    tt = esc(d.get("title", subj))
    if level_field:
        return (
            f"  {{ id: '{tid}', title: '{tt}', level: '{lvl}', "
            f"subject: '{subj}', year: '{yr}', filePath: '{fp}', examType: 'GCE' }},"
        )
    exam = esc(d.get("francoExamType", d.get("examType", "BAC")))
    return (
        f"  {{ id: '{tid}', title: '{tt}', subject: '{subj}', "
        f"year: '{yr}', examType: '{exam}', filePath: '{fp}' }},"
    )


# ── 1. GCE PAGE ──────────────────────────────────────────────────────────────
ol_subjs = sorted(set(d["subject"] for d in m["gce_olevel"]))
al_subjs = sorted(set(d["subject"] for d in m["gce_alevel"]))

ol_arr = "[\n" + ",\n".join(f"  '{s}'" for s in ol_subjs) + "\n]"
al_arr = "[\n" + ",\n".join(f"  '{s}'" for s in al_subjs) + "\n]"

docs_block = "\n".join(doc_ts(d) for d in m["gce_olevel"] + m["gce_alevel"])

gce_tsx = f"""'use client';

import {{ useState }} from 'react';
import {{
  Card, CardContent, CardDescription, CardHeader, CardTitle,
}} from '@/components/ui/card';
import {{
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
}} from '@/components/ui/select';
import {{ Button }} from '@/components/ui/button';
import {{ Download, Book, Calendar, Layers, Loader2 }} from 'lucide-react';
import {{ Separator }} from '@/components/ui/separator';
import {{ useToast }} from '@/hooks/use-toast';
import {{ Skeleton }} from '@/components/ui/skeleton';

const oLevelSubjects = {ol_arr};
const aLevelSubjects = {al_arr};
const availableYears = [
  '2025','2024','2023','2022','2021','2020','2019','2018','2017','2016','2015',
  '2014','2013','2012','2011','2010','2009','2008','2007','2006','2005','2004',
  '2003','2002','2001','2000','1999','1998','1997','1996','1995','1994','1993',
  '1992','1991','1990','1989','1988','1987','1986','1985','1984',
];

type Document = {{
  id: string;
  title: string;
  level: 'O-Level' | 'A-Level';
  subject: string;
  year: string;
  filePath: string;
  examType: 'GCE';
}};

const documents: Document[] = [
{docs_block}
];

export default function GcePage() {{
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);
  const {{ toast }} = useToast();
  const [documentsLoading] = useState(false);

  const subjects = selectedLevel === 'O-Level' ? oLevelSubjects : aLevelSubjects;

  const handleLevelChange = (value: string) => {{
    setSelectedLevel(value);
    setSelectedSubject(null);
  }};

  const filteredDocuments = documents.filter(doc =>
    (!selectedLevel || doc.level === selectedLevel) &&
    (!selectedSubject || doc.subject === selectedSubject) &&
    (!selectedYear || doc.year === selectedYear)
  );

  const handleDownload = async (doc: Document) => {{
    setDownloadingDocId(doc.id);
    try {{
      window.open(doc.filePath, '_blank');
    }} catch (error: any) {{
      console.error('Download error:', error);
      toast({{ variant: 'destructive', title: 'Download Failed',
        description: 'The file may not exist at the specified path.' }});
    }} finally {{
      setTimeout(() => setDownloadingDocId(null), 1000);
    }}
  }};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">GCE Past Questions</h1>
        <p className="text-muted-foreground">
          Filter and find the exact GCE past question papers you need for your studies.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Options</CardTitle>
          <CardDescription>Select a level, subject, and year to narrow down your search.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select onValueChange={{handleLevelChange}} value={{selectedLevel || ''}}>
              <SelectTrigger><SelectValue placeholder="Select Level (O/A)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="O-Level">O-Level</SelectItem>
                <SelectItem value="A-Level">A-Level</SelectItem>
              </SelectContent>
            </Select>
            <Select onValueChange={{setSelectedSubject}} value={{selectedSubject || ''}} disabled={{!selectedLevel}}>
              <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
              <SelectContent>
                {{subjects.map(s => <SelectItem key={{s}} value={{s}}>{{s}}</SelectItem>)}}
              </SelectContent>
            </Select>
            <Select onValueChange={{setSelectedYear}} value={{selectedYear || ''}}>
              <SelectTrigger><SelectValue placeholder="Select Year" /></SelectTrigger>
              <SelectContent>
                {{availableYears.map(y => <SelectItem key={{y}} value={{y}}>{{y}}</SelectItem>)}}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h2 className="text-2xl font-semibold mb-4">
          Available Documents{{filteredDocuments.length > 0 && ` (${{filteredDocuments.length}})`}}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {{documentsLoading ? (
            Array.from({{ length: 3 }}).map((_, i) => (
              <Card key={{i}}>
                <CardHeader><Skeleton className="h-5 w-3/4" /></CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
              </Card>
            ))
          ) : filteredDocuments.length > 0 ? (
            filteredDocuments.map(doc => (
              <Card key={{doc.id}} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">{{doc.title}}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Layers className="h-4 w-4" />{{doc.level}}</div>
                  <div className="flex items-center gap-2"><Book className="h-4 w-4" />{{doc.subject}}</div>
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />{{doc.year}}</div>
                </CardContent>
                <CardContent>
                  <Button className="w-full" onClick={{() => handleDownload(doc)}}
                    disabled={{downloadingDocId === doc.id}}>
                    {{downloadingDocId === doc.id
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Preparing...</>
                      : <><Download className="mr-2 h-4 w-4" />Download</>
                    }}
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <p>No documents match your filter criteria.</p>
              <p className="text-sm">Try adjusting your search or check back later.</p>
            </div>
          )}}
        </div>
      </div>
    </div>
  );
}}
"""

(REPO / "src/app/dashboard/gce/page.tsx").write_text(gce_tsx, encoding="utf-8")
print(f"GCE page written: {len(m['gce_olevel'])+len(m['gce_alevel'])} docs")


# ── 2. UB PAGE ───────────────────────────────────────────────────────────────
# Group UB entries by subject → build accordion
ub_by_subj: dict = {}
for d in m["ub"]:
    s = d["subject"]
    ub_by_subj.setdefault(s, []).append(d)

# Map subjects to faculty/dept
def ub_doc_ts(d):
    tid = d["id"]
    tt = esc(d["title"])
    yr = d.get("year", "Unknown")
    fp = d.get("filePath", "")
    return f"{{ id: '{tid}', title: '{tt}', year: '{yr}', filePath: '{fp}' }}"

fet_physics = [ub_doc_ts(d) for d in ub_by_subj.get("FET Engineering Entrance", [])
               if "phys" in d.get("title","").lower() or "phy" in d.get("filePath","").lower()]
fet_maths   = [ub_doc_ts(d) for d in ub_by_subj.get("FET Engineering Entrance", [])
               if "math" in d.get("title","").lower() or "maths" in d.get("filePath","").lower()]
# catch any that fall through neither
fet_other   = [ub_doc_ts(d) for d in ub_by_subj.get("FET Engineering Entrance", [])
               if d not in [dd for dd in m["ub"] if "phys" in dd.get("title","").lower() or "math" in dd.get("title","").lower()]]
fhs_docs    = [ub_doc_ts(d) for d in ub_by_subj.get("FHS Medicine Nursing MLS Entrance", [])]

def docs_arr(lst):
    if not lst:
        return "[]"
    inner = ",\n          ".join(lst)
    return f"[\n          {inner}\n        ]"

ub_tsx = f"""'use client';

import {{
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
}} from '@/components/ui/accordion';
import {{ Button }} from '@/components/ui/button';
import {{ Card, CardContent, CardHeader, CardTitle, CardDescription }} from '@/components/ui/card';
import {{ Download, Book, Calendar, Building, School }} from 'lucide-react';

type UbDoc = {{ id: string; title: string; year: string; filePath: string }};

const ubData = [
  {{
    school: 'Faculty of Engineering and Technology',
    icon: 'Building',
    departments: [
      {{
        name: 'Physics (FET Entrance)',
        documents: {docs_arr(fet_physics)} as UbDoc[],
      }},
      {{
        name: 'Mathematics (FET Entrance)',
        documents: {docs_arr(fet_maths)} as UbDoc[],
      }},
    ],
  }},
  {{
    school: 'Faculty of Health Sciences',
    icon: 'School',
    departments: [
      {{
        name: 'Medicine, Nursing & Medical Laboratory Sciences Entrance',
        documents: {docs_arr(fhs_docs)} as UbDoc[],
      }},
    ],
  }},
];

const iconMap: Record<string, React.ReactNode> = {{
  Building: <Building className="w-5 h-5 text-primary" />,
  School:   <School   className="w-5 h-5 text-primary" />,
}};

export default function UbPage() {{
  const handleDownload = (filePath: string) => {{
    window.open(filePath, '_blank');
  }};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">University of Buea</h1>
        <p className="text-muted-foreground">Browse past questions by faculty and department.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Faculties & Departments</CardTitle>
          <CardDescription>Expand a faculty to see its departments and available documents.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full space-y-2">
            {{ubData.map(faculty => (
              <AccordionItem key={{faculty.school}} value={{faculty.school}}
                className="border rounded-md bg-background/50">
                <AccordionTrigger className="p-4 text-lg font-semibold hover:no-underline">
                  <div className="flex items-center gap-3">
                    {{iconMap[faculty.icon]}}
                    {{faculty.school}}
                  </div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                  <Accordion type="multiple" className="space-y-2">
                    {{faculty.departments.map(dept => (
                      <AccordionItem key={{dept.name}} value={{dept.name}}
                        className="border rounded-md px-4">
                        <AccordionTrigger className="hover:no-underline">{{dept.name}}</AccordionTrigger>
                        <AccordionContent className="pt-2">
                          {{dept.documents.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {{dept.documents.map((doc: UbDoc) => (
                                <div key={{doc.id}}
                                  className="p-4 border rounded-lg flex justify-between items-center">
                                  <div className="space-y-1">
                                    <p className="font-semibold">{{doc.title}}</p>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />{{doc.year}}
                                      </span>
                                    </div>
                                  </div>
                                  <Button onClick={{() => handleDownload(doc.filePath)}}>
                                    <Download className="mr-2 h-4 w-4" />Download
                                  </Button>
                                </div>
                              ))}}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">
                              No documents available for this department yet.
                            </p>
                          )}}
                        </AccordionContent>
                      </AccordionItem>
                    ))}}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}}
"""

(REPO / "src/app/dashboard/ub/page.tsx").write_text(ub_tsx, encoding="utf-8")
print(f"UB page written: {len(m['ub'])} docs")


# ── 3. UBA PAGE ──────────────────────────────────────────────────────────────
uba_by_subj: dict = {}
for d in m["uba"]:
    uba_by_subj.setdefault(d["subject"], []).append(d)

def uba_doc_ts(d):
    return f"{{ id: '{d['id']}', title: '{esc(d['title'])}', year: '{d.get('year','Unknown')}', filePath: '{d.get('filePath','')}' }}"

fhs_uba = [uba_doc_ts(d) for d in uba_by_subj.get("FHS Medicine Nursing Midwifery Entrance", [])]
htttc_uba = [uba_doc_ts(d) for d in uba_by_subj.get("HTTTC ENSET Bambili Entrance", [])]

uba_tsx = f"""'use client';

import {{
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
}} from '@/components/ui/accordion';
import {{ Button }} from '@/components/ui/button';
import {{ Card, CardContent, CardHeader, CardTitle, CardDescription }} from '@/components/ui/card';
import {{ Download, Calendar, Building, Cog, Briefcase, BookCopy, Users, School, Landmark, Mic }} from 'lucide-react';

type UbaDoc = {{ id: string; title: string; year: string; filePath: string }};

const ubaData = [
  {{
    school: 'Faculty of Health Sciences (FHS)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Medicine', documents: [] as UbaDoc[] }},
      {{ name: 'Nursing & Midwifery Entrance', documents: {docs_arr(fhs_uba)} as UbaDoc[] }},
      {{ name: 'Midwifery', documents: [] as UbaDoc[] }},
      {{ name: 'Medical Laboratory Sciences', documents: [] as UbaDoc[] }},
      {{ name: 'Public Health', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Higher Technical Teacher Training College (HTTTC / ENSET Bambili)',
    icon: <Cog className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'ENSET Bambili Entrance', documents: {docs_arr(htttc_uba)} as UbaDoc[] }},
    ],
  }},
  {{
    school: 'College of Technology (COLTECH)',
    icon: <Cog className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Electrical and Electronic Engineering', documents: [] as UbaDoc[] }},
      {{ name: 'Mechanical Engineering', documents: [] as UbaDoc[] }},
      {{ name: 'Civil Engineering', documents: [] as UbaDoc[] }},
      {{ name: 'Computer Engineering', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Faculty of Science (FOS)',
    icon: <School className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Mathematics', documents: [] as UbaDoc[] }},
      {{ name: 'Physics', documents: [] as UbaDoc[] }},
      {{ name: 'Chemistry', documents: [] as UbaDoc[] }},
      {{ name: 'Computer Science', documents: [] as UbaDoc[] }},
      {{ name: 'Biological Sciences', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Faculty of Economics and Management Sciences (FEMS)',
    icon: <Briefcase className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Economics', documents: [] as UbaDoc[] }},
      {{ name: 'Management Sciences', documents: [] as UbaDoc[] }},
      {{ name: 'Accounting', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Faculty of Arts',
    icon: <BookCopy className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'English', documents: [] as UbaDoc[] }},
      {{ name: 'French', documents: [] as UbaDoc[] }},
      {{ name: 'History', documents: [] as UbaDoc[] }},
      {{ name: 'Geography', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Faculty of Education',
    icon: <Users className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Curriculum Studies and Teaching', documents: [] as UbaDoc[] }},
      {{ name: 'Educational Psychology', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Faculty of Law and Political Science (FLPS)',
    icon: <Landmark className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Private Law', documents: [] as UbaDoc[] }},
      {{ name: 'Public Law', documents: [] as UbaDoc[] }},
      {{ name: 'Political Science', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'Higher Teacher Training College (HTTC / ENS Bamenda)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Mathematics Education', documents: [] as UbaDoc[] }},
      {{ name: 'Physics Education', documents: [] as UbaDoc[] }},
      {{ name: 'Chemistry Education', documents: [] as UbaDoc[] }},
      {{ name: 'Biology Education', documents: [] as UbaDoc[] }},
    ],
  }},
  {{
    school: 'National Higher Polytechnic Institute (NAHPI)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      {{ name: 'Civil Engineering Technology', documents: [] as UbaDoc[] }},
      {{ name: 'Electrical Engineering Technology', documents: [] as UbaDoc[] }},
      {{ name: 'Mechanical Engineering Technology', documents: [] as UbaDoc[] }},
      {{ name: 'ICT', documents: [] as UbaDoc[] }},
    ],
  }},
];

export default function UbaPage() {{
  const handleDownload = (filePath: string) => window.open(filePath, '_blank');

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">University of Bamenda</h1>
        <p className="text-muted-foreground">Browse past questions by school and department.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Schools & Departments</CardTitle>
          <CardDescription>Expand a school to see its departments and available documents.</CardDescription>
        </CardHeader>
        <CardContent>
          <Accordion type="multiple" className="w-full space-y-2">
            {{ubaData.map(faculty => (
              <AccordionItem key={{faculty.school}} value={{faculty.school}}
                className="border rounded-md bg-background/50">
                <AccordionTrigger className="p-4 text-lg font-semibold hover:no-underline">
                  <div className="flex items-center gap-3">{{faculty.icon}}{{faculty.school}}</div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                  <Accordion type="multiple" className="space-y-2">
                    {{faculty.departments.map(dept => (
                      <AccordionItem key={{dept.name}} value={{dept.name}}
                        className="border rounded-md px-4">
                        <AccordionTrigger className="hover:no-underline">{{dept.name}}</AccordionTrigger>
                        <AccordionContent className="pt-2">
                          {{dept.documents.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {{dept.documents.map((doc: UbaDoc) => (
                                <div key={{doc.id}}
                                  className="p-4 border rounded-lg flex justify-between items-center">
                                  <div className="space-y-1">
                                    <p className="font-semibold">{{doc.title}}</p>
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                      <Calendar className="h-3 w-3" />{{doc.year}}
                                    </span>
                                  </div>
                                  <Button onClick={{() => handleDownload(doc.filePath)}}>
                                    <Download className="mr-2 h-4 w-4" />Download
                                  </Button>
                                </div>
                              ))}}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">
                              No documents available for this department yet.
                            </p>
                          )}}
                        </AccordionContent>
                      </AccordionItem>
                    ))}}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}}
"""

(REPO / "src/app/dashboard/uba/page.tsx").write_text(uba_tsx, encoding="utf-8")
print(f"UBA page written: {len(m['uba'])} docs")


# ── 4. FRANCOPHONE PAGE ──────────────────────────────────────────────────────
fr_subjs = sorted(set(d["subject"] for d in m["francophone"]))
fr_exam_types = sorted(set(d.get("francoExamType", "BAC") for d in m["francophone"]))
fr_docs_block = "\n".join(doc_ts(d, level_field=False) for d in m["francophone"])

fr_tsx = f"""'use client';

import {{ useState }} from 'react';
import {{
  Card, CardContent, CardDescription, CardHeader, CardTitle,
}} from '@/components/ui/card';
import {{
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
}} from '@/components/ui/select';
import {{ Button }} from '@/components/ui/button';
import {{ Download, Book, Calendar, Loader2 }} from 'lucide-react';
import {{ Separator }} from '@/components/ui/separator';
import {{ useToast }} from '@/hooks/use-toast';

type FrancoDoc = {{
  id: string;
  title: string;
  subject: string;
  year: string;
  examType: 'BAC' | 'Probatoire' | 'BEPC';
  filePath: string;
}};

const francoDocuments: FrancoDoc[] = [
{fr_docs_block}
];

const allSubjects = {repr(fr_subjs)};
const examTypes = ['BAC', 'Probatoire', 'BEPC'];

export default function FrancophonePage() {{
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const {{ toast }} = useToast();

  const years = [...new Set(francoDocuments.map(d => d.year))].sort((a,b)=>b.localeCompare(a));

  const filtered = francoDocuments.filter(d =>
    (!selectedExam    || d.examType === selectedExam) &&
    (!selectedSubject || d.subject  === selectedSubject) &&
    (!selectedYear    || d.year     === selectedYear)
  );

  const handleDownload = async (doc: FrancoDoc) => {{
    setDownloadingId(doc.id);
    try {{
      window.open(doc.filePath, '_blank');
    }} catch (e: any) {{
      toast({{ variant: 'destructive', title: 'Download Failed',
        description: 'The file may not exist at the specified path.' }});
    }} finally {{
      setTimeout(() => setDownloadingId(null), 1000);
    }}
  }};

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Francophone BAC Past Questions</h1>
        <p className="text-muted-foreground">
          BAC, Probatoire and BEPC past papers for Cameroon francophone students.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Filter Options</CardTitle>
          <CardDescription>Filter by exam type, subject and year.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select onValueChange={{setSelectedExam}} value={{selectedExam || ''}}>
              <SelectTrigger><SelectValue placeholder="Exam Type" /></SelectTrigger>
              <SelectContent>
                {{examTypes.map(e => <SelectItem key={{e}} value={{e}}>{{e}}</SelectItem>)}}
              </SelectContent>
            </Select>
            <Select onValueChange={{setSelectedSubject}} value={{selectedSubject || ''}}>
              <SelectTrigger><SelectValue placeholder="Subject" /></SelectTrigger>
              <SelectContent>
                {{allSubjects.map(s => <SelectItem key={{s}} value={{s}}>{{s}}</SelectItem>)}}
              </SelectContent>
            </Select>
            <Select onValueChange={{setSelectedYear}} value={{selectedYear || ''}}>
              <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                {{years.map(y => <SelectItem key={{y}} value={{y}}>{{y}}</SelectItem>)}}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={{() => {{
              setSelectedExam(null); setSelectedSubject(null); setSelectedYear(null);
            }}}}>Clear Filters</Button>
            <span className="text-sm text-muted-foreground self-center">
              {{filtered.length}} of {{francoDocuments.length}} papers
            </span>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {{filtered.length > 0 ? filtered.map(doc => (
          <Card key={{doc.id}} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base leading-tight">{{doc.title}}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Book className="h-4 w-4" />{{doc.examType}}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />{{doc.year}}</div>
            </CardContent>
            <CardContent>
              <Button className="w-full" onClick={{() => handleDownload(doc)}}
                disabled={{downloadingId === doc.id}}>
                {{downloadingId === doc.id
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Preparing...</>
                  : <><Download className="mr-2 h-4 w-4" />Download</>
                }}
              </Button>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <p>No documents match your filter criteria.</p>
          </div>
        )}}
      </div>
    </div>
  );
}}
"""

franco_dir = REPO / "src/app/dashboard/francophone"
franco_dir.mkdir(exist_ok=True)
(franco_dir / "page.tsx").write_text(fr_tsx, encoding="utf-8")
print(f"Francophone page written: {len(m['francophone'])} docs")


# ── 5. LAYOUT – add Francophone nav item ─────────────────────────────────────
layout_path = REPO / "src/app/dashboard/layout.tsx"
layout = layout_path.read_text(encoding="utf-8")

# Add BookMarked to lucide import
layout = re.sub(
    r"(import \{[^}]*)(GraduationCap[^}]*)\} from 'lucide-react';",
    lambda mo: mo.group(0).replace("GraduationCap", "BookMarked, GraduationCap"),
    layout,
)

# Insert nav item after GCE menu item (before UBA item)
new_item = """            <SidebarMenuItem>
              <SidebarMenuButton href="/dashboard/francophone" asChild>
                <Link href="/dashboard/francophone">
                  <BookMarked />
                  Francophone BAC
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            """
layout = layout.replace(
    """            <SidebarMenuItem>
              <SidebarMenuButton href="/dashboard/uba" asChild>""",
    new_item + """            <SidebarMenuItem>
              <SidebarMenuButton href="/dashboard/uba" asChild>""",
)
layout_path.write_text(layout, encoding="utf-8")
print("Layout updated with Francophone nav item")

print("\nAll done.")
