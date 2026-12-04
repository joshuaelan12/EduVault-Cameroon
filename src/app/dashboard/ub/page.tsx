'use client';

import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, Book, Calendar, Building, School } from 'lucide-react';

type UbDoc = { id: string; title: string; year: string; filePath: string };

const ubData = [
  {
    school: 'Faculty of Engineering and Technology',
    icon: 'Building',
    departments: [
      {
        name: 'Physics (FET Entrance)',
        documents: [
          { id: 'ub-fet-engineering-entrance-Unknown-p1-2', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 01 FET Physics 2016.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-4', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 02 FET Physics 2017.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-6', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 03 FET Physics 2018.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-7', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 03 FET Physics 2019.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-8', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 04 FET Physics 2020.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-12', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 01 FET Physics 2016.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-14', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 02 FET Physics 2017.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-16', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 03 FET Physics 2018.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-17', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 03 FET Physics 2019.pdf' },
          { id: 'ub-fet-engineering-entrance-Unknown-p1-18', title: 'FET Engineering Entrance Paper 1 Unknown', year: 'Unknown', filePath: '/documents/ub/FET Engineering Entrance/Download - 04 FET Physics 2020.pdf' }
        ] as UbDoc[],
      },
      {
        name: 'Mathematics (FET Entrance)',
        documents: [] as UbDoc[],
      },
    ],
  },
  {
    school: 'Faculty of Health Sciences',
    icon: 'School',
    departments: [
      {
        name: 'Medicine, Nursing & Medical Laboratory Sciences Entrance',
        documents: [
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2024-p1', title: '2024 Advanced Level General Results', year: '2024', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/2024 Advanced Level General Results PDF - 2024-GCE-Advanced-Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2024-p1-2', title: '2024 Ordinary Level General Results', year: '2024', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/2024 Ordinary Level General Results PDF - 2024-GCE-Ordinary-Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2025-p1', title: '2025 Advanced Level General Results', year: '2025', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/2025 Advanced Level General Results PDF - 2025-GCE-AL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2023-p1', title: 'A-Level Results 2023', year: '2023', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/A-Level Results 2023 - 2023-GCE-AL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-Unknown-p1', title: 'continuous Assessment', year: 'Unknown', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/continuous Assessment.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2021-p1', title: 'GCE 2021 Advanced Level General Result', year: '2021', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/Download GCE 2021 Advanced Level General Result - 2021 GCE Advanced Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2021-p1-2', title: 'GCE 2021 Advanced Level Technical Commercial Results', year: '2021', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/Download GCE 2021 Advanced Level Technical Commercial Results - 2021 TVEE Advanced Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2020-p1', title: 'GCE 2020 Advanced Level General Results', year: '2020', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2020 Advanced Level General Results - 2020-GCE-A-Level-Results-general-dreampointech.com.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2020-p1-2', title: 'GCE 2020 Advanced Level Technical', year: '2020', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2020 Advanced Level Technical - 2020-GCE-A-Level-Results-technical-dreampointech.com.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2020-p1-3', title: 'GCE 2020 Ordinary Level Technical Results', year: '2020', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2020 Ordinary Level Technical Results - 2020-GCE-O-Level-Results-technicaldreampointech.com.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2021-p1-3', title: 'GCE 2021 Ordinary Level General Results', year: '2021', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2021 Ordinary Level General Results - 2021 GCE Ordinary Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2022-p1', title: 'GCE 2022 Advanced Level General Results', year: '2022', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2022 Advanced Level General Results - 2022-GCE-Advanced-Level-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2022-p1-2', title: 'GCE 2022 Ordinary Level General Results', year: '2022', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2022 Ordinary Level General Results - 2022-GCE-Ordinary-Level-Results-.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2023-p1-2', title: 'GCE 2023 Ordinary Level and Advanced Level General Results', year: '2023', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2023 Ordinary Level and Advanced Level General Results PDF - 2023-GCE-OL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2025-p1-2', title: 'GCE 2025 Advanced Level Technical Commercial Results', year: '2025', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2025 Advanced Level Technical Commercial Results PDF - 2025-TVEE-AL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2025-p1-3', title: 'GCE 2025 Ordinary Level General Results', year: '2025', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2025 Ordinary Level General Results - 2025-GCE-OL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2025-p1-4', title: 'GCE 2025 Ordinary Level Technical Commercial Results', year: '2025', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2025 Ordinary Level Technical Commercial Results - 2025-TVEE-IL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2026-p1', title: 'GCE 2026 Advanced Level General Results', year: '2026', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2026 Advanced Level General Results - 2026-GCE-AL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2026-p1-2', title: 'GCE 2026 Ordinary Level General', year: '2026', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2026 Ordinary Level General - 2026-GCE-OL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-2026-p1-3', title: 'GCE 2026 Ordinary Level Technical Commercial Results', year: '2026', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/GCE 2026 Ordinary Level Technical Commercial Results - 2026-TVEE-IL-Results.pdf' },
          { id: 'ub-fhs-medicine-nursing-mls-entrance-Unknown-p1-2', title: 'continuous Assessment', year: 'Unknown', filePath: '/documents/ub/FHS Medicine Nursing MLS Entrance/continuous Assessment.pdf' }
        ] as UbDoc[],
      },
    ],
  },
];

const iconMap: Record<string, React.ReactNode> = {
  Building: <Building className="w-5 h-5 text-primary" />,
  School:   <School   className="w-5 h-5 text-primary" />,
};

export default function UbPage() {
  const handleDownload = (filePath: string) => {
    window.open(filePath, '_blank');
  };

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
            {ubData.map(faculty => (
              <AccordionItem key={faculty.school} value={faculty.school}
                className="border rounded-md bg-background/50">
                <AccordionTrigger className="p-4 text-lg font-semibold hover:no-underline">
                  <div className="flex items-center gap-3">
                    {iconMap[faculty.icon]}
                    {faculty.school}
                  </div>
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
                              {dept.documents.map((doc: UbDoc) => (
                                <div key={doc.id}
                                  className="p-4 border rounded-lg flex justify-between items-center">
                                  <div className="space-y-1">
                                    <p className="font-semibold">{doc.title}</p>
                                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                      <span className="flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />{doc.year}
                                      </span>
                                    </div>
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
