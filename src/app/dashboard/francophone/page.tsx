'use client';

import { useState } from 'react';
import {
  Card, CardContent, CardDescription, CardHeader, CardTitle,
} from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Download, Book, Calendar, Loader2 } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';

type FrancoDoc = {
  id: string;
  title: string;
  subject: string;
  year: string;
  examType: 'BAC' | 'Probatoire' | 'BEPC';
  filePath: string;
};

const francoDocuments: FrancoDoc[] = [
  { id: 'fr-all-subjects-hubs-2009-p1', title: 'ALLEMAND BAC A 2009', subject: 'All Subjects (hubs)', year: '2009', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ALLEMAND BAC A 2009 - 26__Bac_2009_All_TA.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1', title: 'ANGLAIS BAC A 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC A 2014 - Cameroun-2014-Anglais-BAC-serie-A.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p1', title: 'ANGLAIS BAC A 2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC A 2015 - Cameroun-2015-Anglais-BAC-serie-A.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1', title: 'ANGLAIS BAC A 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC A 2016 - Cameroun-2016-Anglais-BAC-serie-A.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1', title: 'ANGLAIS BAC A 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC A 2017 - Cameroun-2017-BAC-Anglais-Serie-A.pdf' },
  { id: 'fr-all-subjects-hubs-2000-p1', title: 'ANGLAIS BAC C D 2000', subject: 'All Subjects (hubs)', year: '2000', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2000 - Anglais-bac-C-D-2000.pdf' },
  { id: 'fr-all-subjects-hubs-2001-p1', title: 'ANGLAIS BAC C D 2001', subject: 'All Subjects (hubs)', year: '2001', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2001 - Anglais-bac-C-D-2001.pdf' },
  { id: 'fr-all-subjects-hubs-2002-p1', title: 'ANGLAIS BAC C D 2002', subject: 'All Subjects (hubs)', year: '2002', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2002 - Anglais-bac-C-D-2002.pdf' },
  { id: 'fr-all-subjects-hubs-2003-p1', title: 'ANGLAIS BAC C D 2003', subject: 'All Subjects (hubs)', year: '2003', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2003 - Anglais-bac-C-D-2003.pdf' },
  { id: 'fr-all-subjects-hubs-2004-p1', title: 'ANGLAIS BAC C D 2004', subject: 'All Subjects (hubs)', year: '2004', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2004 - Anglais-bac-C-D-2004.pdf' },
  { id: 'fr-all-subjects-hubs-2010-p1', title: 'ANGLAIS BAC C D 2010', subject: 'All Subjects (hubs)', year: '2010', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2010 - Anglais-bac-C-D-2010.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1', title: 'ANGLAIS BAC C D 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2011 - Anglais-bac-C-D-2011.pdf' },
  { id: 'fr-all-subjects-hubs-2012-p1', title: 'ANGLAIS BAC C D 2012', subject: 'All Subjects (hubs)', year: '2012', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2012 - Anglais-bac-C-D-2012.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-2', title: 'ANGLAIS BAC C D 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2014 - Anglais-bac-C-D-2014.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-3', title: 'ANGLAIS BAC C D 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2014 - Anglais-bac-C-D-2015.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-2', title: 'ANGLAIS BAC C D 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/ANGLAIS BAC C D 2017 - Cameroun-2017-BAC-Anglais-Series-C-D-TI-E.pdf' },
  { id: 'fr-all-subjects-hubs-2008-p1', title: 'CHIMIE PROBATOIRE C D 2008', subject: 'All Subjects (hubs)', year: '2008', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/CHIMIE PROBATOIRE C D 2008 - Chimie-ProbatC D-2008.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1-2', title: 'CHIMIE PROBATOIRE C D 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/CHIMIE PROBATOIRE C D 2011 - Chimie-ProbatC D-2011.pdf' },
  { id: 'fr-all-subjects-hubs-2013-p1', title: 'CHIMIE PROBATOIRE C D 2013', subject: 'All Subjects (hubs)', year: '2013', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/CHIMIE PROBATOIRE C D 2013 - Chimie-ProbatC D-2013.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-3', title: 'LANGUE FRANCAICE BAC A 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LANGUE FRANCAICE BAC A 2017 - Cameroun-2017-BAC-Langue-francaise-Series-A-ABI.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-4', title: 'LANGUE FRANÇAISE BAC C 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LANGUE FRANÇAISE BAC C 2017 - Cameroun-2017-BAC-Langue-francaise-Series-C-E.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p1-2', title: 'LITTERATURE BAC A 2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LITTERATURE BAC A 2015 - Cameroun-2015-Litterature-serie-A.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1-2', title: 'LITTERATURE BAC A 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LITTERATURE BAC A 2016 - Cameroun-2016-Litterature-series-A-BI.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-5', title: 'LITTERATURE BAC A 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LITTERATURE BAC A 2017 - Cameroun-2017-BAC-Litterature-ou-culture-generale-Series-A-ABI.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-6', title: 'LITTERATURE BAC C 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/LITTERATURE BAC C 2017 - Cameroun-2017-BAC-Litterature-ou-culture-generale-Series-C-E.pdf' },
  { id: 'fr-all-subjects-hubs-2009-p1-2', title: 'MATHEMATIQUES Baccalauréat A 2009', subject: 'All Subjects (hubs)', year: '2009', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2009 - epreuv_bac_a_2009.pdf' },
  { id: 'fr-all-subjects-hubs-2010-p1-2', title: 'MATHEMATIQUES Baccalauréat A 2010', subject: 'All Subjects (hubs)', year: '2010', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2010 - epreuv_bac_a_2010.pdf' },
  { id: 'fr-all-subjects-hubs-2012-p1-2', title: 'MATHEMATIQUES Baccalauréat A 2012', subject: 'All Subjects (hubs)', year: '2012', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2012 - epreuv_bac_a_2012.pdf' },
  { id: 'fr-all-subjects-hubs-2013-p1-2', title: 'MATHEMATIQUES Baccalauréat A 2013', subject: 'All Subjects (hubs)', year: '2013', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2013 - epreuv_bac_a_2013.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-4', title: 'MATHEMATIQUES Baccalauréat A 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2014 - epreuv_bac_A_2014.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1-3', title: 'MATHEMATIQUES Baccalauréat A 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat A 2016 - BAC_A_Cameroun2016-1.pdf' },
  { id: 'fr-all-subjects-hubs-2009-p1-3', title: 'MATHEMATIQUES Baccalauréat C 2009', subject: 'All Subjects (hubs)', year: '2009', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat C 2009 - epreuv_bac_c_2009.pdf' },
  { id: 'fr-all-subjects-hubs-2013-p1-3', title: 'MATHEMATIQUES Baccalauréat C 2013', subject: 'All Subjects (hubs)', year: '2013', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat C 2013 - eepreuv_bac_c_2013-www.easy-maths.org_.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1-4', title: 'MATHEMATIQUES Baccalauréat C 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat C 2016 - BAC_C_Cameroun2016.pdf' },
  { id: 'fr-all-subjects-hubs-2009-p1-4', title: 'MATHEMATIQUES Baccalauréat D-TI 2009', subject: 'All Subjects (hubs)', year: '2009', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2009 - epreuv_bac_d_2009.pdf' },
  { id: 'fr-all-subjects-hubs-2010-p1-3', title: 'MATHEMATIQUES Baccalauréat D-TI 2010', subject: 'All Subjects (hubs)', year: '2010', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2010 - epreuv_bac_d_2010.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1-3', title: 'MATHEMATIQUES Baccalauréat D-TI 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2011 - epreuv_bac_d_2011.pdf' },
  { id: 'fr-all-subjects-hubs-2012-p1-3', title: 'MATHEMATIQUES Baccalauréat D-TI 2012', subject: 'All Subjects (hubs)', year: '2012', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2012 - epreuv_bac_d_2012.pdf' },
  { id: 'fr-all-subjects-hubs-2013-p1-4', title: 'MATHEMATIQUES Baccalauréat D-TI 2013', subject: 'All Subjects (hubs)', year: '2013', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2013 - epreuv_bac_d_2013-www.easy-maths.org_.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-5', title: 'MATHEMATIQUES Baccalauréat D-TI 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2014 - epreuv_bac_d_2014.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p1-3', title: 'MATHEMATIQUES Baccalauréat D-TI 2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2015 - epreuv_bac_d_2015.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1-5', title: 'MATHEMATIQUES Baccalauréat D-TI 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHEMATIQUES Baccalauréat D-TI 2016 - BAC_D_Cameroun2016-1-1.pdf' },
  { id: 'fr-all-subjects-hubs-1984-p1', title: 'MATHS BAC C 1984', subject: 'All Subjects (hubs)', year: '1984', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1984 - document4.pdf' },
  { id: 'fr-all-subjects-hubs-1985-p1', title: 'MATHS BAC C 1985', subject: 'All Subjects (hubs)', year: '1985', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1985 - document5.pdf' },
  { id: 'fr-all-subjects-hubs-1987-p1', title: 'MATHS BAC C 1987', subject: 'All Subjects (hubs)', year: '1987', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1987 - document7.pdf' },
  { id: 'fr-all-subjects-hubs-1988-p1', title: 'MATHS BAC C 1988', subject: 'All Subjects (hubs)', year: '1988', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1988 - document8.pdf' },
  { id: 'fr-all-subjects-hubs-1989-p1', title: 'MATHS BAC C 1989', subject: 'All Subjects (hubs)', year: '1989', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1989 - document9.pdf' },
  { id: 'fr-all-subjects-hubs-1990-p1', title: 'MATHS BAC C 1990', subject: 'All Subjects (hubs)', year: '1990', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1990 - document10.pdf' },
  { id: 'fr-all-subjects-hubs-1993-p1', title: 'MATHS BAC C 1993', subject: 'All Subjects (hubs)', year: '1993', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 1993 - document3.pdf' },
  { id: 'fr-all-subjects-hubs-2010-p1-4', title: 'MATHS BAC C 2010', subject: 'All Subjects (hubs)', year: '2010', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 2010 - epreuv_bac_c_2010.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1-4', title: 'MATHS BAC C 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 2011 - epreuv_bac_c_2011.pdf' },
  { id: 'fr-all-subjects-hubs-2012-p1-4', title: 'MATHS BAC C 2012', subject: 'All Subjects (hubs)', year: '2012', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 2012 - epreuv_bac_c_2012.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-6', title: 'MATHS BAC C 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS BAC C 2014 - epreuv_bac_c_2014-1.pdf' },
  { id: 'fr-all-subjects-hubs-2009-p1-5', title: 'MATHS PROBATOIRE A 2009', subject: 'All Subjects (hubs)', year: '2009', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS PROBATOIRE A 2009 - PROBAT-A-2009.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1-5', title: 'MATHS PROBATOIRE A 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS PROBATOIRE A 2011 - PROBAT-A-2011.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-7', title: 'MATHS PROBATOIRE C 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHS PROBATOIRE C 2014 - PROBAT-C-2014.pdf' },
  { id: 'fr-all-subjects-hubs-1999-p1', title: 'MATHÉMATIQUES PROBATOIRE C 1999', subject: 'All Subjects (hubs)', year: '1999', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/MATHÉMATIQUES PROBATOIRE C 1999 - Probatoire-C-Maths-1999-2018.pdf' },
  { id: 'fr-all-subjects-hubs-Unknown-p1', title: 'no12_08_sept_2024_sujetexa.com_', subject: 'All Subjects (hubs)', year: 'Unknown', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/no12_08_sept_2024_sujetexa.com_.pdf' },
  { id: 'fr-all-subjects-hubs-Unknown-p1-2', title: 'no15_08_sept_2024_sujetexa.com_', subject: 'All Subjects (hubs)', year: 'Unknown', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/no15_08_sept_2024_sujetexa.com_.pdf' },
  { id: 'fr-all-subjects-hubs-Unknown-p1-3', title: 'no3_29_janv_2025_sujetexa.com_', subject: 'All Subjects (hubs)', year: 'Unknown', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/no3_29_janv_2025_sujetexa.com_.pdf' },
  { id: 'fr-all-subjects-hubs-2016-p1-6', title: 'PHILOSOPHIE BAC A 2016', subject: 'All Subjects (hubs)', year: '2016', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHILOSOPHIE BAC A 2016 - Cameroun-2016-Philo-series-A-ABI.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-7', title: 'PHILOSOPHIE BAC A 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHILOSOPHIE BAC A 2017 - Cameroun-2017-BAC-Philo-Series-A-ABI.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p1-4', title: 'PHILOSOPHIE BAC D 2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHILOSOPHIE BAC D 2015 - Cameroun-2015-Philosophie-series-D-TI.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-8', title: 'PHYSIQUE BAC C 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHYSIQUE BAC C 2017 - Cameroun-2017-BAC-Physique-Serie-C.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p1-5', title: 'PHYSIQUE BAC D 2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHYSIQUE BAC D 2015 - BACC2015DSVT.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-9', title: 'PHYSIQUE PROBATOIRE C 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/PHYSIQUE PROBATOIRE C 2017 - PROBATC_Physique2017.pdf' },
  { id: 'fr-all-subjects-hubs-2017-p1-10', title: 'SVT BAC C 2017', subject: 'All Subjects (hubs)', year: '2017', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BAC C 2017 - Cameroun-2017-BAC-SVT-Series-C-TI.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p2', title: 'SVT BAC D 2014 SUJET 2', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BAC D 2014 SUJET 2 - Cameroun-2014-Bac-Serie-D-SVT-Sujet2.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-8', title: 'SVT BAC D 2014 SUJET1', subject: 'All Subjects (hubs)', year: '2014', examType: 'BAC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BAC D 2014 SUJET1 - Cameroun-2014-Bac-Serie-D-SVT-Sujet1.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p2-2', title: 'SVT BEPC SUJET 2-2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BEPC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BEPC SUJET 2-2014 - Cameroun-2014-BEPC-SVT-Sujet2.pdf' },
  { id: 'fr-all-subjects-hubs-2015-p2', title: 'SVT BEPC SUJET 2-2015', subject: 'All Subjects (hubs)', year: '2015', examType: 'BEPC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BEPC SUJET 2-2015 - Cameroun-2015-BEPC-SVT-Sujet2.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-9', title: 'SVT BEPC SUJET1-2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'BEPC', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT BEPC SUJET1-2014 - Cameroun-2014-BEPC-SVT-Sujet1.pdf' },
  { id: 'fr-all-subjects-hubs-2011-p1-6', title: 'SVT PROBATOIRE A 2011', subject: 'All Subjects (hubs)', year: '2011', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT PROBATOIRE A 2011 - SVT-ProbatA-2011.pdf' },
  { id: 'fr-all-subjects-hubs-2014-p1-10', title: 'SVT PROBATOIRE A 2014', subject: 'All Subjects (hubs)', year: '2014', examType: 'Probatoire', filePath: '/documents/francophone/francophone/All Subjects (hubs)/SVT PROBATOIRE A 2014 - SVT-ProbatA-2014.pdf' },
];

const allSubjects = ['All Subjects (hubs)'];
const examTypes = ['BAC', 'Probatoire', 'BEPC'];

export default function FrancophonePage() {
  const [selectedExam, setSelectedExam] = useState<string | null>(null);
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const { toast } = useToast();

  const years = [...new Set(francoDocuments.map(d => d.year))].sort((a,b)=>b.localeCompare(a));

  const filtered = francoDocuments.filter(d =>
    (!selectedExam    || d.examType === selectedExam) &&
    (!selectedSubject || d.subject  === selectedSubject) &&
    (!selectedYear    || d.year     === selectedYear)
  );

  const handleDownload = async (doc: FrancoDoc) => {
    setDownloadingId(doc.id);
    try {
      window.open(doc.filePath, '_blank');
    } catch (e: any) {
      toast({ variant: 'destructive', title: 'Download Failed',
        description: 'The file may not exist at the specified path.' });
    } finally {
      setTimeout(() => setDownloadingId(null), 1000);
    }
  };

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
            <Select onValueChange={setSelectedExam} value={selectedExam || ''}>
              <SelectTrigger><SelectValue placeholder="Exam Type" /></SelectTrigger>
              <SelectContent>
                {examTypes.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select onValueChange={setSelectedSubject} value={selectedSubject || ''}>
              <SelectTrigger><SelectValue placeholder="Subject" /></SelectTrigger>
              <SelectContent>
                {allSubjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
            <Select onValueChange={setSelectedYear} value={selectedYear || ''}>
              <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
              <SelectContent>
                {years.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="mt-3 flex gap-2">
            <Button variant="outline" size="sm" onClick={() => {
              setSelectedExam(null); setSelectedSubject(null); setSelectedYear(null);
            }}>Clear Filters</Button>
            <span className="text-sm text-muted-foreground self-center">
              {filtered.length} of {francoDocuments.length} papers
            </span>
          </div>
        </CardContent>
      </Card>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length > 0 ? filtered.map(doc => (
          <Card key={doc.id} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base leading-tight">{doc.title}</CardTitle>
            </CardHeader>
            <CardContent className="flex-grow space-y-1 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Book className="h-4 w-4" />{doc.examType}</div>
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4" />{doc.year}</div>
            </CardContent>
            <CardContent>
              <Button className="w-full" onClick={() => handleDownload(doc)}
                disabled={downloadingId === doc.id}>
                {downloadingId === doc.id
                  ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Preparing...</>
                  : <><Download className="mr-2 h-4 w-4" />Download</>
                }
              </Button>
            </CardContent>
          </Card>
        )) : (
          <div className="col-span-full text-center py-12 text-muted-foreground">
            <p>No documents match your filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}
