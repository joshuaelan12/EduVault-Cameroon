// Content for the public exam information pages (/exams and /exams/[slug]).
//
// Facts were checked against public sources in December 2026 (Cameroon Tribune,
// MINESUP and MINESEC notices, the Prime Ministry's decree register, Wikipedia
// and university listings). Exact dates, fees and pass marks change from year
// to year, so each page points students to the official body for current details.

export type ExamCategory =
  | 'Anglophone Secondary'
  | 'Francophone Secondary'
  | 'Technical'
  | 'University'
  | 'Competitive Entrance'
  | 'Primary';

export type ExamIcon =
  | 'book'
  | 'graduation'
  | 'school'
  | 'landmark'
  | 'award'
  | 'wrench'
  | 'trophy'
  | 'pencil'
  | 'scroll';

export type ExamImage = {
  src: string;
  alt: string;
  credit: string;
  license: string;
  sourceUrl: string;
};

export type ExamVideo = { id: string; title: string; channel: string };

export type Exam = {
  slug: string;
  name: string;
  shortName: string;
  category: ExamCategory;
  language: 'English' | 'French' | 'English & French';
  tagline: string;
  summary: string;
  /** Tailwind gradient classes used for the hero and cards. */
  gradient: string;
  /** Tailwind text colour used for small accents on light backgrounds. */
  accent: string;
  icon: ExamIcon;
  image?: ExamImage;
  quickFacts: { label: string; value: string }[];
  overview: string[];
  history: { year: string; title: string; text: string }[];
  structure: { title: string; text?: string; items?: string[] }[];
  grading?: {
    caption: string;
    headers: string[];
    rows: string[][];
    note?: string;
  };
  requirements: string[];
  steps: { title: string; text: string }[];
  calendar: { period: string; event: string }[];
  tips: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  videos: ExamVideo[];
  officialLinks: { label: string; href: string }[];
  relatedSlugs: string[];
};

const commons = (file: string, width = 1600) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${file}?width=${width}`;
const commonsPage = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

const IMAGES = {
  bueaFromFako: {
    src: commons('Buea_from_Fako.jpg'),
    alt: 'The town of Buea seen from the slopes of Mount Cameroon',
    credit: 'Buea from Fako',
    license: 'CC BY-SA 2.5',
    sourceUrl: commonsPage('Buea_from_Fako.jpg'),
  },
  ubEntrance: {
    src: commons('University_of_Buea.jpg'),
    alt: 'The entrance of the University of Buea',
    credit: 'University of Buea',
    license: 'CC BY-SA 4.0',
    sourceUrl: commonsPage('University_of_Buea.jpg'),
  },
  ubCampusB: {
    src: commons('University_of_Buea_Campus_B.jpg'),
    alt: 'Faculty of Health Sciences building, University of Buea',
    credit: 'University of Buea Campus B',
    license: 'CC0',
    sourceUrl: commonsPage('University_of_Buea_Campus_B.jpg'),
  },
  ubaBambili: {
    src: commons('Bambili,_university_of_Bamenda.jpg'),
    alt: 'The University of Bamenda campus at Bambili',
    credit: 'Bambili, University of Bamenda (Jong Courage)',
    license: 'CC BY-SA 4.0',
    sourceUrl: commonsPage('Bambili,_university_of_Bamenda.jpg'),
  },
  yaoundeOne: {
    src: commons('Universit%C3%A9_de_Yaound%C3%A9_I.jpg'),
    alt: 'An administrative building of the University of Yaoundé I',
    credit: 'Université de Yaoundé I',
    license: 'CC BY-SA 4.0',
    sourceUrl: commonsPage('Universit%C3%A9_de_Yaound%C3%A9_I.jpg'),
  },
  bamendaAvenue: {
    src: commons('Commercial_Avenue,_Bamenda,_Cameroon.jpg'),
    alt: 'Commercial Avenue in Bamenda',
    credit: 'Commercial Avenue, Bamenda',
    license: 'CC BY-SA 4.0',
    sourceUrl: commonsPage('Commercial_Avenue,_Bamenda,_Cameroon.jpg'),
  },
} satisfies Record<string, ExamImage>;

export const CAMPUS_IMAGES = IMAGES;

const VIDEOS = {
  gceExamHall: {
    id: 'i2YOzPyQsMk',
    title: 'How to answer all Cameroon GCE questions in the examination hall',
    channel: 'YouTube',
  },
  aceEveryExam: {
    id: '1OO8j3lz-i8',
    title: 'Learn how to ace every exam (in 6 minutes)',
    channel: 'YouTube',
  },
  studyEffectively: {
    id: 'nqRkroZXitw',
    title: 'How to study effectively for exams (proven tips from a top student)',
    channel: 'YouTube',
  },
  ubCampusTour: {
    id: '4ETYfHZrB8E',
    title: 'University of Buea, Cameroon – campus tour',
    channel: 'YouTube',
  },
  ubFromTheAir: {
    id: '6Mrwa_q62ZQ',
    title: 'University of Buea from the air',
    channel: 'YouTube',
  },
  discoverUba: {
    id: '0-SNliCwhCE',
    title: 'Discover the University of Bamenda',
    channel: 'YouTube',
  },
} satisfies Record<string, ExamVideo>;

export const STUDY_VIDEOS: ExamVideo[] = [VIDEOS.aceEveryExam, VIDEOS.studyEffectively, VIDEOS.gceExamHall];

const LINKS = {
  gceBoard: { label: 'Cameroon GCE Board (camgceb.org)', href: 'https://www.camgceb.org' },
  minesec: { label: 'Ministry of Secondary Education – MINESEC', href: 'https://www.minesec.gov.cm' },
  minesup: { label: 'Ministry of Higher Education – MINESUP (concours notices)', href: 'https://www.minesup.gov.cm' },
  obc: { label: 'Office du Baccalauréat du Cameroun (obc.cm)', href: 'https://www.obc.cm' },
  ub: { label: 'University of Buea (ubuea.cm)', href: 'https://www.ubuea.cm' },
  uba: { label: 'University of Bamenda (uniba.cm)', href: 'https://www.uniba.cm' },
};

const GCE_HISTORY = [
  {
    year: '1960s–1970s',
    title: 'The London GCE',
    text: 'Students in the English-speaking regions (then West Cameroon) wrote the General Certificate of Education set by the University of London, the same British-style O and A Level system used across the Commonwealth.',
  },
  {
    year: 'Late 1970s',
    title: 'A Cameroonian GCE',
    text: 'The London papers were replaced by a Cameroon GCE organised by the Ministry of National Education in Yaoundé. Many teachers and parents felt the exam needed its own independent board to protect its standards.',
  },
  {
    year: 'Early 1990s',
    title: 'The campaign for a board',
    text: 'Teachers’ unions, parents and religious authorities in the Anglophone community campaigned for an autonomous examination body. Their pressure is a well-known chapter in the history of Cameroonian education.',
  },
  {
    year: '1 July 1993',
    title: 'The GCE Board is created',
    text: 'Presidential Decree No. 93/172 created the Cameroon GCE Board, with its headquarters in Buea. Its chairman was installed in October 1993.',
  },
  {
    year: 'June 1994',
    title: 'First GCE Board examinations',
    text: 'The Board organised its first O and A Level examinations in general education subjects. Technical education subjects followed in June 1995.',
  },
  {
    year: '2018–2019',
    title: 'Reorganisation',
    text: 'Decree No. 2018/614 of 22 October 2018, amended by Decree No. 2019/100 of 4 March 2019, reorganised the Board and brought in the Technical and Vocational Education Examinations (TVEE).',
  },
];

export const EXAMS: Exam[] = [
  // ───────────────────────────── GCE O LEVEL ─────────────────────────────
  {
    slug: 'gce-o-level',
    name: 'GCE Ordinary Level',
    shortName: 'GCE O Level',
    category: 'Anglophone Secondary',
    language: 'English',
    tagline: 'The certificate that closes the first cycle of Anglophone secondary school.',
    summary:
      'Written at the end of Form Five. Your O Level results decide your entry into high school (Lower Sixth) and are asked for in many jobs and training schools.',
    gradient: 'from-blue-700 via-blue-800 to-indigo-900',
    accent: 'text-blue-700',
    icon: 'book',
    image: IMAGES.bueaFromFako,
    quickFacts: [
      { label: 'Organised by', value: 'Cameroon GCE Board, Buea' },
      { label: 'Usually written in', value: 'Form Five' },
      { label: 'Main session', value: 'May – June' },
      { label: 'Pass grades', value: 'A, B, C' },
    ],
    overview: [
      'The General Certificate of Education Ordinary Level (GCE O Level) is the main public examination at the end of the first cycle of secondary education in the Anglophone sub-system of Cameroon. Most candidates write it in Form Five, after five years of secondary school, but private (external) candidates can register too.',
      'Each subject is graded on its own, so your certificate lists every subject you passed and the grade you obtained. That makes the O Level flexible: you can strengthen a weak subject by rewriting it in a later session.',
      'Good O Level results open the door to high school. Most high schools ask for at least four O Level passes, and many expect English Language and Mathematics among them, especially for science and commercial streams.',
    ],
    history: GCE_HISTORY,
    structure: [
      {
        title: 'Commonly written subjects',
        text: 'Schools usually present candidates in 8 to 11 subjects. Popular choices include:',
        items: [
          'English Language',
          'French',
          'Mathematics',
          'Additional Mathematics',
          'Biology',
          'Chemistry',
          'Physics',
          'Human Biology',
          'Computer Science',
          'Economics',
          'Commerce',
          'Geography',
          'History',
          'Literature in English',
          'Religious Studies',
          'Food Science & Nutrition',
          'Citizenship Education',
          'Accounting',
        ],
      },
      {
        title: 'How the papers are set out',
        text: 'Most subjects have a multiple-choice paper (Paper 1) and one or more structured or essay papers (Paper 2, Paper 3). Science subjects also have a practical paper, which is usually written a few weeks before the main written session.',
      },
      {
        title: 'Where the exam is written',
        text: 'The Board sets up examination centres across all ten regions. School candidates write in their school or a nearby centre; private candidates are assigned a centre when they register.',
      },
    ],
    grading: {
      caption: 'O Level grades',
      headers: ['Grade', 'Meaning'],
      rows: [
        ['A', 'Pass – highest grade'],
        ['B', 'Pass'],
        ['C', 'Pass – lowest passing grade'],
        ['D, E', 'Below pass standard'],
        ['U', 'Ungraded (fail)'],
      ],
      note: 'A pass in an O Level subject is shown on the certificate as A, B or C. Check the Board’s current regulations for how lower grades are recorded.',
    },
    requirements: [
      'School candidates are registered through their school, usually in Form Five.',
      'Private (external) candidates register on their own at an approved registration centre.',
      'A valid birth certificate and recent passport photographs are normally needed.',
      'Registration fees are paid per candidate each year; the Board announces the amount and deadline at the start of the registration period.',
    ],
    steps: [
      { title: 'Register', text: 'Registration usually opens in the first term of the school year and closes early in the new year. Choose your subjects carefully: you cannot add new ones after the deadline.' },
      { title: 'Collect your candidate details', text: 'Your school or centre gives you your candidate number and timetable. Check that your name and subjects are spelled correctly.' },
      { title: 'Write the practicals', text: 'Science practicals are usually scheduled in May, before the written papers.' },
      { title: 'Write the main papers', text: 'The written session normally runs through late May and June.' },
      { title: 'Check your results', text: 'Results are usually published in July or August on the Board’s website and in the media, then collected at your centre.' },
    ],
    calendar: [
      { period: 'Oct – Feb', event: 'Registration (school and private candidates)' },
      { period: 'May', event: 'Practical examinations' },
      { period: 'Late May – June', event: 'Written papers' },
      { period: 'July – August', event: 'Results published' },
    ],
    tips: [
      { title: 'Start with past questions early', text: 'GCE questions follow clear patterns. Working through at least five years of past papers per subject shows you the topics that come up again and again.' },
      { title: 'Master Paper 1', text: 'The multiple-choice paper rewards wide coverage of the syllabus. Revise every topic briefly rather than a few topics in depth.' },
      { title: 'Practise under time', text: 'Write full papers in the real time allowed. Speed and planning matter as much as knowledge.' },
      { title: 'Do not neglect English and Maths', text: 'These two subjects are asked for by most high schools and employers. Give them daily practice.' },
    ],
    faqs: [
      { q: 'How many O Level passes do I need to go to high school?', a: 'Most high schools ask for at least four O Level passes. Science and commercial streams often require specific subjects, so check the admission notice of the school you want.' },
      { q: 'Can I rewrite a subject I failed?', a: 'Yes. Each subject is graded separately, so you can register again as a private candidate and write only the subjects you need.' },
      { q: 'When are O Level results released?', a: 'Results usually come out in July or August. They are published on the GCE Board website and announced in the national media.' },
      { q: 'Does Cameroon Past Questions have O Level papers?', a: 'Yes. After activating your account you can open O Level past papers by subject and year from your dashboard.' },
    ],
    videos: [VIDEOS.gceExamHall, VIDEOS.aceEveryExam],
    officialLinks: [LINKS.gceBoard, LINKS.minesec],
    relatedSlugs: ['gce-a-level', 'gce-technical-tvee', 'bepc'],
  },

  // ───────────────────────────── GCE A LEVEL ─────────────────────────────
  {
    slug: 'gce-a-level',
    name: 'GCE Advanced Level',
    shortName: 'GCE A Level',
    category: 'Anglophone Secondary',
    language: 'English',
    tagline: 'The university-entry certificate of the Anglophone sub-system.',
    summary:
      'Written at the end of Upper Sixth. Your A Level grades decide which university programmes and professional schools you can enter.',
    gradient: 'from-indigo-700 via-violet-800 to-purple-900',
    accent: 'text-indigo-700',
    icon: 'graduation',
    image: IMAGES.bueaFromFako,
    quickFacts: [
      { label: 'Organised by', value: 'Cameroon GCE Board, Buea' },
      { label: 'Usually written in', value: 'Upper Sixth' },
      { label: 'Main session', value: 'May – June' },
      { label: 'Pass grades', value: 'A to E' },
    ],
    overview: [
      'The General Certificate of Education Advanced Level (GCE A Level) is written at the end of high school, after two years in Lower Sixth and Upper Sixth. It is the main qualification for entering university and higher professional schools in the Anglophone sub-system.',
      'Candidates specialise in a small group of related subjects, called a series or combination (for example, Science, Arts or Commercial combinations). Universities and professional schools set their admission requirements around these subjects.',
      'For admission to higher education in Cameroon, you generally need at least two A Level passes. Competitive programmes such as medicine, engineering and teacher training also look at the grades you obtained.',
    ],
    history: GCE_HISTORY,
    structure: [
      {
        title: 'Typical subject combinations',
        text: 'Candidates usually take three to five subjects. Some common combinations are:',
        items: [
          'Science: Biology, Chemistry, Physics, Mathematics',
          'Pure science: Mathematics, Further Mathematics, Physics',
          'Arts: Literature in English, History, French, Religious Studies',
          'Commercial: Economics, Accounting, Business Management, Mathematics',
          'Social science: Economics, Geography, History, Philosophy',
          'Computing: Computer Science, Mathematics, Physics',
        ],
      },
      {
        title: 'How the papers are set out',
        text: 'Most subjects have two or three papers: a multiple-choice paper, a structured paper and an essay or problem-solving paper. Sciences also have practical papers, written before the main session.',
      },
    ],
    grading: {
      caption: 'A Level grades and university points',
      headers: ['Grade', 'Points used by many universities'],
      rows: [
        ['A', '5'],
        ['B', '4'],
        ['C', '3'],
        ['D', '2'],
        ['E', '1 – lowest pass'],
        ['U', 'Ungraded (fail)'],
      ],
      note: 'Many Cameroonian universities convert A Level grades into points like this to rank applicants. Each institution publishes its own admission rules, so always read the official notice.',
    },
    requirements: [
      'School candidates are registered by their high school in Upper Sixth.',
      'Private candidates can register at an approved centre.',
      'You need a birth certificate, passport photographs and the registration fee announced by the Board.',
      'Choose subjects that match the university programme you are aiming for.',
    ],
    steps: [
      { title: 'Pick your combination', text: 'Before Lower Sixth, choose subjects that fit your future programme. Medicine needs Biology and Chemistry, engineering needs Mathematics and Physics, and so on.' },
      { title: 'Register', text: 'Registration usually opens in the first term and closes early in the new year.' },
      { title: 'Write the practicals and papers', text: 'Practicals are usually in May and written papers in late May and June.' },
      { title: 'Get your results', text: 'Results normally come out in July or August.' },
      { title: 'Apply to university', text: 'Use your results to apply to universities and to sit competitive entrance examinations (concours) for professional schools.' },
    ],
    calendar: [
      { period: 'Oct – Feb', event: 'Registration' },
      { period: 'May', event: 'Practical examinations' },
      { period: 'Late May – June', event: 'Written papers' },
      { period: 'July – August', event: 'Results published' },
      { period: 'Aug – Oct', event: 'University admissions and concours' },
    ],
    tips: [
      { title: 'Depth over breadth', text: 'A Level questions test understanding. Learn why a method works, not only the steps.' },
      { title: 'Use the marking pattern', text: 'Past papers show how marks are shared between steps. Write your workings clearly so you earn method marks.' },
      { title: 'Plan essay answers', text: 'Spend a few minutes outlining each essay. A clear structure earns more marks than a long, unplanned answer.' },
      { title: 'Prepare for concours at the same time', text: 'Many professional school entrance exams use A Level topics. Your A Level revision is also concours revision.' },
    ],
    faqs: [
      { q: 'How many A Level passes do I need for university?', a: 'At least two A Level passes are generally required. Competitive programmes may ask for more, or for specific subjects and grades.' },
      { q: 'Can I enter university with A Levels in any subjects?', a: 'Admission depends on the programme. Science programmes ask for science subjects, while law, arts and social sciences are more flexible.' },
      { q: 'Is the A Level the same as the Baccalauréat?', a: 'Both lead to university, and Cameroonian universities accept both. The A Level belongs to the Anglophone sub-system; the Baccalauréat belongs to the Francophone sub-system.' },
    ],
    videos: [VIDEOS.gceExamHall, VIDEOS.studyEffectively],
    officialLinks: [LINKS.gceBoard, LINKS.minesup],
    relatedSlugs: ['gce-o-level', 'university-of-buea', 'university-of-bamenda'],
  },

  // ───────────────────────────── TVEE ─────────────────────────────
  {
    slug: 'gce-technical-tvee',
    name: 'Technical & Vocational Education Examinations (TVEE)',
    shortName: 'GCE Technical (TVEE)',
    category: 'Technical',
    language: 'English',
    tagline: 'The GCE Board’s certificates for technical, commercial and vocational students.',
    summary:
      'For students in technical and commercial colleges. The Intermediate and Advanced Level certificates replaced the older CAP / O Level Technical and Bac / A Level Technical.',
    gradient: 'from-amber-600 via-orange-700 to-red-800',
    accent: 'text-orange-700',
    icon: 'wrench',
    quickFacts: [
      { label: 'Organised by', value: 'Cameroon GCE Board' },
      { label: 'Levels', value: 'Intermediate & Advanced' },
      { label: 'Introduced by', value: '2018 GCE Board reorganisation' },
      { label: 'For', value: 'Technical & commercial colleges' },
    ],
    overview: [
      'The Technical and Vocational Education Examinations (TVEE) are the GCE Board’s examinations for students in technical, industrial, commercial and vocational schools in the Anglophone sub-system.',
      'They were introduced when the Board was reorganised by Decree No. 2018/614 of 22 October 2018. The Intermediate Level leads to the Intermediate Technical Certificate (ITC), and the Advanced Level leads to the Advanced Technical Certificate (ATC). These replaced the older CAP / O Level Technical and Bac / A Level Technical examinations.',
      'The exams combine general subjects with practical, trade-based papers. Students are assessed on what they can actually build, repair, design or manage in their specialty.',
    ],
    history: [
      { year: 'June 1995', title: 'First technical GCE papers', text: 'A year after its first general education session, the GCE Board organised its first examinations in technical education subjects.' },
      { year: '22 Oct 2018', title: 'A new technical framework', text: 'Decree No. 2018/614 reorganised the GCE Board and created the Technical and Vocational Education Examinations at Intermediate and Advanced levels.' },
      { year: '4 Mar 2019', title: 'Decree amended', text: 'Decree No. 2019/100 modified and completed the 2018 decree, confirming the TVEE among the Board’s examinations.' },
    ],
    structure: [
      {
        title: 'Common specialties',
        text: 'Specialties depend on the college. They include:',
        items: [
          'Electrical Power Systems',
          'Electronics',
          'Building Construction',
          'Motor Mechanics',
          'Mechanical Manufacturing',
          'Wood Work / Carpentry',
          'Accounting',
          'Marketing',
          'Secretarial Studies',
          'Clothing / Fashion Design',
          'Home Economics',
          'Computer Graphics & ICT',
        ],
      },
      {
        title: 'Practical assessment',
        text: 'Each specialty includes practical papers where you complete a real task, such as wiring a circuit, preparing accounts or producing a garment, within a set time.',
      },
    ],
    requirements: [
      'Intermediate Level candidates are normally in the final year of the first cycle of a technical college.',
      'Advanced Level candidates are in the final year of the second cycle.',
      'Registration is done through your school or an approved centre, following the GCE Board calendar.',
    ],
    steps: [
      { title: 'Register through your college', text: 'Your college registers you for your specialty during the registration period.' },
      { title: 'Prepare your practical skills', text: 'Practice in the workshop regularly. Practical papers carry a large share of the marks.' },
      { title: 'Write practical and written papers', text: 'Practicals usually come before the written session in May and June.' },
      { title: 'Collect results', text: 'Results are published by the GCE Board, usually in the summer.' },
    ],
    calendar: [
      { period: 'Oct – Feb', event: 'Registration' },
      { period: 'May', event: 'Practical examinations' },
      { period: 'June', event: 'Written papers' },
      { period: 'July – August', event: 'Results published' },
    ],
    tips: [
      { title: 'Treat the workshop as your exam hall', text: 'Time yourself on practical tasks and follow safety rules. Examiners mark both the result and the method.' },
      { title: 'Learn the technical drawings', text: 'Drawing and reading plans is tested in many specialties. Practise neat, labelled diagrams.' },
      { title: 'Revise the theory too', text: 'Written papers test the science and rules behind your trade. Past questions show you what is asked most often.' },
    ],
    faqs: [
      { q: 'Is the ITC the same as the old CAP?', a: 'The Intermediate Technical Certificate replaced the CAP / O Level Technical in the GCE Board system. Employers and schools treat it as the first-cycle technical certificate.' },
      { q: 'Can I go to university with the Advanced Technical Certificate?', a: 'Yes. The ATC is a second-cycle certificate and gives access to higher education, especially technical programmes, colleges of technology and polytechnics.' },
    ],
    videos: [VIDEOS.aceEveryExam],
    officialLinks: [LINKS.gceBoard, LINKS.minesec],
    relatedSlugs: ['gce-o-level', 'gce-a-level', 'concours'],
  },

  // ───────────────────────────── UNIVERSITY OF BUEA ─────────────────────────────
  {
    slug: 'university-of-buea',
    name: 'University of Buea',
    shortName: 'University of Buea (UB)',
    category: 'University',
    language: 'English',
    tagline: 'Cameroon’s first Anglo-Saxon university, at the foot of Mount Cameroon.',
    summary:
      'Founded on the Buea University Centre of 1985 and made a full university in the 1993 reforms. Known for health sciences, engineering, translation and the social sciences.',
    gradient: 'from-emerald-700 via-teal-800 to-cyan-900',
    accent: 'text-emerald-700',
    icon: 'school',
    image: IMAGES.ubEntrance,
    quickFacts: [
      { label: 'Location', value: 'Molyko, Buea – South West' },
      { label: 'Origins', value: 'University Centre, 1985' },
      { label: 'Full university', value: '1993 university reforms' },
      { label: 'Tradition', value: 'Anglo-Saxon' },
    ],
    overview: [
      'The University of Buea (UB) is a state university in Buea, the capital of the South West Region. It was the first university in Cameroon modelled on the Anglo-Saxon (British-style) system, with courses taught mainly in English and a credit-based semester system.',
      'UB grew out of the Buea University Centre opened in 1985. It became a full university during the national higher-education reforms of 1993, which created several new state universities from the single University of Yaoundé and its university centres.',
      'Today UB has eight faculties, two colleges and an advanced school. Its students come from all regions of Cameroon and from neighbouring countries.',
    ],
    history: [
      { year: '1985', title: 'Buea University Centre', text: 'A university centre opens in Buea, with the Advanced School of Translators and Interpreters (ASTI) among its first institutions.' },
      { year: '1993', title: 'A full university', text: 'The university reforms of 1993 turn the centre into the University of Buea, Cameroon’s first Anglo-Saxon university. It starts with four faculties: Arts, Education, Science, and Social & Management Sciences.' },
      { year: '2000s', title: 'Growth into professional fields', text: 'New faculties and schools are added, including Health Sciences, Engineering & Technology, and Agriculture & Veterinary Medicine.' },
      { year: '2023', title: '30 years of excellence', text: 'UB celebrates 30 years as a university, with alumni across Cameroon and the world.' },
    ],
    structure: [
      {
        title: 'Faculties, colleges and schools',
        items: [
          'Faculty of Arts',
          'Faculty of Education',
          'Faculty of Science',
          'Faculty of Social & Management Sciences',
          'Faculty of Health Sciences',
          'Faculty of Engineering & Technology',
          'Faculty of Agriculture & Veterinary Medicine',
          'Faculty of Laws & Political Science',
          'College of Technology (COT)',
          'Higher Technical Teacher Training College (HTTTC), Kumba',
          'Advanced School of Translators and Interpreters (ASTI)',
        ],
      },
      {
        title: 'Two ways in',
        text: 'Most degree programmes admit students on the basis of GCE A Level or Baccalauréat results. Professional programmes such as medicine, nursing, medical laboratory science, engineering, technology, teacher training and translation admit students through a competitive entrance examination (concours) announced by the Ministry of Higher Education.',
      },
      {
        title: 'What the entrance exams look like',
        text: 'A typical UB entrance exam combines an application file with written papers based on A Level / Baccalauréat subjects (for example Biology, Chemistry and Physics for health sciences), a general paper in English, and sometimes an oral interview.',
      },
    ],
    requirements: [
      'At least two GCE A Level passes, or the Baccalauréat, for most degree programmes.',
      'Specific A Level subjects for science, health and engineering programmes.',
      'For professional schools: a completed application file and success in the competitive entrance examination.',
      'A national ID card or passport to sit the entrance examination.',
    ],
    steps: [
      { title: 'Watch for the official notice', text: 'Entrance exam notices are published by MINESUP and the university, usually between May and August.' },
      { title: 'Prepare your application file', text: 'Collect your certificates, birth certificate, photographs and the fee receipt listed in the notice.' },
      { title: 'Apply online or at the faculty', text: 'Follow the instructions on the university’s website and submit before the deadline.' },
      { title: 'Write the entrance exam', text: 'Arrive early with your ID card. Written papers are often followed by an oral for shortlisted candidates.' },
      { title: 'Check the results', text: 'Results are published by MINESUP and the university, then you complete registration.' },
    ],
    calendar: [
      { period: 'May – Aug', event: 'Admission and concours notices published' },
      { period: 'Aug – Sept', event: 'Entrance examinations' },
      { period: 'Sept – Oct', event: 'Results and registration' },
      { period: 'Oct – Nov', event: 'First semester begins' },
    ],
    tips: [
      { title: 'Revise your A Level syllabus', text: 'UB entrance papers are based on A Level / Baccalauréat content. Past entrance questions show the level and style expected.' },
      { title: 'Prepare for the general paper', text: 'Many professional schools test English and general knowledge. Read widely and practise comprehension and essay writing.' },
      { title: 'Apply to more than one school', text: 'Places are limited. Writing two or three concours increases your chances.' },
    ],
    faqs: [
      { q: 'Can a Francophone student study at UB?', a: 'Yes. UB accepts holders of the Baccalauréat. Most teaching is in English, so strengthen your English before you start.' },
      { q: 'Does UB have a medical school?', a: 'Yes. The Faculty of Health Sciences trains doctors, nurses, midwives and medical laboratory scientists. Admission is through a competitive entrance examination.' },
      { q: 'Where can I find UB past questions?', a: 'Activate your Cameroon Past Questions account to open University of Buea past papers from your dashboard.' },
    ],
    videos: [VIDEOS.ubCampusTour, VIDEOS.ubFromTheAir],
    officialLinks: [LINKS.ub, LINKS.minesup],
    relatedSlugs: ['university-of-bamenda', 'gce-a-level', 'concours'],
  },

  // ───────────────────────────── UNIVERSITY OF BAMENDA ─────────────────────────────
  {
    slug: 'university-of-bamenda',
    name: 'University of Bamenda',
    shortName: 'University of Bamenda (UBa)',
    category: 'University',
    language: 'English',
    tagline: 'A young state university in Bambili, built on a proud teacher-training tradition.',
    summary:
      'Created in December 2010 on the foundations of the ENS Annex in Bambili. Home to NAHPI, COLTECH, two teacher-training colleges and a growing list of faculties.',
    gradient: 'from-rose-700 via-red-800 to-orange-900',
    accent: 'text-rose-700',
    icon: 'landmark',
    image: IMAGES.ubaBambili,
    quickFacts: [
      { label: 'Location', value: 'Bambili, Bamenda – North West' },
      { label: 'Created by', value: 'Decree No. 2010/371' },
      { label: 'Date', value: '14 December 2010' },
      { label: 'Tradition', value: 'Anglo-Saxon' },
    ],
    overview: [
      'The University of Bamenda (UBa) is a state university in Bambili, near Bamenda, the capital of the North West Region. It was created by Presidential Decree No. 2010/371 of 14 December 2010 and opened its doors in 2011.',
      'UBa grew out of older institutions in Bambili, especially the Annex of the Ecole Normale Supérieure (ENS) of Yaoundé, which had trained secondary school teachers in the North West for many years. On the day UBa was created, a second decree turned that annex into the Higher Teacher Training College (HTTC) and the Higher Technical Teacher Training College (HTTTC).',
      'Since then UBa has grown fast, adding faculties of science, arts, health sciences, law, economics and education, together with professional schools in engineering, technology, commerce and transport.',
    ],
    history: [
      { year: 'Before 2010', title: 'Bambili, a centre of learning', text: 'Bambili hosted the ENS Annex, which trained secondary teachers, and the Cameroon College of Arts, Science and Technology (CCAST), one of the best-known high schools in the country.' },
      { year: '14 Dec 2010', title: 'UBa is created', text: 'Decree No. 2010/371 creates the University of Bamenda. A companion decree upgrades the ENS Annex into the HTTC and HTTTC Bambili.' },
      { year: '8 Mar 2011', title: 'Organisation set out', text: 'A decree sets out the administrative and academic organisation of the new university.' },
      { year: '2011 onwards', title: 'Expansion', text: 'New faculties and schools open, including the National Higher Polytechnic Institute (NAHPI), the College of Technology (COLTECH) and the Faculty of Health Sciences.' },
    ],
    structure: [
      {
        title: 'Faculties, colleges and schools',
        text: 'UBa’s list of schools has grown over the years. It includes:',
        items: [
          'Higher Teacher Training College (HTTC) Bambili',
          'Higher Technical Teacher Training College (HTTTC) Bambili',
          'National Higher Polytechnic Institute (NAHPI)',
          'College of Technology (COLTECH)',
          'Faculty of Health Sciences',
          'Faculty of Science',
          'Faculty of Arts',
          'Faculty of Education',
          'Faculty of Law & Political Science',
          'Faculty of Economics & Management Sciences',
          'Higher Institute of Commerce & Management',
          'Higher Institute of Transport & Logistics',
        ],
      },
      {
        title: 'Two ways in',
        text: 'Faculties admit students on the basis of GCE A Level or Baccalauréat results. Professional schools (HTTC, HTTTC, NAHPI, COLTECH, nursing and medical laboratory programmes) admit students through competitive entrance examinations published by the Ministry of Higher Education.',
      },
      {
        title: 'Teacher training',
        text: 'HTTC and HTTTC Bambili train secondary and technical school teachers. Their first-cycle and second-cycle entrance examinations are among the most popular in the North West.',
      },
    ],
    requirements: [
      'At least two GCE A Level passes, or the Baccalauréat, for most faculty programmes.',
      'Programme-specific subjects for science, engineering and health programmes.',
      'For professional schools: an application file and success in the entrance examination.',
      'Applications are made through the UBa student online portal (choose “Not a Student?” if you are new).',
    ],
    steps: [
      { title: 'Follow the official notices', text: 'UBa and MINESUP publish entrance examination notices for NAHPI, COLTECH, HTTC, HTTTC and Health Sciences, usually from May.' },
      { title: 'Create your portal account', text: 'Use the UBa student online portal to apply and pay the application fee.' },
      { title: 'Prepare and submit your file', text: 'Upload or submit your certificates, birth certificate and other documents listed in the notice.' },
      { title: 'Write the entrance exam', text: 'Bring your ID card and convocation. Some schools also hold oral interviews.' },
      { title: 'Register', text: 'Successful candidates complete registration and start the academic year.' },
    ],
    calendar: [
      { period: 'May – July', event: 'Entrance examination notices' },
      { period: 'July – Sept', event: 'Entrance examinations' },
      { period: 'Sept – Oct', event: 'Results and registration' },
      { period: 'Oct – Nov', event: 'Academic year begins' },
    ],
    tips: [
      { title: 'Know which concours you are writing', text: 'HTTC, HTTTC, NAHPI and COLTECH each test different subjects. Read the notice and revise only what is listed.' },
      { title: 'Use past entrance questions', text: 'UBa entrance papers repeat many question types. Past papers are the best way to see the level expected.' },
      { title: 'Keep copies of every document', text: 'Lost receipts and certificates are a common cause of rejected files. Keep photocopies and digital copies.' },
    ],
    faqs: [
      { q: 'Is the University of Bamenda the same as the Catholic University in Bamenda?', a: 'No. UBa is a state university in Bambili. The Catholic University of Cameroon (CATUC) in Bamenda is a separate private institution.' },
      { q: 'What is NAHPI?', a: 'The National Higher Polytechnic Institute is UBa’s engineering school. Admission is through a competitive entrance examination.' },
      { q: 'Where can I find UBa past questions?', a: 'After activating your account, open the University of Bamenda section of your dashboard.' },
    ],
    videos: [VIDEOS.discoverUba],
    officialLinks: [LINKS.uba, LINKS.minesup],
    relatedSlugs: ['university-of-buea', 'gce-a-level', 'concours'],
  },

  // ───────────────────────────── BACCALAURÉAT ─────────────────────────────
  {
    slug: 'baccalaureat',
    name: 'Baccalauréat de l’Enseignement Secondaire',
    shortName: 'Baccalauréat (BAC)',
    category: 'Francophone Secondary',
    language: 'French',
    tagline: 'Le diplôme de fin d’études secondaires du sous-système francophone.',
    summary:
      'Written in Terminale and organised by the Office du Baccalauréat du Cameroun (OBC). It is the key to university in the Francophone sub-system.',
    gradient: 'from-green-700 via-emerald-800 to-teal-900',
    accent: 'text-green-700',
    icon: 'award',
    quickFacts: [
      { label: 'Organised by', value: 'Office du Baccalauréat du Cameroun (OBC)' },
      { label: 'Class', value: 'Terminale' },
      { label: 'Pass mark', value: 'Average of 10/20' },
      { label: 'Main session', value: 'May – June' },
    ],
    overview: [
      'The Baccalauréat (the “Bac”) is the end-of-secondary-school examination of the Francophone sub-system. Students write it in Terminale, the last year of the second cycle, after passing the Probatoire in Première.',
      'It is organised by the Office du Baccalauréat du Cameroun (OBC), which also organises the Probatoire and several technical and professional examinations.',
      'Candidates write in a series that matches their stream. The Baccalauréat gives access to state and private universities and to the competitive entrance examinations of the professional schools.',
    ],
    history: [
      { year: '1960s–1980s', title: 'A French-style Bac', text: 'After independence, the Francophone regions kept a Baccalauréat modelled on the French system, organised by the Ministry of National Education.' },
      { year: '1993', title: 'The OBC is created', text: 'A decree created the Office du Baccalauréat du Cameroun to organise the Baccalauréat and related examinations. The text was amended in 1997.' },
      { year: '2018', title: 'More autonomy', text: 'A decree reorganised the OBC as a public administrative establishment, with a Director General and a Board of Directors.' },
    ],
    structure: [
      {
        title: 'Main series of the Bac général',
        items: [
          'Série A – Lettres (literature, philosophy, languages)',
          'Série ABI – Lettres bilingue',
          'Série C – Mathématiques et sciences physiques',
          'Série D – Mathématiques et sciences de la vie et de la terre',
          'Série E – Mathématiques et techniques',
          'Série TI – Technologies de l’information',
        ],
      },
      {
        title: 'Technical and commercial series',
        text: 'Students in technical and commercial lycées write the Baccalauréat technique in industrial (F series) and commercial (G series) specialties, with practical papers in their trade.',
      },
      {
        title: 'How the exam is marked',
        text: 'Each subject is marked out of 20 and multiplied by a coefficient that depends on your series. Your final mark is the weighted average of all subjects.',
      },
    ],
    grading: {
      caption: 'Usual Baccalauréat mentions',
      headers: ['Average (out of 20)', 'Mention'],
      rows: [
        ['16 and above', 'Très Bien'],
        ['14 – 15.99', 'Bien'],
        ['12 – 13.99', 'Assez Bien'],
        ['10 – 11.99', 'Passable'],
        ['Below 10', 'Échec (fail)'],
      ],
      note: 'An average of 10/20 is required to pass. The OBC sets the detailed rules for each session, including any rules on individual subjects, so read the official texts for your year.',
    },
    requirements: [
      'Be enrolled in Terminale, or register as a private (candidat libre) candidate.',
      'Hold the Probatoire (or an accepted equivalent).',
      'Register online during the OBC registration period, usually opened in October.',
    ],
    steps: [
      { title: 'Register', text: 'Registration for official exams usually opens online in October. Your school registers you, or you register as a private candidate.' },
      { title: 'Write the practicals and sport', text: 'Physical education and practical papers come before the written session.' },
      { title: 'Write the written papers', text: 'The written session usually takes place from late May to June.' },
      { title: 'Results', text: 'The OBC publishes results in the summer, region by region and series by series.' },
    ],
    calendar: [
      { period: 'October – December', event: 'Online registration' },
      { period: 'April – May', event: 'Sport and practical papers' },
      { period: 'Late May – June', event: 'Written papers' },
      { period: 'July', event: 'Results published by the OBC' },
    ],
    tips: [
      { title: 'Focus on the high coefficients', text: 'Subjects with large coefficients in your series weigh most on your average. Give them the most time.' },
      { title: 'Use the annales', text: 'Bac questions (annales) repeat formats each year. Practise them under exam conditions.' },
      { title: 'Philosophy is for everyone', text: 'Philosophy is written in every series. Learn how to build a dissertation: introduction, problem, development and conclusion.' },
    ],
    faqs: [
      { q: 'Can I study at an English-speaking university with the Bac?', a: 'Yes. Universities such as Buea and Bamenda accept the Baccalauréat. Teaching there is mainly in English.' },
      { q: 'Is the Bac equal to the GCE A Level?', a: 'Both give access to higher education in Cameroon. They belong to different sub-systems and are graded differently.' },
    ],
    videos: [VIDEOS.studyEffectively, VIDEOS.aceEveryExam],
    officialLinks: [LINKS.obc, LINKS.minesec],
    relatedSlugs: ['probatoire', 'bepc', 'concours'],
  },

  // ───────────────────────────── PROBATOIRE ─────────────────────────────
  {
    slug: 'probatoire',
    name: 'Probatoire',
    shortName: 'Probatoire',
    category: 'Francophone Secondary',
    language: 'French',
    tagline: 'L’examen de Première qui ouvre la porte de la Terminale.',
    summary:
      'Written in Première and organised by the OBC. Often described as the first part of the Baccalauréat, it is required to move up to Terminale.',
    gradient: 'from-teal-700 via-cyan-800 to-sky-900',
    accent: 'text-teal-700',
    icon: 'scroll',
    quickFacts: [
      { label: 'Organised by', value: 'Office du Baccalauréat du Cameroun (OBC)' },
      { label: 'Class', value: 'Première' },
      { label: 'Pass mark', value: 'Average of 10/20' },
      { label: 'Leads to', value: 'Terminale and the Bac' },
    ],
    overview: [
      'The Probatoire is a public examination written in Première, the second-to-last year of Francophone secondary school. It is often described as the first part of the Baccalauréat.',
      'Students must pass the Probatoire to enter Terminale and sit the Baccalauréat. It is organised by the Office du Baccalauréat du Cameroun (OBC), in general, technical and commercial series.',
      'Because it covers the Première programme, the Probatoire is also a strong rehearsal for the Bac: the series, coefficients and style of questions are similar.',
    ],
    history: [
      { year: 'After independence', title: 'A two-step Bac', text: 'The Francophone system kept the French tradition of a probatoire examination before the final Baccalauréat.' },
      { year: '1993', title: 'Under the OBC', text: 'The Office du Baccalauréat du Cameroun took charge of the Baccalauréat and the Probatoire across all series.' },
    ],
    structure: [
      {
        title: 'Series',
        text: 'The Probatoire uses the same series as the Baccalauréat, including A, ABI, C, D, E and TI in general education, and technical (STT, industrial) series.',
      },
      {
        title: 'Marking',
        text: 'Each subject is marked out of 20 and weighted by a coefficient that depends on the series. The final average decides the result.',
      },
    ],
    grading: {
      caption: 'Probatoire results',
      headers: ['Average (out of 20)', 'Result'],
      rows: [
        ['10 and above', 'Admis (pass)'],
        ['Below 10', 'Échec (fail)'],
      ],
      note: 'The OBC publishes the exact admission rules for each session.',
    },
    requirements: [
      'Be enrolled in Première, or register as a private candidate.',
      'Hold the BEPC or an accepted equivalent.',
      'Register during the official online registration period.',
    ],
    steps: [
      { title: 'Register', text: 'Registration usually opens online in October.' },
      { title: 'Prepare with annales', text: 'Work through past Probatoire papers for your series.' },
      { title: 'Write the exam', text: 'Sport and practicals come first, followed by the written papers in May and June.' },
      { title: 'Results', text: 'The OBC publishes results in the summer.' },
    ],
    calendar: [
      { period: 'October – December', event: 'Online registration' },
      { period: 'April – May', event: 'Sport and practical papers' },
      { period: 'May – June', event: 'Written papers' },
      { period: 'July', event: 'Results' },
    ],
    tips: [
      { title: 'Build habits for the Bac', text: 'The skills you learn for the Probatoire – timing, structure, method – are the same ones you will need next year.' },
      { title: 'Fill your gaps now', text: 'Topics you skip in Première come back in Terminale. Fix weaknesses while there is time.' },
    ],
    faqs: [
      { q: 'Can I go to Terminale without the Probatoire?', a: 'No. Passing the Probatoire is required to sit the Baccalauréat in the Francophone system.' },
      { q: 'What is the GCE equivalent of the Probatoire?', a: 'There is no exact equivalent. In the Anglophone system, students go from Lower Sixth to Upper Sixth without a public exam in between.' },
    ],
    videos: [VIDEOS.aceEveryExam],
    officialLinks: [LINKS.obc, LINKS.minesec],
    relatedSlugs: ['baccalaureat', 'bepc'],
  },

  // ───────────────────────────── BEPC ─────────────────────────────
  {
    slug: 'bepc',
    name: 'Brevet d’Études du Premier Cycle',
    shortName: 'BEPC',
    category: 'Francophone Secondary',
    language: 'French',
    tagline: 'Le diplôme de fin du premier cycle de l’enseignement secondaire général.',
    summary:
      'Written in Troisième (3e) at the end of the first cycle. Organised by MINESEC, it is the Francophone counterpart of the GCE O Level stage.',
    gradient: 'from-sky-700 via-blue-800 to-slate-900',
    accent: 'text-sky-700',
    icon: 'pencil',
    quickFacts: [
      { label: 'Organised by', value: 'MINESEC – DECC' },
      { label: 'Class', value: 'Troisième (3e)' },
      { label: 'Pass mark', value: 'Average of 10/20' },
      { label: 'Variant', value: 'BEPC bilingue' },
    ],
    overview: [
      'The Brevet d’Études du Premier Cycle (BEPC) is the certificate that closes the first cycle of general secondary education in the Francophone sub-system. Students usually write it in Troisième (3e), after four years of secondary school.',
      'It is organised by the Direction des Examens, des Concours et de la Certification (DECC) of the Ministry of Secondary Education (MINESEC). Every year, more than 200,000 candidates write the BEPC across the country.',
      'Students in the Special Bilingual Education Programme can write the BEPC bilingue. The CAP (Certificat d’Aptitude Professionnelle) plays a similar role for technical schools.',
    ],
    history: [
      { year: 'After independence', title: 'Following the French model', text: 'The BEPC was inherited from the French education system and became the main first-cycle certificate in the Francophone regions.' },
      { year: 'Today', title: 'Organised by MINESEC', text: 'The BEPC, the BEPC bilingue and the CAP are organised by MINESEC’s examinations directorate (DECC).' },
    ],
    structure: [
      {
        title: 'Typical subjects',
        items: [
          'Français',
          'Anglais',
          'Mathématiques',
          'Sciences de la Vie et de la Terre',
          'Physique-Chimie-Technologie',
          'Histoire-Géographie',
          'Éducation à la citoyenneté',
          'Langue vivante II (Allemand, Espagnol, …)',
          'Informatique',
          'Éducation physique et sportive',
        ],
      },
      {
        title: 'Marking',
        text: 'Each subject is marked out of 20 with a coefficient. Candidates need an average of at least 10/20 to pass.',
      },
    ],
    grading: {
      caption: 'BEPC results',
      headers: ['Average (out of 20)', 'Result'],
      rows: [
        ['10 and above', 'Admis (pass)'],
        ['Below 10', 'Échec (fail)'],
      ],
    },
    requirements: [
      'Be enrolled in Troisième (3e), or register as a private candidate.',
      'Register during the official registration period announced by MINESEC.',
    ],
    steps: [
      { title: 'Register', text: 'Schools register their 3e students during the official registration period.' },
      { title: 'Prepare', text: 'Revise the whole 4e–3e programme with past BEPC papers.' },
      { title: 'Write the exam', text: 'The written papers usually take place in May or June.' },
      { title: 'Results', text: 'Results are published by MINESEC, usually in July.' },
    ],
    calendar: [
      { period: 'October – December', event: 'Registration' },
      { period: 'April – May', event: 'Sport and practical tests' },
      { period: 'May – June', event: 'Written papers' },
      { period: 'July', event: 'Results' },
    ],
    tips: [
      { title: 'Practise dictation and rédaction', text: 'French carries a big coefficient. Daily reading and writing practice pays off.' },
      { title: 'Keep maths active', text: 'Do a few exercises every day rather than long sessions just before the exam.' },
    ],
    faqs: [
      { q: 'What comes after the BEPC?', a: 'Successful candidates enter Seconde, the first year of the second cycle, and later write the Probatoire and the Baccalauréat.' },
      { q: 'Is the BEPC the same as the GCE O Level?', a: 'They mark the same stage – the end of the first cycle – but in different sub-systems with different structures.' },
    ],
    videos: [VIDEOS.aceEveryExam],
    officialLinks: [LINKS.minesec],
    relatedSlugs: ['probatoire', 'baccalaureat', 'gce-o-level'],
  },

  // ───────────────────────────── CONCOURS ─────────────────────────────
  {
    slug: 'concours',
    name: 'Competitive Entrance Examinations (Concours)',
    shortName: 'Concours',
    category: 'Competitive Entrance',
    language: 'English & French',
    tagline: 'The gateway to Cameroon’s professional and higher schools.',
    summary:
      'Entrance exams into schools such as ENS, ENSP Polytechnique, FMSB medicine, ENAM, EMIA, NAHPI and COLTECH. Places are limited, so preparation makes the difference.',
    gradient: 'from-fuchsia-700 via-purple-800 to-indigo-900',
    accent: 'text-fuchsia-700',
    icon: 'trophy',
    image: IMAGES.yaoundeOne,
    quickFacts: [
      { label: 'Announced by', value: 'MINESUP, MINFOPRA and others' },
      { label: 'Level', value: 'After A Level / Bac, or a degree' },
      { label: 'Format', value: 'File + written + oral' },
      { label: 'Season', value: 'Mostly March – October' },
    ],
    overview: [
      'A concours is a competitive entrance examination. Unlike the GCE or the Bac, you are not only trying to reach a pass mark: you are competing for a fixed number of places, and only the best-ranked candidates are admitted.',
      'Most professional schools in Cameroon – teacher training colleges, engineering schools, medical schools, administration and military schools – recruit through a concours. Notices are published by the ministry in charge (for example MINESUP for university schools or MINFOPRA for public-service schools).',
      'Many students write several concours in the same year. Good preparation with past entrance questions is one of the surest ways to increase your chances.',
    ],
    history: [
      { year: '1960s', title: 'Building the grandes écoles', text: 'After independence, Cameroon created national schools to train its teachers, engineers, doctors, administrators and officers, each recruiting by concours.' },
      { year: '1993', title: 'University reforms', text: 'The 1993 reforms placed many professional schools inside the new state universities, such as ENS and ENSP within the University of Yaoundé I.' },
      { year: '2010s', title: 'More schools in more regions', text: 'New universities, such as the University of Bamenda, opened their own professional schools (HTTC, HTTTC, NAHPI, COLTECH), each with its own entrance exam.' },
    ],
    structure: [
      {
        title: 'Popular concours',
        items: [
          'ENS Yaoundé – Higher Teacher Training College (first & second cycle)',
          'ENSET Douala – Higher Technical Teacher Training College',
          'ENSP / Polytechnique Yaoundé – engineering',
          'FMSB Yaoundé I – medicine, pharmacy and dentistry',
          'Faculty of Health Sciences – Buea and Bamenda',
          'NAHPI and COLTECH – University of Bamenda',
          'COT and HTTTC Kumba – University of Buea',
          'HTTC and HTTTC Bambili – University of Bamenda',
          'ENAM – administration and magistracy',
          'EMIA – military academy',
          'ESSTIC – journalism and communication',
          'IRIC – international relations',
        ],
      },
      {
        title: 'How a concours is organised',
        text: 'A concours usually has three parts: a study of your application file (dossier), written papers in subjects linked to the school, and an oral or interview for shortlisted candidates. Some schools also hold medical or physical tests.',
      },
      {
        title: 'Places and quotas',
        text: 'Each notice states the number of places available, sometimes shared between regions, options or language groups. Read the notice carefully before choosing your option.',
      },
    ],
    requirements: [
      'The right certificate for the cycle: GCE A Level / Baccalauréat for first-cycle entry, a degree for second-cycle entry.',
      'An age limit for many schools – check the notice.',
      'A complete application file: certificates, birth certificate, medical certificate, photographs and fee receipt.',
      'Cameroonian nationality for most public-service schools.',
    ],
    steps: [
      { title: 'Follow the notices', text: 'Check the MINESUP website and the school’s own website. Notices give dates, places, subjects and file requirements.' },
      { title: 'Build your file', text: 'Gather documents early. Certified copies and medical certificates take time to obtain.' },
      { title: 'Submit before the deadline', text: 'Late or incomplete files are rejected. Keep your receipt.' },
      { title: 'Prepare with past questions', text: 'Each concours has its own style. Past entrance questions show exactly what to expect.' },
      { title: 'Write and follow results', text: 'Results are published as an official list. Successful candidates then complete enrolment.' },
    ],
    calendar: [
      { period: 'Feb – April', event: 'Early concours (e.g. some ENS sessions)' },
      { period: 'May – July', event: 'Most notices published' },
      { period: 'July – October', event: 'Most written examinations' },
      { period: 'Sept – November', event: 'Results and enrolment' },
    ],
    tips: [
      { title: 'Choose your concours early', text: 'Decide in Upper Sixth or Terminale which schools you will apply to, and revise their subjects alongside your A Level or Bac.' },
      { title: 'Prepare for general culture', text: 'Many concours include a general knowledge paper. Follow national news and read regularly.' },
      { title: 'Rehearse the oral', text: 'Practise presenting yourself, explaining your motivation and answering questions calmly.' },
      { title: 'Beware of fake notices', text: 'Only trust notices from official ministry and school websites. Never pay anyone who promises you a place.' },
    ],
    faqs: [
      { q: 'How many concours can I write?', a: 'As many as you are eligible for, as long as the dates do not clash. Many students write two or three.' },
      { q: 'Where are concours results published?', a: 'Results are published by the ministry or school that organised the concours, on its website and on official notice boards.' },
      { q: 'Does Cameroon Past Questions have entrance exam papers?', a: 'Yes. Activated accounts can access entrance exam past questions for universities and professional schools.' },
    ],
    videos: [VIDEOS.studyEffectively, VIDEOS.aceEveryExam],
    officialLinks: [LINKS.minesup, LINKS.ub, LINKS.uba],
    relatedSlugs: ['university-of-buea', 'university-of-bamenda', 'gce-a-level'],
  },

  // ───────────────────────────── FSLC / CEP / COMMON ENTRANCE ─────────────────────────────
  {
    slug: 'fslc-common-entrance',
    name: 'FSLC, CEP & Common Entrance',
    shortName: 'FSLC & Common Entrance',
    category: 'Primary',
    language: 'English & French',
    tagline: 'The end-of-primary exams that lead into secondary school.',
    summary:
      'Primary school pupils write the FSLC (Anglophone) or CEP (Francophone), and the Common Entrance or Concours d’entrée en 6e to enter government secondary schools.',
    gradient: 'from-lime-600 via-green-700 to-emerald-800',
    accent: 'text-green-700',
    icon: 'school',
    quickFacts: [
      { label: 'Organised by', value: 'Ministry of Basic Education (MINEDUB)' },
      { label: 'Class', value: 'Class Six / CM2' },
      { label: 'Common Entrance', value: 'Usually in May' },
      { label: 'FSLC / CEP', value: 'Usually in June' },
    ],
    overview: [
      'At the end of primary school, pupils write two kinds of public examinations. The first is a certificate: the First School Leaving Certificate (FSLC) in the Anglophone sub-system, or the Certificat d’Études Primaires (CEP) in the Francophone sub-system.',
      'The second is an entrance examination into government secondary schools: the Common Entrance in the Anglophone sub-system, or the Concours d’entrée en Sixième (and en 1ère année for technical schools) in the Francophone sub-system.',
      'These exams are organised by the Ministry of Basic Education (MINEDUB) through its regional delegations. Hundreds of thousands of pupils write them every year.',
    ],
    history: [
      { year: 'Colonial era', title: 'Two traditions', text: 'The FSLC comes from the British tradition in the Anglophone regions; the CEP comes from the French tradition.' },
      { year: 'Today', title: 'Under MINEDUB', text: 'The Ministry of Basic Education organises the FSLC, CEP, Common Entrance and Concours d’entrée en 6e, with a national calendar published each year.' },
    ],
    structure: [
      {
        title: 'Subjects in the FSLC and Common Entrance',
        items: [
          'English Language',
          'Mathematics',
          'General Knowledge / Science',
          'French',
          'Social Studies',
          'Composition / Essay',
        ],
      },
      {
        title: 'How admission works',
        text: 'Common Entrance results are used to admit pupils into government secondary and technical schools. Some schools also hold an interview for shortlisted pupils.',
      },
    ],
    requirements: [
      'Be in Class Six (Anglophone) or CM2 (Francophone).',
      'Be registered by your primary school during the official registration period.',
    ],
    steps: [
      { title: 'Registration', text: 'Primary schools register their pupils early in the school year.' },
      { title: 'Common Entrance / Concours', text: 'The entrance examination usually comes first, around May.' },
      { title: 'FSLC / CEP', text: 'The certificate examination usually follows in June.' },
      { title: 'Results and admission', text: 'Lists of successful pupils are published, and secondary schools call them for admission.' },
    ],
    calendar: [
      { period: 'Oct – Jan', event: 'Registration' },
      { period: 'May', event: 'Common Entrance / Concours d’entrée en 6e' },
      { period: 'June', event: 'FSLC and CEP' },
      { period: 'July – August', event: 'Results and admissions' },
    ],
    tips: [
      { title: 'Practise little and often', text: 'Young learners remember best with short, daily practice sessions.' },
      { title: 'Read aloud together', text: 'Parents can help a lot by reading with their children and asking questions about the story.' },
      { title: 'Use past papers as games', text: 'Turn past questions into quizzes and reward progress.' },
    ],
    faqs: [
      { q: 'Is the Common Entrance the same as the FSLC?', a: 'No. The FSLC is a certificate for finishing primary school. The Common Entrance is a competitive exam to enter government secondary schools.' },
      { q: 'Does my child need both?', a: 'To enter a government secondary school, pupils usually need to pass the Common Entrance (or Concours d’entrée en 6e) and the FSLC (or CEP).' },
    ],
    videos: [],
    officialLinks: [LINKS.minesec],
    relatedSlugs: ['gce-o-level', 'bepc'],
  },
];

export const EXAM_CATEGORY_ORDER: ExamCategory[] = [
  'Anglophone Secondary',
  'Francophone Secondary',
  'Technical',
  'University',
  'Competitive Entrance',
  'Primary',
];

export const CATEGORY_DESCRIPTIONS: Record<ExamCategory, string> = {
  'Anglophone Secondary': 'GCE Board examinations of the English-speaking sub-system.',
  'Francophone Secondary': 'BEPC, Probatoire and Baccalauréat of the French-speaking sub-system.',
  Technical: 'Technical, commercial and vocational certificates.',
  University: 'State universities and their admission requirements.',
  'Competitive Entrance': 'Entrance exams into professional and higher schools.',
  Primary: 'End-of-primary certificates and entrance into secondary school.',
};

export function getExam(slug: string): Exam | undefined {
  return EXAMS.find((e) => e.slug === slug);
}
