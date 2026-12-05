'use client';

import { useState } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Download, Book, Calendar, Layers, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const oLevelSubjects = [
  'Accounting',
  'Additional Mathematics',
  'Biology',
  'Chemistry',
  'Citizenship Education',
  'Commerce',
  'Computer Science',
  'Economics',
  'English Language',
  'Food Science and Nutrition',
  'French',
  'Geography',
  'Geology',
  'History',
  'Human Biology',
  'Literature in English',
  'Logic',
  'Mathematics',
  'Physics',
  'Religious Studies',
  'Special Bilingual French'
];
const aLevelSubjects = [
  'Additional Mathematics',
  'Biology',
  'Chemistry',
  'Computer Science',
  'Food Science and Nutrition',
  'Further Mathematics',
  'Geography',
  'Information and Communication Technology',
  'Logic',
  'Physics',
  'Pure Mathematics with Mechanics',
  'Religious Studies'
];
const availableYears = [
  '2025','2024','2023','2022','2021','2020','2019','2018','2017','2016','2015',
  '2014','2013','2012','2011','2010','2009','2008','2007','2006','2005','2004',
  '2003','2002','2001','2000','1999','1998','1997','1996','1995','1994','1993',
  '1992','1991','1990','1989','1988','1987','1986','1985','1984',
];

type Document = {
  id: string;
  title: string;
  level: 'O-Level' | 'A-Level';
  subject: string;
  year: string;
  filePath: string;
  examType: 'GCE';
};

const documents: Document[] = [
  { id: 'gce-ol-accounting-2016-p3', title: 'Paper 3 2016', level: 'O-Level', subject: 'Accounting', year: '2016', filePath: '/documents/gce/olevel/Accounting/Paper 3 June 2016 - acounting 2016 p3.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2024-p1', title: '2024 Ordinary Level General Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2024', filePath: '/documents/gce/olevel/Additional Mathematics/2024 Ordinary Level General Results PDF - 2024-GCE-Ordinary-Level-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2020-p1', title: 'GCE 2020 Ordinary Level Technical Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2020', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2020 Ordinary Level Technical Results - 2020-GCE-O-Level-Results-technicaldreampointech.com.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2021-p1', title: 'GCE 2021 Ordinary Level General Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2021', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2021 Ordinary Level General Results - 2021 GCE Ordinary Level-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2022-p1', title: 'GCE 2022 Ordinary Level General Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2022', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2022 Ordinary Level General Results - 2022-GCE-Ordinary-Level-Results-.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p1', title: 'GCE 2025 Ordinary Level General Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2025 Ordinary Level General Results - 2025-GCE-OL-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p1-2', title: 'GCE 2025 Ordinary Level Technical Commercial Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2025 Ordinary Level Technical Commercial Results - 2025-TVEE-IL-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2026-p1', title: 'GCE 2026 Ordinary Level General', level: 'O-Level', subject: 'Additional Mathematics', year: '2026', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2026 Ordinary Level General - 2026-GCE-OL-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2026-p1-2', title: 'GCE 2026 Ordinary Level Technical Commercial Results', level: 'O-Level', subject: 'Additional Mathematics', year: '2026', filePath: '/documents/gce/olevel/Additional Mathematics/GCE 2026 Ordinary Level Technical Commercial Results - 2026-TVEE-IL-Results.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p1-3', title: 'Paper 1 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 1 June 2025 PDF - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-1 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p1-4', title: 'Paper 1 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 1 June 2025 PDF - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 2 2025 - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-2 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 2 2025 - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-Unknown-p1', title: 'Decision N 1826049 MINESUP SG DAUQ SDEAC', level: 'O-Level', subject: 'Biology', year: 'Unknown', filePath: '/documents/gce/olevel/Biology/Decision N 1826049 MINESUP SG DAUQ SDEAC - CONCOURS ENSPD Bamenda Year 1 POLTECH BDA BAC.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-Unknown-p1-2', title: 'N 18260250 MINESUP SG DAUQ SDEAC', level: 'O-Level', subject: 'Biology', year: 'Unknown', filePath: '/documents/gce/olevel/Biology/N 18260250 MINESUP SG DAUQ SDEAC - ENTRANCE ENSPB-BAMENDA-niveau-3-et-4.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2014-p1', title: 'Paper 1 2014', level: 'O-Level', subject: 'Biology', year: '2014', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2014 - bio-1-2014 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2014-p1-2', title: 'Paper 1 2014', level: 'O-Level', subject: 'Biology', year: '2014', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2014 - bio-1-2014.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2016-p1', title: 'Paper 1 2016', level: 'O-Level', subject: 'Biology', year: '2016', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2016 - BIO1-OL -2016 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2016-p1-2', title: 'Paper 1 2016', level: 'O-Level', subject: 'Biology', year: '2016', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2016 - BIO1-OL -2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p1', title: 'Paper 1 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2020 PDF - CGCE-June-2020-biology-paper-1-O-Level (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p1-2', title: 'Paper 1 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2020 PDF - CGCE-June-2020-biology-paper-1-O-Level.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-Unknown-p2', title: 'Paper 2', level: 'O-Level', subject: 'Biology', year: 'Unknown', filePath: '/documents/gce/olevel/Biology/Paper 2 June - June-2016-biology p-2 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-Unknown-p2-2', title: 'Paper 2', level: 'O-Level', subject: 'Biology', year: 'Unknown', filePath: '/documents/gce/olevel/Biology/Paper 2 June - June-2016-biology p-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2017-p2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Biology', year: '2017', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2017 - OL-BIO2-2017 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2017-p2-2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Biology', year: '2017', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2017 - OL-BIO2-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Biology', year: '2019', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2019 - BIOLOGY-2-2019 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Biology', year: '2019', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2019 - BIOLOGY-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2020 - O-Level-GCE-Biology-Paper-2 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p2-2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2020 - O-Level-GCE-Biology-Paper-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Biology', year: '2021', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2021 - Ol-Biology-2021-p2 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Biology', year: '2021', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2021 - Ol-Biology-2021-p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-chemistry-2025-p1', title: 'Chemistry Paper 1 2025', level: 'O-Level', subject: 'Chemistry', year: '2025', filePath: '/documents/gce/olevel/Chemistry/Chemistry Paper 1 June 2025 PDF - O-LEVEL-2025-CHEMISTRY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-chemistry-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Chemistry', year: '2025', filePath: '/documents/gce/olevel/Chemistry/Paper 2 2025 PDF - O-LEVEL-2025-CHEMISTRY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-citizenship-education-2025-p1', title: 'Paper 1 2025', level: 'O-Level', subject: 'Citizenship Education', year: '2025', filePath: '/documents/gce/olevel/Citizenship Education/Paper 1 June 2025 - O-LEVEL-2025-CITIZENSHIP-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-Unknown-p1', title: 'Commerce Paper 1 Unknown', level: 'O-Level', subject: 'Commerce', year: 'Unknown', filePath: '/documents/gce/olevel/Commerce/Next Post - OL-MATHS-1-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-2020-p1', title: 'ol-2020-french-1', level: 'O-Level', subject: 'Commerce', year: '2020', filePath: '/documents/gce/olevel/Commerce/ol-2020-french-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-2020-p1-2', title: 'ol-2020-geography-1', level: 'O-Level', subject: 'Commerce', year: '2020', filePath: '/documents/gce/olevel/Commerce/ol-2020-geography-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2017-p1', title: 'Computer Science Paper 1 2017 MCQs', level: 'O-Level', subject: 'Computer Science', year: '2017', filePath: '/documents/gce/olevel/Computer Science/Computer Science Paper 1 June 2017 PDF MCQs - OL-COMP-SC-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p2', title: 'Computer Science Paper 2 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Computer Science Paper 2 June 2016 - JUNE-2016-OL-CSC-P11.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2013-p1', title: 'Paper 1 2013', level: 'O-Level', subject: 'Computer Science', year: '2013', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2013 - JUNE-2013-OL-CSC-P1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p1', title: 'Paper 1 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2015 - computer-1-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p1', title: 'Paper 1 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2016 - COMP2-OL-2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2018-p1', title: 'Paper 1 2018', level: 'O-Level', subject: 'Computer Science', year: '2018', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2018 - OL-COMP-SC-1-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p1', title: 'Paper 1 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2019 - JUNE-2019-OL-CSC-P1-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2021-p1', title: 'Paper 1 2021', level: 'O-Level', subject: 'Computer Science', year: '2021', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2021 - Ol-computer-science-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2025-p1', title: 'Paper 1 2025', level: 'O-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2025 - O-LEVEL-2025-COMPUTER-SCIENCE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/olevel/Computer Science/Paper 2 2025 - O-LEVEL-2025-COMPUTER-SCIENCE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2012-p2', title: 'Paper 2 2012', level: 'O-Level', subject: 'Computer Science', year: '2012', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2012 - JUNE-2012-OL-CSC-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p2', title: 'Paper 2 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2015 - ol-computer-sc-2-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2017-p2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Computer Science', year: '2017', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2017 - oL-compsc2-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2018-p2', title: 'Paper 2 2018', level: 'O-Level', subject: 'Computer Science', year: '2018', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2018 PDF - OL-COMP-SC-2-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2019 - JUNE-2019-OL-CSC-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Computer Science', year: '2021', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2021 PDF Questions and Answers Download - Ol-computer-science-2021-p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p3', title: 'Paper 3 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 3 June 2015 - JUNE-2015-OL-CSC-P3.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p3', title: 'Paper 3 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Paper 3 June 2016 - JUNE-2016-OL-CSC-P3-GP1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p3', title: 'Paper 3 Practicals 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 3 Practicals 2019 - ol-2019-computer-science-3.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2014-p1', title: 'Economics P1 2014', level: 'O-Level', subject: 'Economics', year: '2014', filePath: '/documents/gce/olevel/Economics/Economics P1 June 2014 - economics-2014-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2006-p2', title: 'Economics Paper 2 2006', level: 'O-Level', subject: 'Economics', year: '2006', filePath: '/documents/gce/olevel/Economics/Economics Paper 2 June 2006 - econs p2 2006.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2014-p2', title: 'P2 2014', level: 'O-Level', subject: 'Economics', year: '2014', filePath: '/documents/gce/olevel/Economics/P2 June 2014 - econs 2014 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2019-p1', title: 'Paper 1 2019', level: 'O-Level', subject: 'Economics', year: '2019', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2019 - O-level-Econs-1-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2020-p1', title: 'Paper 1 2020', level: 'O-Level', subject: 'Economics', year: '2020', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2020 PDF - O-Level-Econs-1-June-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2022-p1', title: 'Paper 1 2022', level: 'O-Level', subject: 'Economics', year: '2022', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2022 - OL-2022-ECONOMICS-P1-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2024-p1', title: 'Paper 1 2024', level: 'O-Level', subject: 'Economics', year: '2024', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2024 - OL-2024-ECONOMICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2024-p2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Economics', year: '2024', filePath: '/documents/gce/olevel/Economics/Paper 2 2024 - economics 2 2024 olevel.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2007-p2', title: 'Paper 2 2007', level: 'O-Level', subject: 'Economics', year: '2007', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2007 - econs 2007 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2008-p2', title: 'Paper 2 2008', level: 'O-Level', subject: 'Economics', year: '2008', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2008 - econs 2008 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2009-p2', title: 'Paper 2 2009', level: 'O-Level', subject: 'Economics', year: '2009', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2009 - Ol-Econs-2-2009.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2011-p2', title: 'Paper 2 2011', level: 'O-Level', subject: 'Economics', year: '2011', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2011 - Ol-Econs-2-2011.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2012-p2', title: 'Paper 2 2012', level: 'O-Level', subject: 'Economics', year: '2012', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2012 - econs 2012.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2013-p2', title: 'Paper 2 2013', level: 'O-Level', subject: 'Economics', year: '2013', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2013 - econs 2013.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2016-p2', title: 'Paper 2 2016', level: 'O-Level', subject: 'Economics', year: '2016', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2016 - econo 2016 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2018-p2', title: 'Paper 2 2018', level: 'O-Level', subject: 'Economics', year: '2018', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2018 - OL-ECONOMICS-2-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Economics', year: '2019', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2019 - O-level-Econs-2-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2020-p2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Economics', year: '2020', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2020 - O-level-Econs-2-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Economics', year: '2021', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2021 - GCE-O-LEVE-ECONS-2-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2022-p2', title: 'Paper 2 2022', level: 'O-Level', subject: 'Economics', year: '2022', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2022 PDF Questions and Answers Download - econs 2022 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2025-p1', title: 'English Language Paper 1 2025', level: 'O-Level', subject: 'English Language', year: '2025', filePath: '/documents/gce/olevel/English Language/English Language Paper 1 June 2025 PDF - OL-2025-ENGLISH-LANGUE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2020-p1', title: 'Paper 1 2020', level: 'O-Level', subject: 'English Language', year: '2020', filePath: '/documents/gce/olevel/English Language/Paper 1 June 2020 PDF - OL-English-Lnaguage-Paper-1-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2021-p1', title: 'Paper 1 2021', level: 'O-Level', subject: 'English Language', year: '2021', filePath: '/documents/gce/olevel/English Language/Paper 1 June 2021 - Ol-English-Language-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2018-p1', title: 'Paper 1 Questions 2018', level: 'O-Level', subject: 'English Language', year: '2018', filePath: '/documents/gce/olevel/English Language/Paper 1 Questions 2018 - OL-English-Lnaguage-Paper-1-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'English Language', year: '2025', filePath: '/documents/gce/olevel/English Language/Paper 2 2025 PDF - OL-2025-ENGLISH-LANGUE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2018-p2', title: 'Paper 2 2018', level: 'O-Level', subject: 'English Language', year: '2018', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2018 - OL-English-Lnaguage-Paper-2-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'English Language', year: '2019', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2019 - OL-English-Lnaguage-Paper-2-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2020-p2', title: 'Paper 2 2020', level: 'O-Level', subject: 'English Language', year: '2020', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2020 - OL-English-Lnaguage-Paper-2-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'English Language', year: '2021', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2021 - O-level-Eng-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2017-p1', title: 'Food and Nutrition Paper 1 2017', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2017', filePath: '/documents/gce/olevel/Food Science and Nutrition/Food and Nutrition Paper 1 June 2017 - OL-FOOD-AND-NUTRITION-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2025-p1', title: 'Food and Nutrition Paper 1 2025', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2025', filePath: '/documents/gce/olevel/Food Science and Nutrition/Food and Nutrition Paper 1 June 2025 - O-LEVEL-2025-FOOD-AND-NUTRITION-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2025', filePath: '/documents/gce/olevel/Food Science and Nutrition/Paper 2 June 2025 PDF - O-LEVEL-2025-FOOD-AND-NUTRITION-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2025-p1', title: 'French Paper 1 2025', level: 'O-Level', subject: 'French', year: '2025', filePath: '/documents/gce/olevel/French/French Paper 1 June 2025 PDF - O-LEVEL-2025-FRENCH-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'French', year: '2025', filePath: '/documents/gce/olevel/French/Paper 2 2025 - O-LEVEL-2025-FRENCH-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2017-p2', title: 'Paper 2 2017', level: 'O-Level', subject: 'French', year: '2017', filePath: '/documents/gce/olevel/French/Paper 2 June 2017 - french p2 2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'French', year: '2019', filePath: '/documents/gce/olevel/French/Paper 2 June 2019 - OL-french-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2021-p1', title: 'Geography Paper 1 2021', level: 'O-Level', subject: 'Geography', year: '2021', filePath: '/documents/gce/olevel/Geography/Geography Paper 1 June 2021 PDF - Ol-Geography-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2020-p1', title: 'Paper 1 2020', level: 'O-Level', subject: 'Geography', year: '2020', filePath: '/documents/gce/olevel/Geography/Paper 1 June 2020 PDF - GCE-O-Level-June-2020-Geography-paper-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Geography', year: '2019', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2019 - OL-Geography-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2020-p2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Geography', year: '2020', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2020 - GCE-O-Level-June-2020-Geography-paper-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Geography', year: '2021', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2021 - ol-gce-2021-geography-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-geology-2025-p1', title: 'Geology Paper 1 2025', level: 'O-Level', subject: 'Geology', year: '2025', filePath: '/documents/gce/olevel/Geology/Geology Paper 1 June 2025 - O-LEVEL-2025-GEOLOGY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geology-2025-p2', title: 'Geology Paper 2 2025', level: 'O-Level', subject: 'Geology', year: '2025', filePath: '/documents/gce/olevel/Geology/Geology Paper 2 2025 - O-LEVEL-2025-GEOLOGY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2018-p1', title: 'Paper 1 2018', level: 'O-Level', subject: 'History', year: '2018', filePath: '/documents/gce/olevel/History/Paper 1 June 2018 - Cameroon-GCE-O-Level-History-1-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2019-p1', title: 'Paper 1 2019', level: 'O-Level', subject: 'History', year: '2019', filePath: '/documents/gce/olevel/History/Paper 1 June 2019 - GCE-ordinary-level-history-2019-PAPER-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2020-p1', title: 'Paper 1 2020', level: 'O-Level', subject: 'History', year: '2020', filePath: '/documents/gce/olevel/History/Paper 1 June 2020 PDF - Cameroon-GCE-O-Level-History-1-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2021-p1', title: 'Paper 1 2021', level: 'O-Level', subject: 'History', year: '2021', filePath: '/documents/gce/olevel/History/Paper 1 June 2021 - Ol-history-2021-p1-.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'History', year: '2025', filePath: '/documents/gce/olevel/History/Paper 2 2025 - OL-2025-HISTORY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2018-p2', title: 'Paper 2 2018', level: 'O-Level', subject: 'History', year: '2018', filePath: '/documents/gce/olevel/History/Paper 2 June 2018 - Cameroon-GCE-O-Level-History-2-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2019-p2', title: 'Paper 2 2019', level: 'O-Level', subject: 'History', year: '2019', filePath: '/documents/gce/olevel/History/Paper 2 June 2019 - GCE-ordinary-level-history-2019-PAPER-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2020-p2', title: 'Paper 2 2020', level: 'O-Level', subject: 'History', year: '2020', filePath: '/documents/gce/olevel/History/Paper 2 June 2020 - Cameroon-GCE-O-Level-History-2-June-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2021-p2', title: 'Paper 2 2021', level: 'O-Level', subject: 'History', year: '2021', filePath: '/documents/gce/olevel/History/Paper 2 June 2021 - ol-gce-history-2-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2017-p1', title: 'Literature Paper 1 2017', level: 'O-Level', subject: 'Literature in English', year: '2017', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2017 PDF - OL-LITERATURE-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2021-p1', title: 'Literature Paper 1 2021', level: 'O-Level', subject: 'Literature in English', year: '2021', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2021 - EN-Lit-GCE-OL-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2025-p1', title: 'Literature Paper 1 2025', level: 'O-Level', subject: 'Literature in English', year: '2025', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2025 PDF - O-LEVEL-2025-LITERATURE-IN-ENGLISH-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2015-p1', title: 'Paper 1 2015', level: 'O-Level', subject: 'Literature in English', year: '2015', filePath: '/documents/gce/olevel/Literature in English/Paper 1 June 2015 - liteglish-1-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2017-p2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Literature in English', year: '2017', filePath: '/documents/gce/olevel/Literature in English/Paper 2 June 2017 - JUNE-2017-OL-LIT-IN-ENG-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2016-p1', title: 'Logic Paper 1 2016', level: 'O-Level', subject: 'Logic', year: '2016', filePath: '/documents/gce/olevel/Logic/Logic Paper 1 June 2016 - logic-philosophy-2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2025-p1', title: 'Logic Paper 1 2025', level: 'O-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/olevel/Logic/Logic Paper 1 June 2025 PDF - O-LEVEL-2025-LOGIC-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/olevel/Logic/Paper 2 2025 PDF - O-LEVEL-2025-LOGIC-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p1', title: 'Biology Paper 1 2025', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/Biology Paper 1 June 2025 PDF - OL-2025-BIOLOGY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p2', title: 'Commerce Paper 2 2025', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/Commerce Paper 2 2025 - O-LEVEL-2025-COMMERCE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p1-2', title: 'O-LEVEL-2025-MATHEMATICS-1 (2)', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-1 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p1-3', title: 'O-LEVEL-2025-MATHEMATICS-1', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p2-2', title: 'O-LEVEL-2025-MATHEMATICS-2 (2)', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-2 (2).pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p2-3', title: 'O-LEVEL-2025-MATHEMATICS-2', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p1-4', title: 'Paper 1 2025', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/Paper 1 June 2025 PDF - O-LEVEL-2025-COMMERCE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2024-p2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Mathematics', year: '2024', filePath: '/documents/gce/olevel/Mathematics/Paper 2 June 2024 PDF Questions and Answers Download - OL-2024-BIOLOGY-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-physics-2025-p1', title: 'Paper 1 2025', level: 'O-Level', subject: 'Physics', year: '2025', filePath: '/documents/gce/olevel/Physics/Paper 1 June 2025 - OL-2025-PHYSICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-physics-2024-p2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Physics', year: '2024', filePath: '/documents/gce/olevel/Physics/Paper 2 June 2024 PDF Questions and Answers Download - OL-2024-PHYSICS-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-religious-studies-2025-p1', title: 'Paper 1 2025', level: 'O-Level', subject: 'Religious Studies', year: '2025', filePath: '/documents/gce/olevel/Religious Studies/Paper 1 June 2025 PDF - O-LEVEL-2025-RELIGIOUS-STUDIES-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-special-bilingual-french-2025-p2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Special Bilingual French', year: '2025', filePath: '/documents/gce/olevel/Special Bilingual French/Paper 2 2025 - O-LEVEL-2025-SPECIAL-BILINGUAL-FRENCH-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-special-bilingual-french-2025-p1', title: 'Special Bilingual French Paper 1 2025', level: 'O-Level', subject: 'Special Bilingual French', year: '2025', filePath: '/documents/gce/olevel/Special Bilingual French/Special Bilingual French Paper 1 June 2025 PDF - O-LEVEL-2025-SPECIAL-BILINGUAL-FRENCH-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-accounting-2016-p3-2', title: 'Paper 3 2016', level: 'O-Level', subject: 'Accounting', year: '2016', filePath: '/documents/gce/olevel/Accounting/Paper 3 June 2016 - acounting 2016 p3.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p1-5', title: 'Paper 1 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 1 June 2025 PDF - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-additional-mathematics-2025-p2-3', title: 'Paper 2 2025', level: 'O-Level', subject: 'Additional Mathematics', year: '2025', filePath: '/documents/gce/olevel/Additional Mathematics/Paper 2 2025 - O-LEVEL-2025-ADDITIONAL-MATHEMATICS-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2014-p1-3', title: 'Paper 1 2014', level: 'O-Level', subject: 'Biology', year: '2014', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2014 - bio-1-2014.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2016-p1-3', title: 'Paper 1 2016', level: 'O-Level', subject: 'Biology', year: '2016', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2016 - BIO1-OL -2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p1-3', title: 'Paper 1 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 1 June 2020 PDF - CGCE-June-2020-biology-paper-1-O-Level.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-Unknown-p2-3', title: 'Paper 2', level: 'O-Level', subject: 'Biology', year: 'Unknown', filePath: '/documents/gce/olevel/Biology/Paper 2 June - June-2016-biology p-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2017-p2-3', title: 'Paper 2 2017', level: 'O-Level', subject: 'Biology', year: '2017', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2017 - OL-BIO2-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2019-p2-3', title: 'Paper 2 2019', level: 'O-Level', subject: 'Biology', year: '2019', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2019 - BIOLOGY-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2020-p2-3', title: 'Paper 2 2020', level: 'O-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2020 - O-Level-GCE-Biology-Paper-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-biology-2021-p2-3', title: 'Paper 2 2021', level: 'O-Level', subject: 'Biology', year: '2021', filePath: '/documents/gce/olevel/Biology/Paper 2 June 2021 - Ol-Biology-2021-p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-chemistry-2025-p1-2', title: 'Chemistry Paper 1 2025', level: 'O-Level', subject: 'Chemistry', year: '2025', filePath: '/documents/gce/olevel/Chemistry/Chemistry Paper 1 June 2025 PDF - O-LEVEL-2025-CHEMISTRY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-chemistry-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Chemistry', year: '2025', filePath: '/documents/gce/olevel/Chemistry/Paper 2 2025 PDF - O-LEVEL-2025-CHEMISTRY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-citizenship-education-2025-p1-2', title: 'Paper 1 2025', level: 'O-Level', subject: 'Citizenship Education', year: '2025', filePath: '/documents/gce/olevel/Citizenship Education/Paper 1 June 2025 - O-LEVEL-2025-CITIZENSHIP-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-Unknown-p1-2', title: 'Commerce Paper 1 Unknown', level: 'O-Level', subject: 'Commerce', year: 'Unknown', filePath: '/documents/gce/olevel/Commerce/Next Post - OL-MATHS-1-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-2020-p1-3', title: 'ol-2020-french-1', level: 'O-Level', subject: 'Commerce', year: '2020', filePath: '/documents/gce/olevel/Commerce/ol-2020-french-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-commerce-2020-p1-4', title: 'ol-2020-geography-1', level: 'O-Level', subject: 'Commerce', year: '2020', filePath: '/documents/gce/olevel/Commerce/ol-2020-geography-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2017-p1-2', title: 'Computer Science Paper 1 2017 MCQs', level: 'O-Level', subject: 'Computer Science', year: '2017', filePath: '/documents/gce/olevel/Computer Science/Computer Science Paper 1 June 2017 PDF MCQs - OL-COMP-SC-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p2-2', title: 'Computer Science Paper 2 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Computer Science Paper 2 June 2016 - JUNE-2016-OL-CSC-P11.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2013-p1-2', title: 'Paper 1 2013', level: 'O-Level', subject: 'Computer Science', year: '2013', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2013 - JUNE-2013-OL-CSC-P1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p1-2', title: 'Paper 1 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2015 - computer-1-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p1-2', title: 'Paper 1 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2016 - COMP2-OL-2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2018-p1-2', title: 'Paper 1 2018', level: 'O-Level', subject: 'Computer Science', year: '2018', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2018 - OL-COMP-SC-1-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p1-2', title: 'Paper 1 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2019 - JUNE-2019-OL-CSC-P1-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2021-p1-2', title: 'Paper 1 2021', level: 'O-Level', subject: 'Computer Science', year: '2021', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2021 - Ol-computer-science-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2025-p1-2', title: 'Paper 1 2025', level: 'O-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/olevel/Computer Science/Paper 1 June 2025 - O-LEVEL-2025-COMPUTER-SCIENCE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/olevel/Computer Science/Paper 2 2025 - O-LEVEL-2025-COMPUTER-SCIENCE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2012-p2-2', title: 'Paper 2 2012', level: 'O-Level', subject: 'Computer Science', year: '2012', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2012 - JUNE-2012-OL-CSC-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p2-2', title: 'Paper 2 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2015 - ol-computer-sc-2-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2017-p2-2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Computer Science', year: '2017', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2017 - oL-compsc2-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2018-p2-2', title: 'Paper 2 2018', level: 'O-Level', subject: 'Computer Science', year: '2018', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2018 PDF - OL-COMP-SC-2-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2019 - JUNE-2019-OL-CSC-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Computer Science', year: '2021', filePath: '/documents/gce/olevel/Computer Science/Paper 2 June 2021 PDF Questions and Answers Download - Ol-computer-science-2021-p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2015-p3-2', title: 'Paper 3 2015', level: 'O-Level', subject: 'Computer Science', year: '2015', filePath: '/documents/gce/olevel/Computer Science/Paper 3 June 2015 - JUNE-2015-OL-CSC-P3.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2016-p3-2', title: 'Paper 3 2016', level: 'O-Level', subject: 'Computer Science', year: '2016', filePath: '/documents/gce/olevel/Computer Science/Paper 3 June 2016 - JUNE-2016-OL-CSC-P3-GP1.pdf', examType: 'GCE' },
  { id: 'gce-ol-computer-science-2019-p3-2', title: 'Paper 3 Practicals 2019', level: 'O-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/olevel/Computer Science/Paper 3 Practicals 2019 - ol-2019-computer-science-3.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2014-p1-2', title: 'Economics P1 2014', level: 'O-Level', subject: 'Economics', year: '2014', filePath: '/documents/gce/olevel/Economics/Economics P1 June 2014 - economics-2014-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2006-p2-2', title: 'Economics Paper 2 2006', level: 'O-Level', subject: 'Economics', year: '2006', filePath: '/documents/gce/olevel/Economics/Economics Paper 2 June 2006 - econs p2 2006.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2014-p2-2', title: 'P2 2014', level: 'O-Level', subject: 'Economics', year: '2014', filePath: '/documents/gce/olevel/Economics/P2 June 2014 - econs 2014 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2019-p1-2', title: 'Paper 1 2019', level: 'O-Level', subject: 'Economics', year: '2019', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2019 - O-level-Econs-1-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2020-p1-2', title: 'Paper 1 2020', level: 'O-Level', subject: 'Economics', year: '2020', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2020 PDF - O-Level-Econs-1-June-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2022-p1-2', title: 'Paper 1 2022', level: 'O-Level', subject: 'Economics', year: '2022', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2022 - OL-2022-ECONOMICS-P1-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2024-p1-2', title: 'Paper 1 2024', level: 'O-Level', subject: 'Economics', year: '2024', filePath: '/documents/gce/olevel/Economics/Paper 1 June 2024 - OL-2024-ECONOMICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2024-p2-2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Economics', year: '2024', filePath: '/documents/gce/olevel/Economics/Paper 2 2024 - economics 2 2024 olevel.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2007-p2-2', title: 'Paper 2 2007', level: 'O-Level', subject: 'Economics', year: '2007', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2007 - econs 2007 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2008-p2-2', title: 'Paper 2 2008', level: 'O-Level', subject: 'Economics', year: '2008', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2008 - econs 2008 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2009-p2-2', title: 'Paper 2 2009', level: 'O-Level', subject: 'Economics', year: '2009', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2009 - Ol-Econs-2-2009.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2011-p2-2', title: 'Paper 2 2011', level: 'O-Level', subject: 'Economics', year: '2011', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2011 - Ol-Econs-2-2011.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2012-p2-2', title: 'Paper 2 2012', level: 'O-Level', subject: 'Economics', year: '2012', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2012 - econs 2012.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2013-p2-2', title: 'Paper 2 2013', level: 'O-Level', subject: 'Economics', year: '2013', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2013 - econs 2013.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2016-p2-2', title: 'Paper 2 2016', level: 'O-Level', subject: 'Economics', year: '2016', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2016 - econo 2016 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2018-p2-2', title: 'Paper 2 2018', level: 'O-Level', subject: 'Economics', year: '2018', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2018 - OL-ECONOMICS-2-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Economics', year: '2019', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2019 - O-level-Econs-2-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2020-p2-2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Economics', year: '2020', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2020 - O-level-Econs-2-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Economics', year: '2021', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2021 - GCE-O-LEVE-ECONS-2-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-economics-2022-p2-2', title: 'Paper 2 2022', level: 'O-Level', subject: 'Economics', year: '2022', filePath: '/documents/gce/olevel/Economics/Paper 2 June 2022 PDF Questions and Answers Download - econs 2022 p2.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2025-p1-2', title: 'English Language Paper 1 2025', level: 'O-Level', subject: 'English Language', year: '2025', filePath: '/documents/gce/olevel/English Language/English Language Paper 1 June 2025 PDF - OL-2025-ENGLISH-LANGUE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2020-p1-2', title: 'Paper 1 2020', level: 'O-Level', subject: 'English Language', year: '2020', filePath: '/documents/gce/olevel/English Language/Paper 1 June 2020 PDF - OL-English-Lnaguage-Paper-1-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2021-p1-2', title: 'Paper 1 2021', level: 'O-Level', subject: 'English Language', year: '2021', filePath: '/documents/gce/olevel/English Language/Paper 1 June 2021 - Ol-English-Language-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2018-p1-2', title: 'Paper 1 Questions 2018', level: 'O-Level', subject: 'English Language', year: '2018', filePath: '/documents/gce/olevel/English Language/Paper 1 Questions 2018 - OL-English-Lnaguage-Paper-1-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'English Language', year: '2025', filePath: '/documents/gce/olevel/English Language/Paper 2 2025 PDF - OL-2025-ENGLISH-LANGUE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2018-p2-2', title: 'Paper 2 2018', level: 'O-Level', subject: 'English Language', year: '2018', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2018 - OL-English-Lnaguage-Paper-2-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'English Language', year: '2019', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2019 - OL-English-Lnaguage-Paper-2-june-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2020-p2-2', title: 'Paper 2 2020', level: 'O-Level', subject: 'English Language', year: '2020', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2020 - OL-English-Lnaguage-Paper-2-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-english-language-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'English Language', year: '2021', filePath: '/documents/gce/olevel/English Language/Paper 2 June 2021 - O-level-Eng-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2017-p1-2', title: 'Food and Nutrition Paper 1 2017', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2017', filePath: '/documents/gce/olevel/Food Science and Nutrition/Food and Nutrition Paper 1 June 2017 - OL-FOOD-AND-NUTRITION-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2025-p1-2', title: 'Food and Nutrition Paper 1 2025', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2025', filePath: '/documents/gce/olevel/Food Science and Nutrition/Food and Nutrition Paper 1 June 2025 - O-LEVEL-2025-FOOD-AND-NUTRITION-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-food-science-and-nutrition-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Food Science and Nutrition', year: '2025', filePath: '/documents/gce/olevel/Food Science and Nutrition/Paper 2 June 2025 PDF - O-LEVEL-2025-FOOD-AND-NUTRITION-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2025-p1-2', title: 'French Paper 1 2025', level: 'O-Level', subject: 'French', year: '2025', filePath: '/documents/gce/olevel/French/French Paper 1 June 2025 PDF - O-LEVEL-2025-FRENCH-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'French', year: '2025', filePath: '/documents/gce/olevel/French/Paper 2 2025 - O-LEVEL-2025-FRENCH-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2017-p2-2', title: 'Paper 2 2017', level: 'O-Level', subject: 'French', year: '2017', filePath: '/documents/gce/olevel/French/Paper 2 June 2017 - french p2 2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-french-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'French', year: '2019', filePath: '/documents/gce/olevel/French/Paper 2 June 2019 - OL-french-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2021-p1-2', title: 'Geography Paper 1 2021', level: 'O-Level', subject: 'Geography', year: '2021', filePath: '/documents/gce/olevel/Geography/Geography Paper 1 June 2021 PDF - Ol-Geography-2021-p1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2020-p1-2', title: 'Paper 1 2020', level: 'O-Level', subject: 'Geography', year: '2020', filePath: '/documents/gce/olevel/Geography/Paper 1 June 2020 PDF - GCE-O-Level-June-2020-Geography-paper-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'Geography', year: '2019', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2019 - OL-Geography-2-2019.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2020-p2-2', title: 'Paper 2 2020', level: 'O-Level', subject: 'Geography', year: '2020', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2020 - GCE-O-Level-June-2020-Geography-paper-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-geography-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'Geography', year: '2021', filePath: '/documents/gce/olevel/Geography/Paper 2 June 2021 - ol-gce-2021-geography-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-geology-2025-p1-2', title: 'Geology Paper 1 2025', level: 'O-Level', subject: 'Geology', year: '2025', filePath: '/documents/gce/olevel/Geology/Geology Paper 1 June 2025 - O-LEVEL-2025-GEOLOGY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-geology-2025-p2-2', title: 'Geology Paper 2 2025', level: 'O-Level', subject: 'Geology', year: '2025', filePath: '/documents/gce/olevel/Geology/Geology Paper 2 2025 - O-LEVEL-2025-GEOLOGY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2018-p1-2', title: 'Paper 1 2018', level: 'O-Level', subject: 'History', year: '2018', filePath: '/documents/gce/olevel/History/Paper 1 June 2018 - Cameroon-GCE-O-Level-History-1-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2019-p1-2', title: 'Paper 1 2019', level: 'O-Level', subject: 'History', year: '2019', filePath: '/documents/gce/olevel/History/Paper 1 June 2019 - GCE-ordinary-level-history-2019-PAPER-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2020-p1-2', title: 'Paper 1 2020', level: 'O-Level', subject: 'History', year: '2020', filePath: '/documents/gce/olevel/History/Paper 1 June 2020 PDF - Cameroon-GCE-O-Level-History-1-june-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2021-p1-2', title: 'Paper 1 2021', level: 'O-Level', subject: 'History', year: '2021', filePath: '/documents/gce/olevel/History/Paper 1 June 2021 - Ol-history-2021-p1-.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'History', year: '2025', filePath: '/documents/gce/olevel/History/Paper 2 2025 - OL-2025-HISTORY-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2018-p2-2', title: 'Paper 2 2018', level: 'O-Level', subject: 'History', year: '2018', filePath: '/documents/gce/olevel/History/Paper 2 June 2018 - Cameroon-GCE-O-Level-History-2-june-2018.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2019-p2-2', title: 'Paper 2 2019', level: 'O-Level', subject: 'History', year: '2019', filePath: '/documents/gce/olevel/History/Paper 2 June 2019 - GCE-ordinary-level-history-2019-PAPER-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2020-p2-2', title: 'Paper 2 2020', level: 'O-Level', subject: 'History', year: '2020', filePath: '/documents/gce/olevel/History/Paper 2 June 2020 - Cameroon-GCE-O-Level-History-2-June-2020.pdf', examType: 'GCE' },
  { id: 'gce-ol-history-2021-p2-2', title: 'Paper 2 2021', level: 'O-Level', subject: 'History', year: '2021', filePath: '/documents/gce/olevel/History/Paper 2 June 2021 - ol-gce-history-2-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-human-biology-2025-p1', title: 'Biology Paper 1 2025', level: 'O-Level', subject: 'Human Biology', year: '2025', filePath: '/documents/gce/olevel/Human Biology/Biology Paper 1 June 2025 PDF - OL-2025-BIOLOGY-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-human-biology-2025-p2', title: 'Commerce Paper 2 2025', level: 'O-Level', subject: 'Human Biology', year: '2025', filePath: '/documents/gce/olevel/Human Biology/Commerce Paper 2 2025 - O-LEVEL-2025-COMMERCE-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-human-biology-2025-p1-2', title: 'Paper 1 2025', level: 'O-Level', subject: 'Human Biology', year: '2025', filePath: '/documents/gce/olevel/Human Biology/Paper 1 June 2025 PDF - O-LEVEL-2025-COMMERCE-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-human-biology-2024-p2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Human Biology', year: '2024', filePath: '/documents/gce/olevel/Human Biology/Paper 2 June 2024 PDF Questions and Answers Download - OL-2024-BIOLOGY-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2017-p1-2', title: 'Literature Paper 1 2017', level: 'O-Level', subject: 'Literature in English', year: '2017', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2017 PDF - OL-LITERATURE-1-2017.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2021-p1-2', title: 'Literature Paper 1 2021', level: 'O-Level', subject: 'Literature in English', year: '2021', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2021 - EN-Lit-GCE-OL-2021.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2025-p1-2', title: 'Literature Paper 1 2025', level: 'O-Level', subject: 'Literature in English', year: '2025', filePath: '/documents/gce/olevel/Literature in English/Literature Paper 1 June 2025 PDF - O-LEVEL-2025-LITERATURE-IN-ENGLISH-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2015-p1-2', title: 'Paper 1 2015', level: 'O-Level', subject: 'Literature in English', year: '2015', filePath: '/documents/gce/olevel/Literature in English/Paper 1 June 2015 - liteglish-1-2015.pdf', examType: 'GCE' },
  { id: 'gce-ol-literature-in-english-2017-p2-2', title: 'Paper 2 2017', level: 'O-Level', subject: 'Literature in English', year: '2017', filePath: '/documents/gce/olevel/Literature in English/Paper 2 June 2017 - JUNE-2017-OL-LIT-IN-ENG-P2.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2016-p1-2', title: 'Logic Paper 1 2016', level: 'O-Level', subject: 'Logic', year: '2016', filePath: '/documents/gce/olevel/Logic/Logic Paper 1 June 2016 - logic-philosophy-2016.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2025-p1-2', title: 'Logic Paper 1 2025', level: 'O-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/olevel/Logic/Logic Paper 1 June 2025 PDF - O-LEVEL-2025-LOGIC-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-logic-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/olevel/Logic/Paper 2 2025 PDF - O-LEVEL-2025-LOGIC-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p1-5', title: 'O-LEVEL-2025-MATHEMATICS-1', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-mathematics-2025-p2-4', title: 'O-LEVEL-2025-MATHEMATICS-2', level: 'O-Level', subject: 'Mathematics', year: '2025', filePath: '/documents/gce/olevel/Mathematics/O-LEVEL-2025-MATHEMATICS-2.pdf', examType: 'GCE' },
  { id: 'gce-ol-physics-2025-p1-2', title: 'Paper 1 2025', level: 'O-Level', subject: 'Physics', year: '2025', filePath: '/documents/gce/olevel/Physics/Paper 1 June 2025 - OL-2025-PHYSICS-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-physics-2024-p2-2', title: 'Paper 2 2024', level: 'O-Level', subject: 'Physics', year: '2024', filePath: '/documents/gce/olevel/Physics/Paper 2 June 2024 PDF Questions and Answers Download - OL-2024-PHYSICS-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-ol-religious-studies-2025-p1-2', title: 'Paper 1 2025', level: 'O-Level', subject: 'Religious Studies', year: '2025', filePath: '/documents/gce/olevel/Religious Studies/Paper 1 June 2025 PDF - O-LEVEL-2025-RELIGIOUS-STUDIES-1.pdf', examType: 'GCE' },
  { id: 'gce-ol-special-bilingual-french-2025-p2-2', title: 'Paper 2 2025', level: 'O-Level', subject: 'Special Bilingual French', year: '2025', filePath: '/documents/gce/olevel/Special Bilingual French/Paper 2 2025 - O-LEVEL-2025-SPECIAL-BILINGUAL-FRENCH-2.pdf', examType: 'GCE' },
  { id: 'gce-al-additional-mathematics-2023-p1', title: 'GCE 2023 Ordinary Level and Advanced Level General Results', level: 'A-Level', subject: 'Additional Mathematics', year: '2023', filePath: '/documents/gce/alevel/Additional Mathematics/GCE 2023 Ordinary Level and Advanced Level General Results PDF - 2023-GCE-OL-Results.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p1', title: 'Computer Science Paper 1 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Computer Science Paper 1 June 2025 PDF - A-LEVEL-2025-Computer-science-1.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/alevel/Computer Science/Paper 2 June 2019 - GCE-COMPUTER-SCIENCE-2-A-LEVEL-JUNE-2019.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p2', title: 'Paper 2 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Paper 2 June 2025 - A-LEVEL-2025-Computer-science-2.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2020-p3', title: 'Paper 3 2020', level: 'A-Level', subject: 'Computer Science', year: '2020', filePath: '/documents/gce/alevel/Computer Science/Paper 3 June 2020 - COMPUTER-SCIENCE-3-ADVANCED-LEVEL-JUNE-2020.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p3', title: 'Paper 3 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Paper 3 June 2025 - A-level-2025-Computer-science-3-Copy.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2025-p1', title: 'Paper 1 2025', level: 'A-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/alevel/Logic/Paper 1 June 2025 PDF - A-LEVEL-2025-Philosophy-1.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2018-p2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Logic', year: '2018', filePath: '/documents/gce/alevel/Logic/Paper 2 June 2018 - Al-2018-philosophy-2.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Logic', year: '2024', filePath: '/documents/gce/alevel/Logic/Paper 2 June 2024 PDF - AL-2024-PHILOSOPHY-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2025-p3', title: 'Paper 3 2025', level: 'A-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/alevel/Logic/Paper 3 June 2025 PDF - A-LEVEL-2025-Philosophy-3.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p1-2', title: 'Computer Science Paper 1 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Computer Science Paper 1 June 2025 PDF - A-LEVEL-2025-Computer-science-1.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2019-p2-2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Computer Science', year: '2019', filePath: '/documents/gce/alevel/Computer Science/Paper 2 June 2019 - GCE-COMPUTER-SCIENCE-2-A-LEVEL-JUNE-2019.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p2-2', title: 'Paper 2 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Paper 2 June 2025 - A-LEVEL-2025-Computer-science-2.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2020-p3-2', title: 'Paper 3 2020', level: 'A-Level', subject: 'Computer Science', year: '2020', filePath: '/documents/gce/alevel/Computer Science/Paper 3 June 2020 - COMPUTER-SCIENCE-3-ADVANCED-LEVEL-JUNE-2020.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2025-p3-2', title: 'Paper 3 2025', level: 'A-Level', subject: 'Computer Science', year: '2025', filePath: '/documents/gce/alevel/Computer Science/Paper 3 June 2025 - A-level-2025-Computer-science-3-Copy.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2025-p1-2', title: 'Paper 1 2025', level: 'A-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/alevel/Logic/Paper 1 June 2025 PDF - A-LEVEL-2025-Philosophy-1.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2018-p2-2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Logic', year: '2018', filePath: '/documents/gce/alevel/Logic/Paper 2 June 2018 - Al-2018-philosophy-2.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2024-p2-2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Logic', year: '2024', filePath: '/documents/gce/alevel/Logic/Paper 2 June 2024 PDF - AL-2024-PHILOSOPHY-2-Copy.pdf', examType: 'GCE' },
  { id: 'gce-al-logic-2025-p3-2', title: 'Paper 3 2025', level: 'A-Level', subject: 'Logic', year: '2025', filePath: '/documents/gce/alevel/Logic/Paper 3 June 2025 PDF - A-LEVEL-2025-Philosophy-3.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Biology', year: '2024', filePath: '/documents/gce/A-Level/Biology/2024/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Biology', year: '2020', filePath: '/documents/gce/A-Level/Biology/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Biology', year: '2019', filePath: '/documents/gce/A-Level/Biology/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2016-p3', title: 'Paper 3 2016', level: 'A-Level', subject: 'Biology', year: '2016', filePath: '/documents/gce/A-Level/Biology/2016/2016/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2005-p2', title: 'Paper 2 2005', level: 'A-Level', subject: 'Biology', year: '2005', filePath: '/documents/gce/A-Level/Biology/2005/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2004-p2', title: 'Paper 2 2004', level: 'A-Level', subject: 'Biology', year: '2004', filePath: '/documents/gce/A-Level/Biology/2004/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2003-p2', title: 'Paper 2 2003', level: 'A-Level', subject: 'Biology', year: '2003', filePath: '/documents/gce/A-Level/Biology/2003/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2001-p2', title: 'Paper 2 2001', level: 'A-Level', subject: 'Biology', year: '2001', filePath: '/documents/gce/A-Level/Biology/2001/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-biology-2000-p2', title: 'Paper 2 2000', level: 'A-Level', subject: 'Biology', year: '2000', filePath: '/documents/gce/A-Level/Biology/2000/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2024-p1', title: 'Paper 1 2024', level: 'A-Level', subject: 'Chemistry', year: '2024', filePath: '/documents/gce/A-Level/Chemistry/2024/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Chemistry', year: '2024', filePath: '/documents/gce/A-Level/Chemistry/2024/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2024-p3', title: 'Paper 3 2024', level: 'A-Level', subject: 'Chemistry', year: '2024', filePath: '/documents/gce/A-Level/Chemistry/2024/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Chemistry', year: '2020', filePath: '/documents/gce/A-Level/Chemistry/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2020-p2', title: 'Paper 2 2020', level: 'A-Level', subject: 'Chemistry', year: '2020', filePath: '/documents/gce/A-Level/Chemistry/2020/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2019-p1', title: 'Paper 1 2019', level: 'A-Level', subject: 'Chemistry', year: '2019', filePath: '/documents/gce/A-Level/Chemistry/2019/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Chemistry', year: '2019', filePath: '/documents/gce/A-Level/Chemistry/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2018-p1', title: 'Paper 1 2018', level: 'A-Level', subject: 'Chemistry', year: '2018', filePath: '/documents/gce/A-Level/Chemistry/2018/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2018-p2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Chemistry', year: '2018', filePath: '/documents/gce/A-Level/Chemistry/2018/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2016-p2', title: 'Paper 2 2016', level: 'A-Level', subject: 'Chemistry', year: '2016', filePath: '/documents/gce/A-Level/Chemistry/2016/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2016-p3', title: 'Paper 3 2016', level: 'A-Level', subject: 'Chemistry', year: '2016', filePath: '/documents/gce/A-Level/Chemistry/2016/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2015-p1', title: 'Paper 1 2015', level: 'A-Level', subject: 'Chemistry', year: '2015', filePath: '/documents/gce/A-Level/Chemistry/2015/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2013-p1', title: 'Paper 1 2013', level: 'A-Level', subject: 'Chemistry', year: '2013', filePath: '/documents/gce/A-Level/Chemistry/2013/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2013-p2', title: 'Paper 2 2013', level: 'A-Level', subject: 'Chemistry', year: '2013', filePath: '/documents/gce/A-Level/Chemistry/2013/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2012-p2', title: 'Paper 2 2012', level: 'A-Level', subject: 'Chemistry', year: '2012', filePath: '/documents/gce/A-Level/Chemistry/2012/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2010-p2', title: 'Paper 2 2010', level: 'A-Level', subject: 'Chemistry', year: '2010', filePath: '/documents/gce/A-Level/Chemistry/2010/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2009-p2', title: 'Paper 2 2009', level: 'A-Level', subject: 'Chemistry', year: '2009', filePath: '/documents/gce/A-Level/Chemistry/2009/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-chemistry-2007-p3', title: 'Paper 3 2007', level: 'A-Level', subject: 'Chemistry', year: '2007', filePath: '/documents/gce/A-Level/Chemistry/2007/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Computer Science', year: '2024', filePath: '/documents/gce/A-Level/Computer Science/2024/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Computer Science', year: '2020', filePath: '/documents/gce/A-Level/Computer Science/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2020-p2', title: 'Paper 2 2020', level: 'A-Level', subject: 'Computer Science', year: '2020', filePath: '/documents/gce/A-Level/Computer Science/2020/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-computer-science-2018-p2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Computer Science', year: '2018', filePath: '/documents/gce/A-Level/Computer Science/2018/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-food-science-and-nutrition-2024-p1', title: 'Paper 1 2024', level: 'A-Level', subject: 'Food Science and Nutrition', year: '2024', filePath: '/documents/gce/A-Level/Food Science and Nutrition/2024/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-further-mathematics-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Further Mathematics', year: '2020', filePath: '/documents/gce/A-Level/Further Mathematics/2020/Paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2024-p3', title: 'Paper 3 2024', level: 'A-Level', subject: 'Geography', year: '2024', filePath: '/documents/gce/A-Level/Geography/2024/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Geography', year: '2020', filePath: '/documents/gce/A-Level/Geography/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2019-p1', title: 'Paper 1 2019', level: 'A-Level', subject: 'Geography', year: '2019', filePath: '/documents/gce/A-Level/Geography/2019/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Geography', year: '2019', filePath: '/documents/gce/A-Level/Geography/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2019-p3', title: 'Paper 3 2019', level: 'A-Level', subject: 'Geography', year: '2019', filePath: '/documents/gce/A-Level/Geography/2019/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2018-p1', title: 'Paper 1 2018', level: 'A-Level', subject: 'Geography', year: '2018', filePath: '/documents/gce/A-Level/Geography/2018/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2018-p2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Geography', year: '2018', filePath: '/documents/gce/A-Level/Geography/2018/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2017-p1', title: 'Paper 1 2017', level: 'A-Level', subject: 'Geography', year: '2017', filePath: '/documents/gce/A-Level/Geography/2017/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2017-p2', title: 'Paper 2 2017', level: 'A-Level', subject: 'Geography', year: '2017', filePath: '/documents/gce/A-Level/Geography/2017/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2017-p3', title: 'Paper 3 2017', level: 'A-Level', subject: 'Geography', year: '2017', filePath: '/documents/gce/A-Level/Geography/2017/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2016-p2', title: 'Paper 2 2016', level: 'A-Level', subject: 'Geography', year: '2016', filePath: '/documents/gce/A-Level/Geography/2016/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2016-p3', title: 'Paper 3 2016', level: 'A-Level', subject: 'Geography', year: '2016', filePath: '/documents/gce/A-Level/Geography/2016/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2015-p1', title: 'Paper 1 2015', level: 'A-Level', subject: 'Geography', year: '2015', filePath: '/documents/gce/A-Level/Geography/2015/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2015-p2', title: 'Paper 2 2015', level: 'A-Level', subject: 'Geography', year: '2015', filePath: '/documents/gce/A-Level/Geography/2015/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-geography-2015-p3', title: 'Paper 3 2015', level: 'A-Level', subject: 'Geography', year: '2015', filePath: '/documents/gce/A-Level/Geography/2015/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2024-p1', title: 'Paper 1 2024', level: 'A-Level', subject: 'Information and Communication Technology', year: '2024', filePath: '/documents/gce/A-Level/Information and Communication Technology/2024/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Information and Communication Technology', year: '2024', filePath: '/documents/gce/A-Level/Information and Communication Technology/2024/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Information and Communication Technology', year: '2020', filePath: '/documents/gce/A-Level/Information and Communication Technology/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2019-p1', title: 'Paper 1 2019', level: 'A-Level', subject: 'Information and Communication Technology', year: '2019', filePath: '/documents/gce/A-Level/Information and Communication Technology/2019/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Information and Communication Technology', year: '2019', filePath: '/documents/gce/A-Level/Information and Communication Technology/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2016-p2', title: 'Paper 2 2016', level: 'A-Level', subject: 'Information and Communication Technology', year: '2016', filePath: '/documents/gce/A-Level/Information and Communication Technology/2016/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-information-and-communication-technology-2015-p2', title: 'Paper 2 2015', level: 'A-Level', subject: 'Information and Communication Technology', year: '2015', filePath: '/documents/gce/A-Level/Information and Communication Technology/2015/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Physics', year: '2019', filePath: '/documents/gce/A-Level/Physics/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2016-p2', title: 'Paper 2 2016', level: 'A-Level', subject: 'Physics', year: '2016', filePath: '/documents/gce/A-Level/Physics/2016/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2015-p2', title: 'Paper 2 2015', level: 'A-Level', subject: 'Physics', year: '2015', filePath: '/documents/gce/A-Level/Physics/2015/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2014-p2', title: 'Paper 2 2014', level: 'A-Level', subject: 'Physics', year: '2014', filePath: '/documents/gce/A-Level/Physics/2014/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2013-p2', title: 'Paper 2 2013', level: 'A-Level', subject: 'Physics', year: '2013', filePath: '/documents/gce/A-Level/Physics/2013/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2012-p2', title: 'Paper 2 2012', level: 'A-Level', subject: 'Physics', year: '2012', filePath: '/documents/gce/A-Level/Physics/2012/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2011-p2', title: 'Paper 2 2011', level: 'A-Level', subject: 'Physics', year: '2011', filePath: '/documents/gce/A-Level/Physics/2011/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2010-p2', title: 'Paper 2 2010', level: 'A-Level', subject: 'Physics', year: '2010', filePath: '/documents/gce/A-Level/Physics/2010/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2009-p2', title: 'Paper 2 2009', level: 'A-Level', subject: 'Physics', year: '2009', filePath: '/documents/gce/A-Level/Physics/2009/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2008-p2', title: 'Paper 2 2008', level: 'A-Level', subject: 'Physics', year: '2008', filePath: '/documents/gce/A-Level/Physics/2008/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2007-p2', title: 'Paper 2 2007', level: 'A-Level', subject: 'Physics', year: '2007', filePath: '/documents/gce/A-Level/Physics/2007/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2006-p2', title: 'Paper 2 2006', level: 'A-Level', subject: 'Physics', year: '2006', filePath: '/documents/gce/A-Level/Physics/2006/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2005-p2', title: 'Paper 2 2005', level: 'A-Level', subject: 'Physics', year: '2005', filePath: '/documents/gce/A-Level/Physics/2005/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2004-p2', title: 'Paper 2 2004', level: 'A-Level', subject: 'Physics', year: '2004', filePath: '/documents/gce/A-Level/Physics/2004/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2003-p2', title: 'Paper 2 2003', level: 'A-Level', subject: 'Physics', year: '2003', filePath: '/documents/gce/A-Level/Physics/2003/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2002-p2', title: 'Paper 2 2002', level: 'A-Level', subject: 'Physics', year: '2002', filePath: '/documents/gce/A-Level/Physics/2002/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-physics-2001-p2', title: 'Paper 2 2001', level: 'A-Level', subject: 'Physics', year: '2001', filePath: '/documents/gce/A-Level/Physics/2001/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2024-p1', title: 'Paper 1 2024', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2024', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2024/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2024-p2', title: 'Paper 2 2024', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2024', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2024/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2024-p3', title: 'Paper 3 2024', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2024', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2024/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2020', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2020-p3', title: 'Paper 3 2020', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2020', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2020/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2019', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2019-p3', title: 'Paper 3 2019', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2019', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2019/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2016-p2', title: 'Paper 2 2016', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2016', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2016/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-pure-mathematics-with-mechanics-2016-p3', title: 'Paper 3 2016', level: 'A-Level', subject: 'Pure Mathematics with Mechanics', year: '2016', filePath: '/documents/gce/A-Level/Pure Mathematics with Mechanics/2016/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-religious-studies-2020-p1', title: 'Paper 1 2020', level: 'A-Level', subject: 'Religious Studies', year: '2020', filePath: '/documents/gce/A-Level/Religious Studies/2020/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-religious-studies-2019-p1', title: 'Paper 1 2019', level: 'A-Level', subject: 'Religious Studies', year: '2019', filePath: '/documents/gce/A-Level/Religious Studies/2019/paper1.pdf', examType: 'GCE' },
  { id: 'gce-al-religious-studies-2019-p2', title: 'Paper 2 2019', level: 'A-Level', subject: 'Religious Studies', year: '2019', filePath: '/documents/gce/A-Level/Religious Studies/2019/paper2.pdf', examType: 'GCE' },
  { id: 'gce-al-religious-studies-2019-p3', title: 'Paper 3 2019', level: 'A-Level', subject: 'Religious Studies', year: '2019', filePath: '/documents/gce/A-Level/Religious Studies/2019/paper3.pdf', examType: 'GCE' },
  { id: 'gce-al-religious-studies-2018-p2', title: 'Paper 2 2018', level: 'A-Level', subject: 'Religious Studies', year: '2018', filePath: '/documents/gce/A-Level/Religious Studies/2018/paper2.pdf', examType: 'GCE' },
];

export default function GcePage() {
  const [selectedLevel, setSelectedLevel] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [downloadingDocId, setDownloadingDocId] = useState<string | null>(null);
  const { toast } = useToast();
  const [documentsLoading] = useState(false);

  const subjects = selectedLevel === 'O-Level' ? oLevelSubjects : aLevelSubjects;

  const handleLevelChange = (value: string) => {
    setSelectedLevel(value);
    setSelectedSubject(null);
  };

  const filteredDocuments = documents.filter(doc =>
    (!selectedLevel || doc.level === selectedLevel) &&
    (!selectedSubject || doc.subject === selectedSubject) &&
    (!selectedYear || doc.year === selectedYear)
  );

  const handleDownload = async (doc: Document) => {
    setDownloadingDocId(doc.id);
    try {
      window.open(doc.filePath, '_blank');
    } catch (error: any) {
      console.error('Download error:', error);
      toast({ variant: 'destructive', title: 'Download Failed',
        description: 'The file may not exist at the specified path.' });
    } finally {
      setTimeout(() => setDownloadingDocId(null), 1000);
    }
  };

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
            <Select onValueChange={handleLevelChange} value={selectedLevel || ''}>
              <SelectTrigger><SelectValue placeholder="Select Level (O/A)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="O-Level">O-Level</SelectItem>
                <SelectItem value="A-Level">A-Level</SelectItem>
              </SelectContent>
            </Select>
            <Select onValueChange={setSelectedSubject} value={selectedSubject || ''} disabled={!selectedLevel}>
              <SelectTrigger><SelectValue placeholder="Select Subject" /></SelectTrigger>
              <SelectContent>
                {subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select onValueChange={setSelectedYear} value={selectedYear || ''}>
              <SelectTrigger><SelectValue placeholder="Select Year" /></SelectTrigger>
              <SelectContent>
                {availableYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div>
        <h2 className="text-2xl font-semibold mb-4">
          Available Documents{filteredDocuments.length > 0 && ` (${filteredDocuments.length})`}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {documentsLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Card key={i}>
                <CardHeader><Skeleton className="h-5 w-3/4" /></CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-4 w-1/3" />
                </CardContent>
              </Card>
            ))
          ) : filteredDocuments.length > 0 ? (
            filteredDocuments.map(doc => (
              <Card key={doc.id} className="flex flex-col">
                <CardHeader>
                  <CardTitle className="text-lg">{doc.title}</CardTitle>
                </CardHeader>
                <CardContent className="flex-grow space-y-2 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2"><Layers className="h-4 w-4" />{doc.level}</div>
                  <div className="flex items-center gap-2"><Book className="h-4 w-4" />{doc.subject}</div>
                  <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />{doc.year}</div>
                </CardContent>
                <CardContent>
                  <Button className="w-full" onClick={() => handleDownload(doc)}
                    disabled={downloadingDocId === doc.id}>
                    {downloadingDocId === doc.id
                      ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Preparing...</>
                      : <><Download className="mr-2 h-4 w-4" />Download</>
                    }
                  </Button>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="col-span-full text-center py-12 text-muted-foreground">
              <p>No documents match your filter criteria.</p>
              <p className="text-sm">Try adjusting your search or check back later.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
