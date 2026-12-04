'use client';

import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, Calendar, Building, Cog, Briefcase, BookCopy, Users, School, Landmark, Mic } from 'lucide-react';

type UbaDoc = { id: string; title: string; year: string; filePath: string };

const ubaData = [
  {
    school: 'Faculty of Health Sciences (FHS)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Medicine', documents: [] as UbaDoc[] },
      { name: 'Nursing & Midwifery Entrance', documents: [
          { id: 'uba-fhs-medicine-nursing-midwifery-entr-Unknown-p1', title: 'continuous Assessment', year: 'Unknown', filePath: '/documents/uba/FHS Medicine Nursing Midwifery Entrance/continuous Assessment.pdf' }
        ] as UbaDoc[] },
      { name: 'Midwifery', documents: [] as UbaDoc[] },
      { name: 'Medical Laboratory Sciences', documents: [] as UbaDoc[] },
      { name: 'Public Health', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Higher Technical Teacher Training College (HTTTC / ENSET Bambili)',
    icon: <Cog className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'ENSET Bambili Entrance', documents: [
          { id: 'uba-htttc-enset-bambili-entrance-Unknown-p1', title: 'Decision N 1826049 MINESUP SG DAUQ SDEAC', year: 'Unknown', filePath: '/documents/uba/HTTTC ENSET Bambili Entrance/Decision N 1826049 MINESUP SG DAUQ SDEAC - CONCOURS ENSPD Bamenda Year 1 POLTECH BDA BAC.pdf' },
          { id: 'uba-htttc-enset-bambili-entrance-Unknown-p1-2', title: 'N 18260250 MINESUP SG DAUQ SDEAC', year: 'Unknown', filePath: '/documents/uba/HTTTC ENSET Bambili Entrance/N 18260250 MINESUP SG DAUQ SDEAC - ENTRANCE ENSPB-BAMENDA-niveau-3-et-4.pdf' }
        ] as UbaDoc[] },
    ],
  },
  {
    school: 'College of Technology (COLTECH)',
    icon: <Cog className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Electrical and Electronic Engineering', documents: [] as UbaDoc[] },
      { name: 'Mechanical Engineering', documents: [] as UbaDoc[] },
      { name: 'Civil Engineering', documents: [] as UbaDoc[] },
      { name: 'Computer Engineering', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Faculty of Science (FOS)',
    icon: <School className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Mathematics', documents: [] as UbaDoc[] },
      { name: 'Physics', documents: [] as UbaDoc[] },
      { name: 'Chemistry', documents: [] as UbaDoc[] },
      { name: 'Computer Science', documents: [] as UbaDoc[] },
      { name: 'Biological Sciences', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Faculty of Economics and Management Sciences (FEMS)',
    icon: <Briefcase className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Economics', documents: [] as UbaDoc[] },
      { name: 'Management Sciences', documents: [] as UbaDoc[] },
      { name: 'Accounting', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Faculty of Arts',
    icon: <BookCopy className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'English', documents: [] as UbaDoc[] },
      { name: 'French', documents: [] as UbaDoc[] },
      { name: 'History', documents: [] as UbaDoc[] },
      { name: 'Geography', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Faculty of Education',
    icon: <Users className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Curriculum Studies and Teaching', documents: [] as UbaDoc[] },
      { name: 'Educational Psychology', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Faculty of Law and Political Science (FLPS)',
    icon: <Landmark className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Private Law', documents: [] as UbaDoc[] },
      { name: 'Public Law', documents: [] as UbaDoc[] },
      { name: 'Political Science', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'Higher Teacher Training College (HTTC / ENS Bamenda)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Mathematics Education', documents: [] as UbaDoc[] },
      { name: 'Physics Education', documents: [] as UbaDoc[] },
      { name: 'Chemistry Education', documents: [] as UbaDoc[] },
      { name: 'Biology Education', documents: [] as UbaDoc[] },
    ],
  },
  {
    school: 'National Higher Polytechnic Institute (NAHPI)',
    icon: <Building className="w-5 h-5 text-primary" />,
    departments: [
      { name: 'Civil Engineering Technology', documents: [] as UbaDoc[] },
      { name: 'Electrical Engineering Technology', documents: [] as UbaDoc[] },
      { name: 'Mechanical Engineering Technology', documents: [] as UbaDoc[] },
      { name: 'ICT', documents: [] as UbaDoc[] },
    ],
  },
];

export default function UbaPage() {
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
            {ubaData.map(faculty => (
              <AccordionItem key={faculty.school} value={faculty.school}
                className="border rounded-md bg-background/50">
                <AccordionTrigger className="p-4 text-lg font-semibold hover:no-underline">
                  <div className="flex items-center gap-3">{faculty.icon}{faculty.school}</div>
                </AccordionTrigger>
                <AccordionContent className="p-4 pt-0">
                  <Accordion type="multiple" className="space-y-2">
                    {faculty.departments.map(dept => (
                      <AccordionItem key={dept.name} value={dept.name}
                        className="border rounded-md px-4">
                        <AccordionTrigger className="hover:no-underline">{dept.name}</AccordionTrigger>
                        <AccordionContent className="pt-2">
                          {dept.documents.length > 0 ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {dept.documents.map((doc: UbaDoc) => (
                                <div key={doc.id}
                                  className="p-4 border rounded-lg flex justify-between items-center">
                                  <div className="space-y-1">
                                    <p className="font-semibold">{doc.title}</p>
                                    <span className="flex items-center gap-1 text-sm text-muted-foreground">
                                      <Calendar className="h-3 w-3" />{doc.year}
                                    </span>
                                  </div>
                                  <Button onClick={() => handleDownload(doc.filePath)}>
                                    <Download className="mr-2 h-4 w-4" />Download
                                  </Button>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground text-center py-4">
                              No documents available for this department yet.
                            </p>
                          )}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
