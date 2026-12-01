import {
  ACADEMIC_TRACKS,
  type AttendanceCourse,
  type BaithulMaalTransaction,
  type ElectionCandidate,
  type ElectionCommitteeMember,
  type GpaCourse,
  type PinnedAlert,
  type SharedNote,
  type StudentDirectoryEntry,
  type StudentDue,
  type TimetableEntry,
  type TrackLead,
  type TrackUpdate,
} from '../types/models';

export function seedAlerts(): PinnedAlert[] {
  const now = Date.now();
  return [
    {
      id: 1,
      titleTa: '2ம் வருட II-ம் தவணை விரிவுரை அட்டவணை மாற்றம்',
      titleEn: '2nd Year Semester II Timetable Update',
      messageTa: 'இன்று பிற்பகல் 2.00 மணிக்குரிய IBF 22033 விரிவுரை FIA Hall 02-இலிருந்து Auditorium-க்கு மாற்றப்பட்டுள்ளது.',
      messageEn: "Today's 2:00 PM IBF 22033 lecture has been relocated from FIA Hall 02 to the FIA Main Auditorium.",
      isUrgent: true,
      timestampLabel: 'Today • 08:15 AM',
      createdAtMillis: now - 1000 * 60 * 60,
    },
    {
      id: 2,
      titleTa: 'பைத்துல் மால் மாதாந்த நிதி செலுத்தல் அறிவிப்பு',
      titleEn: 'Baithul Maal Monthly Contribution Deadline',
      messageTa: '22/23 தொகுதி மாணவர்கள் தங்களது நிலுவைத் தொகையை டிசம்பர் 05-க்குள் பொருளாளரிடம் செலுத்துமாறு கேட்டுக்கொள்ளப்படுகிறீர்கள்.',
      messageEn: 'All 22/23 batch students are requested to settle pending Baithul Maal dues before December 05.',
      isUrgent: true,
      timestampLabel: 'Yesterday • 06:30 PM',
      createdAtMillis: now - 1000 * 60 * 60 * 18,
    },
    {
      id: 3,
      titleTa: 'FIA 22/23 மாணவர் ஒன்றியத் தேர்தல் வாக்குப்பதிவு',
      titleEn: 'FIA 22/23 Union Election Polling Open',
      messageTa: 'உங்கள் SEUSL பதிவு எண்ணைப் பயன்படுத்தி தேர்தல் மையத்தில் வாக்களிக்கவும்.',
      messageEn: 'Use your official SEUSL registration number in the Election Hub to cast your ballot.',
      isUrgent: false,
      timestampLabel: '2 days ago',
      createdAtMillis: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 4,
      titleTa: 'சிறப்புப் பட்டப் பிரிவு ஆய்வுக் கட்டுரை வழிகாட்டல்',
      titleEn: 'Special Degree Research Proposal Briefing',
      messageTa: 'சிறப்புப் பிரிவு 1, 2, 3 மாணவர்களுக்கான வழிகாட்டல் குறிப்புகள் பிரிவுப் பொறுப்பாளர்களால் பதிவேற்றப்பட்டுள்ளன.',
      messageEn: 'Guidelines for Special Tracks 1, 2, and 3 have been published in the Leads Hub.',
      isUrgent: false,
      timestampLabel: '3 days ago',
      createdAtMillis: now - 1000 * 60 * 60 * 72,
    },
  ];
}

export function seedTimetable(): TimetableEntry[] {
  return [
    {
      id: 1,
      dayOfWeek: 'Today',
      startTime: '08:30 AM',
      endTime: '10:30 AM',
      subjectCode: 'ISC 22013',
      subjectTitleTa: 'உசூலுல் பிக்ஹ் (இஸ்லாமிய சட்டவியல் அடிப்படைகள்)',
      subjectTitleEn: 'Usul al-Fiqh (Principles of Islamic Jurisprudence)',
      lecturer: 'Dr. M.I.M. Jazeel',
      hallOrZoom: 'FIA Lecture Hall 01',
      trackId: 'IS_GENERAL',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 2,
      dayOfWeek: 'Today',
      startTime: '10:45 AM',
      endTime: '12:45 PM',
      subjectCode: 'IST 22043',
      subjectTitleTa: 'சமகால இஸ்லாமிய சிந்தனைகள்',
      subjectTitleEn: 'Contemporary Islamic Thought',
      lecturer: 'Prof. A.B.M. Aliyar',
      hallOrZoom: 'FIA Seminar Room A',
      trackId: 'IS_SPEC_1',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 3,
      dayOfWeek: 'Today',
      startTime: '01:30 PM',
      endTime: '03:30 PM',
      subjectCode: 'SHR 22053',
      subjectTitleTa: 'ஒப்பீட்டு பிக்ஹ் (முஆமலாத்)',
      subjectTitleEn: "Comparative Fiqh (Mu'amalat)",
      lecturer: 'Dr. M.H.A. Munas',
      hallOrZoom: 'FIA Lecture Hall 03',
      trackId: 'IS_SPEC_2',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 4,
      dayOfWeek: 'Today',
      startTime: '02:00 PM',
      endTime: '04:00 PM',
      subjectCode: 'IBF 22033',
      subjectTitleTa: 'இஸ்லாமிய வங்கியல் மற்றும் தகாபுல்',
      subjectTitleEn: 'Islamic Banking & Takaful Operations',
      lecturer: 'Mr. A.R.M. Rizvi',
      hallOrZoom: 'FIA Main Auditorium',
      trackId: 'IS_SPEC_3',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 5,
      dayOfWeek: 'Today',
      startTime: '08:30 AM',
      endTime: '10:30 AM',
      subjectCode: 'ARB 22013',
      subjectTitleTa: 'அரபு உரைநடை மற்றும் இலக்கியம்',
      subjectTitleEn: 'Classical Arabic Prose & Literature',
      lecturer: 'Dr. M.S.M. Jalaldeen',
      hallOrZoom: 'FIA Lecture Hall 02',
      trackId: 'AL_GENERAL',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 6,
      dayOfWeek: 'Today',
      startTime: '10:45 AM',
      endTime: '12:45 PM',
      subjectCode: 'ABL 22043',
      subjectTitleTa: 'அரபு அணி இலக்கணம் (அல்-பலாகா)',
      subjectTitleEn: 'Arabic Rhetoric (Ilm al-Bayan & Badi)',
      lecturer: 'Dr. A.M. Rafeek',
      hallOrZoom: 'FIA Arabic Studio B',
      trackId: 'AL_SPEC_1',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 7,
      dayOfWeek: 'Today',
      startTime: '01:30 PM',
      endTime: '03:30 PM',
      subjectCode: 'ALG 22053',
      subjectTitleTa: 'நஹ்வு மற்றும் ஸர்ப் (உயர் இலக்கணம்)',
      subjectTitleEn: 'Advanced Nahw & Sarf',
      lecturer: 'Mrs. F.N. Lafir',
      hallOrZoom: 'FIA Lecture Hall 04',
      trackId: 'AL_SPEC_2',
      isPersonal: false,
      ownerRegNo: '',
    },
    {
      id: 8,
      dayOfWeek: 'Today',
      startTime: '03:45 PM',
      endTime: '05:15 PM',
      subjectCode: 'ATM 22063',
      subjectTitleTa: 'அரபு-ஆங்கில ஊடக மொழிபெயர்ப்பு',
      subjectTitleEn: 'Arabic-English Media Translation',
      lecturer: 'Mr. M.Z.A. Careem',
      hallOrZoom: 'Zoom Live • ID 842 1190',
      trackId: 'AL_SPEC_3',
      isPersonal: false,
      ownerRegNo: '',
    },
    // Personal defaults
    {
      id: 9,
      dayOfWeek: 'Today',
      startTime: '06:15 AM',
      endTime: '07:30 AM',
      subjectCode: 'REV-01',
      subjectTitleTa: 'அரபு சொற்களஞ்சிய மீட்டல்',
      subjectTitleEn: 'Morning Arabic Vocabulary Revision',
      lecturer: 'Self Study',
      hallOrZoom: 'Hostel Study Desk',
      trackId: 'IS_GENERAL',
      isPersonal: true,
      ownerRegNo: 'SEU/IS/22/IC/001',
    },
    {
      id: 10,
      dayOfWeek: 'Today',
      startTime: '07:30 PM',
      endTime: '09:00 PM',
      subjectCode: 'GRP-02',
      subjectTitleTa: 'உசூலுல் பிக்ஹ் குழுக் கலந்துரையாடல்',
      subjectTitleEn: 'Usul al-Fiqh Peer Study Group',
      lecturer: 'Batch Study Circle',
      hallOrZoom: 'SEUSL Main Library',
      trackId: 'IS_GENERAL',
      isPersonal: true,
      ownerRegNo: 'SEU/IS/22/IC/001',
    },
    {
      id: 11,
      dayOfWeek: 'Today',
      startTime: '06:30 PM',
      endTime: '08:00 PM',
      subjectCode: 'SHR-PRIV',
      subjectTitleTa: 'ஷரீஆ வழக்கு ஆய்வு மீட்டல்',
      subjectTitleEn: 'Shariah Case Study Revision',
      lecturer: 'Self Study',
      hallOrZoom: 'Room 14 • Oluvil',
      trackId: 'IS_SPEC_2',
      isPersonal: true,
      ownerRegNo: 'SEU/IS/22/IC/012',
    },
    {
      id: 12,
      dayOfWeek: 'Today',
      startTime: '05:30 PM',
      endTime: '07:00 PM',
      subjectCode: 'ARB-PRIV',
      subjectTitleTa: 'அரபு உரைநடை சுய பயிற்சி',
      subjectTitleEn: 'Arabic Prose Self Practice',
      lecturer: 'Self Study',
      hallOrZoom: 'Main Library',
      trackId: 'AL_GENERAL',
      isPersonal: true,
      ownerRegNo: 'SEU/IS/22/AL/001',
    },
  ];
}

export function seedLeads(): TrackLead[] {
  const trackLeadNames: Record<string, Array<[string, string, string]>> = {
    IS_GENERAL: [
      ['M.A.M. Ashfaq', 'SEU/IS/22/IC/004', '077 412 8801'],
      ['F.S. Hana', 'SEU/IS/22/IC/019', '071 884 2210'],
      ['M.N. Ahamed', 'SEU/IS/22/IC/031', '075 660 1192'],
    ],
    IS_SPEC_1: [
      ['A.L.M. Rifath', 'SEU/IS/22/IC/008', '077 205 9914'],
      ['S.F. Nusra', 'SEU/IS/22/IC/022', '076 312 4409'],
      ['M.R. Shifan', 'SEU/IS/22/IC/037', '071 540 7723'],
    ],
    IS_SPEC_2: [
      ['M.I.M. Muaath', 'SEU/IS/22/IC/012', '077 901 3345'],
      ['A.R. Aysha', 'SEU/IS/22/IC/026', '075 782 6610'],
      ['M.F.M. Zakir', 'SEU/IS/22/IC/040', '071 992 1834'],
    ],
    IS_SPEC_3: [
      ['M.H.M. Sajid', 'SEU/IS/22/IC/015', '077 623 5508'],
      ['N.F. Rasha', 'SEU/IS/22/IC/029', '076 809 3412'],
      ['A.C.M. Irfan', 'SEU/IS/22/IC/044', '075 234 9087'],
    ],
    AL_GENERAL: [
      ['M.T.M. Faiz', 'SEU/IS/22/AL/003', '077 319 6640'],
      ['U.H. Shabnam', 'SEU/IS/22/AL/016', '071 745 2298'],
      ['A.S.M. Safwan', 'SEU/IS/22/AL/028', '076 512 8830'],
    ],
    AL_SPEC_1: [
      ['M.N.M. Niyas', 'SEU/IS/22/AL/007', '077 883 1142'],
      ['Z.A.F. Nafha', 'SEU/IS/22/AL/020', '075 490 3371'],
      ['M.K.M. Aaqil', 'SEU/IS/22/AL/033', '071 609 4458'],
    ],
    AL_SPEC_2: [
      ['A.B.M. Harris', 'SEU/IS/22/AL/011', '077 771 9204'],
      ['M.S.F. Ilma', 'SEU/IS/22/AL/024', '076 930 1125'],
      ['M.R.M. Zaid', 'SEU/IS/22/AL/036', '075 318 6654'],
    ],
    AL_SPEC_3: [
      ['M.A.M. Imthiyas', 'SEU/IS/22/AL/014', '077 504 2289'],
      ['F.R.F. Zahra', 'SEU/IS/22/AL/027', '071 812 7790'],
      ['S.M.M. Tharik', 'SEU/IS/22/AL/039', '076 441 5532'],
    ],
  };

  const roles: Array<[string, string]> = [
    ['பிரிவு ஒருங்கிணைப்பாளர்', 'Track Coordinator'],
    ['கல்வி மற்றும் நோட்ஸ் பொறுப்பாளர்', 'Academic & Notes Lead'],
    ['தொடர்பு மற்றும் அட்டவணைப் பொறுப்பாளர்', 'Communications & Timetable Lead'],
  ];

  const list: TrackLead[] = [];
  let nextId = 1;
  for (const track of ACADEMIC_TRACKS) {
    const members = trackLeadNames[track.id] ?? [];
    members.forEach(([name, regNo, phone], index) => {
      const [roleTa, roleEn] = roles[index % roles.length];
      list.push({
        id: nextId++,
        trackId: track.id,
        name,
        regNo,
        roleTa,
        roleEn,
        phone,
        email: `${regNo.toLowerCase().replace(/\//g, '.')}@seu.ac.lk`,
      });
    });
  }
  return list;
}

export function seedTrackUpdates(): TrackUpdate[] {
  const now = Date.now();
  return [
    {
      id: 1,
      trackId: 'IS_GENERAL',
      titleTa: 'ISC 22013 கையேடு மற்றும் கடந்தகால வினாத்தாள்கள்',
      titleEn: 'ISC 22013 Handout & Past Paper Compilation',
      bodyTa: '2019–2023 வரையான உசூலுல் பிக்ஹ் கடந்தகால வினாத்தாள்கள் நோட்ஸ் பகுதியில் பதிவேற்றப்பட்டுள்ளன. வெள்ளிக்கிழமை மாதிரிப் பரீட்சை நடைபெறும்.',
      bodyEn: 'Usul al-Fiqh past papers (2019–2023) have been uploaded to the Notes Hub. Mock tutorial test this Friday at 10 AM.',
      authorLeadName: 'M.A.M. Ashfaq',
      dateLabel: 'Today',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60,
    },
    {
      id: 2,
      trackId: 'IS_SPEC_1',
      titleTa: 'சமகால இஸ்லாமிய சிந்தனை கருத்தரங்கு சமர்ப்பிப்பு',
      titleEn: 'Contemporary Islamic Thought Seminar Abstracts',
      bodyTa: 'Special Track 1 மாணவர்கள் தங்களது 500 சொற்கள் கொண்ட ஆய்வுச் சுருக்கத்தை எதிர்வரும் திங்கட்கிழமைக்குள் சமர்ப்பிக்க வேண்டும்.',
      bodyEn: "Special Track 1 students must submit their 500-word seminar abstracts to Dr. Aliyar's office by Monday.",
      authorLeadName: 'A.L.M. Rifath',
      dateLabel: 'Yesterday',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60 * 20,
    },
    {
      id: 3,
      trackId: 'IS_SPEC_2',
      titleTa: 'ஷரீஆ சிறப்புப் பிரிவு: பிக்ஹ் மன்ற அமர்வு',
      titleEn: 'Shariah Special: Weekly Fiqh Moot Session',
      bodyTa: 'ஒப்பீட்டு பிக்ஹ் (SHR 22053) பாடத்திற்கான குழு விளக்கக்காட்சிப் பட்டியல் வகுப்பறைப் பலகையில் ஒட்டப்பட்டுள்ளது.',
      bodyEn: 'Group presentation schedule for Comparative Fiqh (SHR 22053) is finalized. Check your team slots.',
      authorLeadName: 'M.I.M. Muaath',
      dateLabel: '2 days ago',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 4,
      trackId: 'IS_SPEC_3',
      titleTa: 'இஸ்லாமிய வங்கியல் கள விஜயம் (Field Visit)',
      titleEn: 'Islamic Banking Field Visit Registration',
      bodyTa: 'அமானா வங்கி (Amana Bank) கல்விச் சுற்றுலாவுக்கான சம்மதப் படிவங்களை இந்த வார இறுதிக்குள் கையளிக்கவும்.',
      bodyEn: 'Submit signed consent forms for the Amana Bank educational field visit by Friday 4:00 PM.',
      authorLeadName: 'M.H.M. Sajid',
      dateLabel: 'Today',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60 * 3,
    },
    {
      id: 5,
      trackId: 'AL_GENERAL',
      titleTa: 'அரபு உரைநடை பயிற்சி வகுப்பு',
      titleEn: 'Arabic Prose Extra Coaching Session',
      bodyTa: 'ARB 22013 இலக்கணப் பகுதிக்கான மேலதிக பயிற்சி வகுப்பு புதன்கிழமை பிற்பகல் 3.30 மணிக்கு Hall 02-இல் நடைபெறும்.',
      bodyEn: 'Extra Arabic prose & comprehension session will be held on Wednesday at 3:30 PM in Hall 02.',
      authorLeadName: 'M.T.M. Faiz',
      dateLabel: 'Yesterday',
      isImportant: false,
      createdAtMillis: now - 1000 * 60 * 60 * 24,
    },
    {
      id: 6,
      trackId: 'AL_SPEC_1',
      titleTa: 'அரபு இலக்கியக் கழகக் கவிதைப் போட்டி',
      titleEn: 'Arabic Literary Circle Poetry Workshop',
      bodyTa: 'அல்-பலாகா சிறப்புப் பிரிவு மாணவர்கள் தங்களது அரபுக் கவிதைப் படைப்புகளைப் பகிரலாம்.',
      bodyEn: 'Arabic Literature & Rhetoric track students are invited to submit classical verse analyses.',
      authorLeadName: 'M.N.M. Niyas',
      dateLabel: '2 days ago',
      isImportant: false,
      createdAtMillis: now - 1000 * 60 * 60 * 50,
    },
    {
      id: 7,
      trackId: 'AL_SPEC_2',
      titleTa: 'நஹ்வு அட்டவணை & இஃராப் பயிற்சிகள்',
      titleEn: "Advanced Nahw & I'rab Practice Pack",
      bodyTa: 'புதிய இஃராப் பயிற்சித் தொகுப்பு PDF வடிவில் நோட்ஸ் மையத்தில் இணைக்கப்பட்டுள்ளது.',
      bodyEn: "New I'rab sentence parsing workbook is now linked in the Community Notes Hub.",
      authorLeadName: 'A.B.M. Harris',
      dateLabel: '3 days ago',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60 * 70,
    },
    {
      id: 8,
      trackId: 'AL_SPEC_3',
      titleTa: 'ஊடக மொழிபெயர்ப்பு Live Lab இணைப்பு',
      titleEn: 'Media Translation Zoom Lab Guidelines',
      bodyTa: 'இன்று பிற்பகல் 3.45 Zoom வகுப்பிற்கு Al-Jazeera செய்திப் பகுதியை முன்கூட்டியே வாசித்து வரவும்.',
      bodyEn: "Please review the Arabic news transcript uploaded for today's 3:45 PM Zoom translation lab.",
      authorLeadName: 'M.A.M. Imthiyas',
      dateLabel: 'Today',
      isImportant: true,
      createdAtMillis: now - 1000 * 60 * 60 * 2,
    },
  ];
}

export function seedSharedNotes(): SharedNote[] {
  const now = Date.now();
  return [
    {
      id: 1,
      title: 'Usul al-Fiqh Complete Lecture Summary (Ch 1–5)',
      subjectName: 'Usul al-Fiqh',
      subjectCode: 'ISC 22013',
      trackId: 'IS_GENERAL',
      noteType: 'PDF • Google Drive',
      linkOrContent:
        'https://drive.google.com/seusl-fia-usul-fiqh-ch1-5\nIncludes Qiyas, Ijma, and Maslaha Mursalah comparative tables.',
      authorName: 'F.S. Hana',
      authorRegNo: 'SEU/IS/22/IC/019',
      dateLabel: '28 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 10,
    },
    {
      id: 2,
      title: "Shariah Mu'amalat Contract Diagrams (Murabaha & Mudarabah)",
      subjectName: 'Comparative Fiqh',
      subjectCode: 'SHR 22053',
      trackId: 'IS_SPEC_2',
      noteType: 'Handwritten PDF',
      linkOrContent:
        'https://drive.google.com/seusl-shr22053-muamalat\nFull flowcharts of Islamic commercial contracts with classical Daleel.',
      authorName: 'M.I.M. Muaath',
      authorRegNo: 'SEU/IS/22/IC/012',
      dateLabel: '27 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 24,
    },
    {
      id: 3,
      title: 'Islamic Banking & Takaful Key Definitions & Case Studies',
      subjectName: 'Islamic Banking & Finance',
      subjectCode: 'IBF 22033',
      trackId: 'IS_SPEC_3',
      noteType: 'Summary Sheet',
      linkOrContent:
        'Key exam definitions: Sukuk structures, Wakala vs Mudarabah Takaful models, and Central Bank of Sri Lanka Islamic window regulations.',
      authorName: 'N.F. Rasha',
      authorRegNo: 'SEU/IS/22/IC/029',
      dateLabel: '26 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 4,
      title: 'Contemporary Islamic Thinkers Comparative Matrix',
      subjectName: 'Contemporary Islamic Thought',
      subjectCode: 'IST 22043',
      trackId: 'IS_SPEC_1',
      noteType: 'Slides PDF',
      linkOrContent:
        'https://drive.google.com/seusl-ist22043-slides\nCovers methodology of major 20th-century Islamic reformist scholars.',
      authorName: 'S.F. Nusra',
      authorRegNo: 'SEU/IS/22/IC/022',
      dateLabel: '25 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 72,
    },
    {
      id: 5,
      title: "Ilm al-Bayan: Tashbih & Isti'ara Solved Examples",
      subjectName: 'Arabic Rhetoric',
      subjectCode: 'ABL 22043',
      trackId: 'AL_SPEC_1',
      noteType: 'PDF • Arabic/Tamil',
      linkOrContent:
        'https://drive.google.com/seusl-abl22043-balagha\n40 solved classical poetry examples with Tamil explanations.',
      authorName: 'Z.A.F. Nafha',
      authorRegNo: 'SEU/IS/22/AL/020',
      dateLabel: '27 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 30,
    },
    {
      id: 6,
      title: 'Advanced Nahw: Al-Mubtada, Al-Khabar & Kana Sisters',
      subjectName: 'Arabic Linguistics & Grammar',
      subjectCode: 'ALG 22053',
      trackId: 'AL_SPEC_2',
      noteType: 'Workbook PDF',
      linkOrContent:
        "https://drive.google.com/seusl-alg22053-nahw\nIncludes 60 parsed I'rab sentences for 2nd year exam prep.",
      authorName: 'M.S.F. Ilma',
      authorRegNo: 'SEU/IS/22/AL/024',
      dateLabel: '24 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 90,
    },
    {
      id: 7,
      title: 'Diplomatic & Media Arabic Vocabulary Glossary (250 Terms)',
      subjectName: 'Arabic Translation & Media',
      subjectCode: 'ATM 22063',
      trackId: 'AL_SPEC_3',
      noteType: 'Glossary Doc',
      linkOrContent:
        'Trilingual glossary (Arabic - English - Tamil) for UN, Economic, and Broadcast journalism translation.',
      authorName: 'F.R.F. Zahra',
      authorRegNo: 'SEU/IS/22/AL/027',
      dateLabel: '28 Nov',
      createdAtMillis: now - 1000 * 60 * 60 * 8,
    },
  ];
}

export function seedTransactions(): BaithulMaalTransaction[] {
  const now = Date.now();
  return [
    {
      id: 1,
      titleTa: 'நவம்பர் மாதாந்த தொகுதி சந்தா வசூல் (IS & AL)',
      titleEn: 'November Batch Monthly Collection (IS & AL)',
      amountLkr: 64000,
      isIncome: true,
      category: 'Batch Dues',
      dateLabel: '26 Nov 2026',
      recordedBy: 'M.H.M. Sajid (Treasurer)',
      createdAtMillis: now - 1000 * 60 * 60 * 24,
    },
    {
      id: 2,
      titleTa: 'மருத்துவ அவசர மாணவர் நலன்புரி உதவி',
      titleEn: 'Emergency Medical Student Welfare Grant',
      amountLkr: 15000,
      isIncome: false,
      category: 'Welfare',
      dateLabel: '24 Nov 2026',
      recordedBy: 'M.H.M. Sajid (Treasurer)',
      createdAtMillis: now - 1000 * 60 * 60 * 48,
    },
    {
      id: 3,
      titleTa: 'தொகுதி திறப்பு இருப்பு (Semester II கொண்டுவரப்பட்டது)',
      titleEn: 'Batch Opening Balance Brought Forward',
      amountLkr: 98500,
      isIncome: true,
      category: 'Opening Balance',
      dateLabel: '01 Nov 2026',
      recordedBy: 'FIA 22/23 Treasury',
      createdAtMillis: now - 1000 * 60 * 60 * 600,
    },
    {
      id: 4,
      titleTa: 'சிறப்புப் பிரிவு ஆய்வுக் கருத்தரங்கு அச்சுச் செலவு',
      titleEn: 'Special Track Academic Seminar Printing',
      amountLkr: 8500,
      isIncome: false,
      category: 'Academic',
      dateLabel: '19 Nov 2026',
      recordedBy: 'M.H.M. Sajid (Treasurer)',
      createdAtMillis: now - 1000 * 60 * 60 * 168,
    },
    {
      id: 5,
      titleTa: 'மாணவர் நலன் நன்கொடை (பழைய மாணவர் சங்கம்)',
      titleEn: 'Alumni Welfare Endowment Contribution',
      amountLkr: 25000,
      isIncome: true,
      category: 'Donation',
      dateLabel: '14 Nov 2026',
      recordedBy: 'FIA 22/23 Treasury',
      createdAtMillis: now - 1000 * 60 * 60 * 288,
    },
    {
      id: 6,
      titleTa: 'FIA 22/23 நூலகக் குறிப்புப் புத்தகங்கள் கொள்வனவு',
      titleEn: 'Batch Reference Books & Photocopy Fund',
      amountLkr: 21500,
      isIncome: false,
      category: 'Academic',
      dateLabel: '10 Nov 2026',
      recordedBy: 'M.H.M. Sajid (Treasurer)',
      createdAtMillis: now - 1000 * 60 * 60 * 384,
    },
  ];
}

export function seedStudentDues(): StudentDue[] {
  return [
    { regNo: 'SEU/IS/22/IC/001', studentName: 'M.F.M. Aslam', trackId: 'IS_GENERAL', totalFeeLkr: 3000, paidLkr: 2000, lastPaidDate: '12 Nov 2026', remarksTa: 'டிசம்பர் தவணை Rs. 1,000 நிலுவை', remarksEn: 'December installment Rs. 1,000 pending' },
    { regNo: 'SEU/IS/22/IC/004', studentName: 'M.A.M. Ashfaq', trackId: 'IS_GENERAL', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '20 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
    { regNo: 'SEU/IS/22/IC/008', studentName: 'A.L.M. Rifath', trackId: 'IS_SPEC_1', totalFeeLkr: 3000, paidLkr: 2500, lastPaidDate: '18 Nov 2026', remarksTa: 'மீதி Rs. 500 நிலுவை', remarksEn: 'Remaining Rs. 500 due' },
    { regNo: 'SEU/IS/22/IC/012', studentName: 'M.I.M. Muaath', trackId: 'IS_SPEC_2', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '22 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
    { regNo: 'SEU/IS/22/IC/015', studentName: 'M.H.M. Sajid', trackId: 'IS_SPEC_3', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '15 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
    { regNo: 'SEU/IS/22/IC/019', studentName: 'F.S. Hana', trackId: 'IS_GENERAL', totalFeeLkr: 3000, paidLkr: 1500, lastPaidDate: '05 Nov 2026', remarksTa: 'மீதி Rs. 1,500 நிலுவை', remarksEn: 'Remaining Rs. 1,500 due' },
    { regNo: 'SEU/IS/22/AL/001', studentName: 'M.Z.M. Rizan', trackId: 'AL_GENERAL', totalFeeLkr: 3000, paidLkr: 1000, lastPaidDate: '02 Nov 2026', remarksTa: 'மீதி Rs. 2,000 நிலுவை', remarksEn: 'Remaining Rs. 2,000 due' },
    { regNo: 'SEU/IS/22/AL/003', studentName: 'M.T.M. Faiz', trackId: 'AL_GENERAL', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '21 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
    { regNo: 'SEU/IS/22/AL/007', studentName: 'M.N.M. Niyas', trackId: 'AL_SPEC_1', totalFeeLkr: 3000, paidLkr: 2000, lastPaidDate: '14 Nov 2026', remarksTa: 'மீதி Rs. 1,000 நிலுவை', remarksEn: 'Remaining Rs. 1,000 due' },
    { regNo: 'SEU/IS/22/AL/011', studentName: 'A.B.M. Harris', trackId: 'AL_SPEC_2', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '25 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
    { regNo: 'SEU/IS/22/AL/014', studentName: 'M.A.M. Imthiyas', trackId: 'AL_SPEC_3', totalFeeLkr: 3000, paidLkr: 1500, lastPaidDate: '09 Nov 2026', remarksTa: 'மீதி Rs. 1,500 நிலுவை', remarksEn: 'Remaining Rs. 1,500 due' },
    { regNo: 'SEU/IS/22/AL/027', studentName: 'F.R.F. Zahra', trackId: 'AL_SPEC_3', totalFeeLkr: 3000, paidLkr: 3000, lastPaidDate: '26 Nov 2026', remarksTa: 'முழுமையாகச் செலுத்தப்பட்டது', remarksEn: 'All dues cleared' },
  ];
}

export function seedCandidates(): ElectionCandidate[] {
  return [
    {
      id: 1,
      name: 'M.I.M. Muaath',
      regNo: 'SEU/IS/22/IC/012',
      positionId: 'PRESIDENT',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'டிஜிட்டல் நோட்ஸ் வங்கி, வெளிப்படையான பைத்துல் மால் மற்றும் அனைத்துப் பிரிவு மாணவர்களுக்கும் சமமான கல்வி ஆதரவு.',
      manifestoEn: 'Unified digital notes vault, transparent Baithul Maal ledger, and equal academic support across all General & Special tracks.',
      avatarKey: 'male_1',
      voteCount: 74,
    },
    {
      id: 2,
      name: 'M.T.M. Faiz',
      regNo: 'SEU/IS/22/AL/003',
      positionId: 'PRESIDENT',
      departmentId: 'ARABIC_LANGUAGE',
      manifestoTa: 'இரு துறைகளுக்குமிடையே வலுவான ஒற்றுமை, அரபு-இஸ்லாமிய ஆய்வுக் கருத்தரங்குகள் மற்றும் மாணவர் நலன்புரி நிதி விரிவாக்கம்.',
      manifestoEn: 'Stronger inter-departmental unity, Arabic & Islamic research symposiums, and expanded student welfare grants.',
      avatarKey: 'male_2',
      voteCount: 62,
    },
    {
      id: 3,
      name: 'F.S. Hana',
      regNo: 'SEU/IS/22/IC/019',
      positionId: 'VICE_PRESIDENT',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'பெண் மாணவர்களுக்கான கல்வி வழிகாட்டல், நூலக நேர நீட்டிப்பு மற்றும் சிறப்புப் பிரிவு சக மாணவர் பயிற்சி.',
      manifestoEn: 'Enhanced mentorship for female undergraduates, extended reading access, and peer-led Special Track clinics.',
      avatarKey: 'female_1',
      voteCount: 81,
    },
    {
      id: 4,
      name: 'A.B.M. Harris',
      regNo: 'SEU/IS/22/AL/011',
      positionId: 'VICE_PRESIDENT',
      departmentId: 'ARABIC_LANGUAGE',
      manifestoTa: 'மொழி ஆய்வக வசதிகளை மேம்படுத்தல் மற்றும் போட்டிப் பரீட்சைகளுக்கான வழிகாட்டல்.',
      manifestoEn: 'Upgrading Arabic language lab access and career readiness workshops for graduating students.',
      avatarKey: 'male_2',
      voteCount: 55,
    },
    {
      id: 5,
      name: 'F.R.F. Zahra',
      regNo: 'SEU/IS/22/AL/027',
      positionId: 'SECRETARY',
      departmentId: 'ARABIC_LANGUAGE',
      manifestoTa: 'வேகமான பீட அறிவிப்புகள், ஒழுங்கமைக்கப்பட்ட நேர அட்டவணை மற்றும் அனைத்துக் கூட்ட அறிக்கைகளின் டிஜிட்டல் பதிவு.',
      manifestoEn: 'Instant bilingual announcements, zero-conflict timetable coordination, and public digital meeting minutes.',
      avatarKey: 'female_1',
      voteCount: 79,
    },
    {
      id: 6,
      name: 'M.A.M. Ashfaq',
      regNo: 'SEU/IS/22/IC/004',
      positionId: 'SECRETARY',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'விரிவுரையாளர்களுக்கும் மாணவர்களுக்கும் இடையே சுமூகமான தொடர்பு மற்றும் பரீட்சை மீட்டல் முகாம்கள்.',
      manifestoEn: 'Seamless student-faculty communication and organized pre-exam revision camps.',
      avatarKey: 'male_1',
      voteCount: 57,
    },
    {
      id: 7,
      name: 'M.H.M. Sajid',
      regNo: 'SEU/IS/22/IC/015',
      positionId: 'TREASURER',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'ஒவ்வொரு சதம் LKR-உம் வெளிப்படையாகப் பதிவு செய்யப்படும் மாதாந்த பைத்துல் மால் அறிக்கை.',
      manifestoEn: '100% transparent monthly Baithul Maal audit reports and compassionate installment plans.',
      avatarKey: 'male_2',
      voteCount: 88,
    },
    {
      id: 8,
      name: 'N.F. Rasha',
      regNo: 'SEU/IS/22/IC/029',
      positionId: 'TREASURER',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'டிஜிட்டல் ரசீது முறை மற்றும் அவசர கல்வி உதவி நிதியம்.',
      manifestoEn: 'Instant digital receipt tracking and dedicated emergency textbook bursary fund.',
      avatarKey: 'female_1',
      voteCount: 48,
    },
    {
      id: 9,
      name: 'M.N.M. Niyas',
      regNo: 'SEU/IS/22/AL/007',
      positionId: 'COMMITTEE',
      departmentId: 'ARABIC_LANGUAGE',
      manifestoTa: 'விளையாட்டு, கலாசார நிகழ்வுகள் மற்றும் 22/23 தொகுதி ஒற்றுமை நிகழ்வுகள்.',
      manifestoEn: 'Organizing FIA 22/23 cultural evenings, debates, and inter-faculty sports events.',
      avatarKey: 'male_1',
      voteCount: 69,
    },
    {
      id: 10,
      name: 'S.F. Nusra',
      regNo: 'SEU/IS/22/IC/022',
      positionId: 'COMMITTEE',
      departmentId: 'ISLAMIC_STUDIES',
      manifestoTa: 'பசுமைப் பல்கலைக்கழகத் திட்டம் மற்றும் சமூக சேவைத் திட்டங்கள்.',
      manifestoEn: 'Leading campus community outreach, Iftar coordination, and sustainability initiatives.',
      avatarKey: 'female_1',
      voteCount: 67,
    },
  ];
}

export function defaultAttendanceCoursesForStudent(
  ownerRegNo: string,
  startingId: number
): AttendanceCourse[] {
  return [
    { id: startingId, ownerRegNo, courseCode: 'ISC 22013', courseTitleTa: 'உசூலுல் பிக்ஹ்', courseTitleEn: 'Usul al-Fiqh', attendedClasses: 18, totalClasses: 20 },
    { id: startingId + 1, ownerRegNo, courseCode: 'ARB 22013', courseTitleTa: 'அரபு உரைநடை', courseTitleEn: 'Arabic Prose & Literature', attendedClasses: 15, totalClasses: 20 },
    { id: startingId + 2, ownerRegNo, courseCode: 'SHR 22053', courseTitleTa: 'ஒப்பீட்டு பிக்ஹ்', courseTitleEn: 'Comparative Fiqh', attendedClasses: 14, totalClasses: 19 },
    { id: startingId + 3, ownerRegNo, courseCode: 'IBF 22033', courseTitleTa: 'இஸ்லாமிய வங்கியல்', courseTitleEn: 'Islamic Banking & Takaful', attendedClasses: 17, totalClasses: 20 },
    { id: startingId + 4, ownerRegNo, courseCode: 'ABL 22043', courseTitleTa: 'அரபு அணி இலக்கணம்', courseTitleEn: 'Arabic Rhetoric (Balagha)', attendedClasses: 13, totalClasses: 18 },
    { id: startingId + 5, ownerRegNo, courseCode: 'ATM 22063', courseTitleTa: 'ஊடக மொழிபெயர்ப்பு', courseTitleEn: 'Media Translation', attendedClasses: 16, totalClasses: 18 },
  ];
}

export function seedAttendanceCourses(): AttendanceCourse[] {
  const s1 = defaultAttendanceCoursesForStudent('SEU/IS/22/IC/001', 1);
  const s2 = defaultAttendanceCoursesForStudent('SEU/IS/22/IC/012', 7).map((c, idx) =>
    idx === 0 ? { ...c, attendedClasses: 19, totalClasses: 20 } : c
  );
  const s3 = defaultAttendanceCoursesForStudent('SEU/IS/22/AL/001', 13);
  return [...s1, ...s2, ...s3];
}

export function defaultGpaCoursesForStudent(
  ownerRegNo: string,
  startingId: number
): GpaCourse[] {
  return [
    { id: startingId, ownerRegNo, courseCode: 'IBM 22013', courseTitle: 'Islamic Business Management', credits: 3, gradeLetter: 'A' },
    { id: startingId + 1, ownerRegNo, courseCode: 'ARB 22013', courseTitle: 'Arabic Prose & Literature', credits: 3, gradeLetter: 'A-' },
    { id: startingId + 2, ownerRegNo, courseCode: 'SHR 22053', courseTitle: 'Comparative Fiqh', credits: 3, gradeLetter: 'B+' },
    { id: startingId + 3, ownerRegNo, courseCode: 'IBF 22033', courseTitle: 'Islamic Banking & Takaful', credits: 3, gradeLetter: 'A' },
    { id: startingId + 4, ownerRegNo, courseCode: 'IST 22043', courseTitle: 'Contemporary Islamic Thought', credits: 3, gradeLetter: 'B+' },
    { id: startingId + 5, ownerRegNo, courseCode: 'ENG 22012', courseTitle: 'Academic English II', credits: 2, gradeLetter: 'A' },
  ];
}

export function seedGpaCourses(): GpaCourse[] {
  return [
    ...defaultGpaCoursesForStudent('SEU/IS/22/IC/001', 1),
    ...defaultGpaCoursesForStudent('SEU/IS/22/IC/012', 7),
    ...defaultGpaCoursesForStudent('SEU/IS/22/AL/001', 13),
  ];
}

export const PRIMARY_ADMIN_EMAIL = 'muaathahamed02@gmail.com';

export function seedDirectory(): StudentDirectoryEntry[] {
  return [
    { regNo: 'SEU/IS/22/IC/001', name: 'M.F.M. Aslam', trackId: 'IS_GENERAL', hometown: 'Kalmunai', phone: '077 102 3341', roleBadgeTa: 'மாணவர்', roleBadgeEn: 'Student', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/004', name: 'M.A.M. Ashfaq', trackId: 'IS_GENERAL', hometown: 'Kattankudy', phone: '077 412 8801', roleBadgeTa: 'IS பொதுப் பிரிவு Lead', roleBadgeEn: 'IS General Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/008', name: 'A.L.M. Rifath', trackId: 'IS_SPEC_1', hometown: 'Akkaraipattu', phone: '077 205 9914', roleBadgeTa: 'சிறப்பு 1 Lead', roleBadgeEn: 'IS Special 1 Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/012', name: 'M.I.M. Muaath', trackId: 'IS_SPEC_2', hometown: 'Sammanthurai', phone: '077 901 3345', email: PRIMARY_ADMIN_EMAIL, roleBadgeTa: 'நிர்வாகி • ஷரீஆ சிறப்பு Lead', roleBadgeEn: 'Admin • Shariah Special Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/015', name: 'M.H.M. Sajid', trackId: 'IS_SPEC_3', hometown: 'Kinniya', phone: '077 623 5508', roleBadgeTa: 'பைத்துல் மால் பொருளாளர்', roleBadgeEn: 'Baithul Maal Treasurer', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/019', name: 'F.S. Hana', trackId: 'IS_GENERAL', hometown: 'Mawanella', phone: '071 884 2210', roleBadgeTa: 'IS கல்வி Lead', roleBadgeEn: 'IS Academic Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/022', name: 'S.F. Nusra', trackId: 'IS_SPEC_1', hometown: 'Galle', phone: '076 312 4409', roleBadgeTa: 'சிறப்பு 1 Lead', roleBadgeEn: 'IS Special 1 Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/029', name: 'N.F. Rasha', trackId: 'IS_SPEC_3', hometown: 'Kandy', phone: '076 809 3412', roleBadgeTa: 'வங்கியல் சிறப்பு Lead', roleBadgeEn: 'Banking Special Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/001', name: 'M.Z.M. Rizan', trackId: 'AL_GENERAL', hometown: 'Nintavur', phone: '075 881 2033', roleBadgeTa: 'மாணவர்', roleBadgeEn: 'Student', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/003', name: 'M.T.M. Faiz', trackId: 'AL_GENERAL', hometown: 'Eravur', phone: '077 319 6640', roleBadgeTa: 'AL பொதுப் பிரிவு Lead', roleBadgeEn: 'AL General Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/007', name: 'M.N.M. Niyas', trackId: 'AL_SPEC_1', hometown: 'Puttalam', phone: '077 883 1142', roleBadgeTa: 'இலக்கிய சிறப்பு Lead', roleBadgeEn: 'AL Literature Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/011', name: 'A.B.M. Harris', trackId: 'AL_SPEC_2', hometown: 'Kurunegala', phone: '077 771 9204', roleBadgeTa: 'இலக்கண சிறப்பு Lead', roleBadgeEn: 'AL Grammar Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/014', name: 'M.A.M. Imthiyas', trackId: 'AL_SPEC_3', hometown: 'Addalaichenai', phone: '077 504 2289', roleBadgeTa: 'மொழிபெயர்ப்பு Lead', roleBadgeEn: 'Translation Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/027', name: 'F.R.F. Zahra', trackId: 'AL_SPEC_3', hometown: 'Colombo', phone: '071 812 7790', roleBadgeTa: 'ஊடக சிறப்பு Lead', roleBadgeEn: 'AL Media Lead', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/026', name: 'A.R. Aysha', trackId: 'IS_SPEC_2', hometown: 'Kandy', phone: '075 782 6610', roleBadgeTa: 'தேர்தல் குழு உறுப்பினர்', roleBadgeEn: 'Election Committee', pinCode: '1234' },
    { regNo: 'SEU/IS/22/IC/040', name: 'M.F.M. Zakir', trackId: 'IS_SPEC_2', hometown: 'Trincomalee', phone: '071 992 1834', roleBadgeTa: 'தேர்தல் குழு உறுப்பினர்', roleBadgeEn: 'Election Committee', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/020', name: 'Z.A.F. Nafha', trackId: 'AL_SPEC_1', hometown: 'Beruwala', phone: '075 490 3371', roleBadgeTa: 'தேர்தல் குழு உறுப்பினர்', roleBadgeEn: 'Election Committee', pinCode: '1234' },
    { regNo: 'SEU/IS/22/AL/024', name: 'M.S.F. Ilma', trackId: 'AL_SPEC_2', hometown: 'Matale', phone: '076 930 1125', roleBadgeTa: 'தேர்தல் குழு உறுப்பினர்', roleBadgeEn: 'Election Committee', pinCode: '1234' },
  ];
}

export function seedElectionCommittee(): ElectionCommitteeMember[] {
  return [
    { regNo: 'SEU/IS/22/IC/008', name: 'A.L.M. Rifath', roleTa: 'தலைமைத் தேர்தல் அதிகாரி', roleEn: 'Chief Returning Officer', appointedAtMillis: 1 },
    { regNo: 'SEU/IS/22/IC/026', name: 'A.R. Aysha', roleTa: 'உதவித் தேர்தல் அதிகாரி', roleEn: 'Deputy Returning Officer', appointedAtMillis: 2 },
    { regNo: 'SEU/IS/22/IC/040', name: 'M.F.M. Zakir', roleTa: 'வாக்குப் பதிவு கண்காணிப்பாளர்', roleEn: 'Ballot Observer', appointedAtMillis: 3 },
    { regNo: 'SEU/IS/22/AL/014', name: 'M.A.M. Imthiyas', roleTa: 'அரபுத் துறை கண்காணிப்பாளர்', roleEn: 'Arabic Dept Observer', appointedAtMillis: 4 },
    { regNo: 'SEU/IS/22/AL/020', name: 'Z.A.F. Nafha', roleTa: 'சரிபார்ப்பு அதிகாரி', roleEn: 'Verification Officer', appointedAtMillis: 5 },
    { regNo: 'SEU/IS/22/AL/024', name: 'M.S.F. Ilma', roleTa: 'முடிவுகள் தணிக்கையாளர்', roleEn: 'Results Auditor', appointedAtMillis: 6 },
  ];
}
