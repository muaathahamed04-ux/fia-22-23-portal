import type {
  AdminCommandPlan,
  CommandTargetSection,
} from '../components/AdminCommandBox';
import type { AcademicTrackId } from '../types/models';

const SECTION_LABELS: Record<
  CommandTargetSection,
  { en: string; ta: string }
> = {
  ANNOUNCEMENT: {
    en: 'Pinned Announcements (Home)',
    ta: 'முக்கிய அறிவிப்புகள் (முகப்பு)',
  },
  POLL: {
    en: 'Batch Polls (Home)',
    ta: 'மாணவர் வாக்கெடுப்பு (Polls)',
  },
  TIMETABLE: {
    en: 'Official Timetable (Today)',
    ta: 'பீட நேர அட்டவணை (Timetable)',
  },
  TRACK_UPDATE: {
    en: 'Track Updates (Leads Hub)',
    ta: 'பிரிவு அறிவிப்புகள் (Leads Hub)',
  },
  NOTE: {
    en: 'Notes Hub (Study Materials)',
    ta: 'நோட்ஸ் தளம் (Notes Hub)',
  },
  BAITHUL_MAAL: {
    en: 'Baithul Maal Ledger',
    ta: 'பைத்துல் மால் நிதியப் பதிவேடு',
  },
  BRANDING: {
    en: 'Portal Title & Banner',
    ta: 'தளத் தலைப்பு & பேனர்',
  },
};

function normalizeTanglishForTranslation(input: string): string {
  const replacements: Array<[RegExp, string]> = [
    [/\bnaalai\b/gi, 'tomorrow'],
    [/\bnaalaikku\b/gi, 'tomorrow'],
    [/\bindru\b|\binraikku\b/gi, 'today'],
    [/\bkaalai\b|\bkalai\b/gi, 'morning'],
    [/\bpirpahak\b|\bpirpakal\b|\bmaalai\b/gi, 'afternoon'],
    [/\bvakuppu\b|\bclass\b/gi, 'lecture class'],
    [/\barivippu\b|\barivithal\b/gi, 'announcement'],
    [/\bavasaram\b/gi, 'urgent'],
    [/\bparitchai\b|\bparichai\b/gi, 'exam'],
    [/\bvidumurai\b|\bleave\b/gi, 'holiday'],
    [/\bkooddam\b|\bkoottam\b/gi, 'meeting'],
    [/\bmaattrappaddullathu\b|\bmaatram\b/gi, 'changed to'],
    [/\bnadaiperum\b/gi, 'will be held'],
    [/\brathu\b/gi, 'cancelled'],
    [/\bpoll podu\b/gi, 'create a poll'],
    [/\btherivu\b/gi, 'option'],
    [/\bmani\b/gi, 'o clock'],
  ];

  let out = input.trim();
  for (const [pattern, replacement] of replacements) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

async function translateTextSafe(
  text: string,
  targetLang: 'en' | 'ta'
): Promise<string | null> {
  const cleaned = text.trim();
  if (!cleaned || typeof navigator !== 'undefined' && !navigator.onLine) {
    return null;
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 3000);
  try {
    const queryText =
      targetLang === 'en' ? normalizeTanglishForTranslation(cleaned) : cleaned;
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(
      queryText
    )}`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    const data = (await res.json()) as unknown;
    if (!Array.isArray(data) || !Array.isArray(data[0])) return null;
    const translated = (data[0] as unknown[])
      .map((part) => (Array.isArray(part) && typeof part[0] === 'string' ? part[0] : ''))
      .join('')
      .trim();
    return translated || null;
  } catch {
    return null;
  } finally {
    window.clearTimeout(timer);
  }
}

function detectTrackId(text: string): AcademicTrackId {
  const lower = text.toLowerCase();
  if (/\b(itc|thought|civilization|நாகரிகம்)\b/i.test(lower)) return 'IS_SPEC_1';
  if (/\b(ilj|sharia|law|jurisprudence|ஷரீஆ|சட்டம்)\b/i.test(lower)) return 'IS_SPEC_2';
  if (/\b(ibf|ibm|banking|finance|வங்கி)\b/i.test(lower)) return 'IS_SPEC_3';
  if (/\b(alc|literature|இலக்கியம்)\b/i.test(lower)) return 'AL_SPEC_1';
  if (/\b(alg|linguistics|grammar|இலக்கணம்)\b/i.test(lower)) return 'AL_SPEC_2';
  if (/\b(tms|translation|media|மொழிபெயர்ப்பு)\b/i.test(lower)) return 'AL_SPEC_3';
  if (/\b(arabic|al_general|அரபு)\b/i.test(lower)) return 'AL_GENERAL';
  return 'IS_GENERAL';
}

function detectTargetSection(text: string): CommandTargetSection {
  const lower = text.toLowerCase();
  if (
    /\b(poll|vote|voting|choices?|options?)\b/i.test(lower) ||
    /வாக்கெடுப்பு|ஓட்டு|தேர்வுகள்|வாக்குப்பதிவு/.test(text)
  ) {
    return 'POLL';
  }
  if (
    /\b(baithul\s*maal|fund|income|expense|dues|payment|lkr|rs\.?)\b/i.test(lower) ||
    /நிதியம்|வரவு|செலவு|பைத்துல்\s*மால்|ரூபா/.test(text)
  ) {
    return 'BAITHUL_MAAL';
  }
  if (
    /\b(note|notes|pdf|drive\.google|slides|handout|material)\b/i.test(lower) ||
    /நோட்ஸ்|குறிப்பு|பாடக்குறிப்பு/.test(text)
  ) {
    return 'NOTE';
  }
  if (
    /\b(timetable|schedule|time\s*table)\b/i.test(lower) ||
    /நேர\s*அட்டவணை|அட்டவணை/.test(text)
  ) {
    return 'TIMETABLE';
  }
  if (
    /\b(track\s*update|coordinator\s*update|lead\s*update)\b/i.test(lower) ||
    /பிரிவு\s*அறிவிப்பு|ஒருங்கிணைப்பாளர்/.test(text)
  ) {
    return 'TRACK_UPDATE';
  }
  if (
    /\b(university\s*name|faculty\s*name|batch\s*badge|banner\s*title)\b/i.test(lower)
  ) {
    return 'BRANDING';
  }
  return 'ANNOUNCEMENT';
}

function extractSubjectCode(text: string): string {
  const match = text.match(/\b([A-Za-z]{2,4})\s*[- ]?\s*(\d{4,5})\b/);
  if (!match) return '';
  return `${match[1].toUpperCase()} ${match[2]}`;
}

function extractTimes(text: string): { startTime: string; endTime: string } {
  const timeMatches = Array.from(
    text.matchAll(/\b(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|AM|PM)\b/g)
  );
  if (timeMatches.length >= 2) {
    const fmt = (m: RegExpMatchArray) =>
      `${m[1].padStart(2, '0')}:${m[2] ?? '00'} ${m[3].toUpperCase()}`;
    return { startTime: fmt(timeMatches[0]), endTime: fmt(timeMatches[1]) };
  }
  if (timeMatches.length === 1) {
    const m = timeMatches[0];
    const startHr = Number.parseInt(m[1], 10);
    const mins = m[2] ?? '00';
    const mer = m[3].toUpperCase();
    const endHr = ((startHr + 1) % 12) + 1;
    const endMer = startHr === 10 || startHr === 11 ? (mer === 'AM' ? 'PM' : 'AM') : mer;
    return {
      startTime: `${String(startHr).padStart(2, '0')}:${mins} ${mer}`,
      endTime: `${String(endHr).padStart(2, '0')}:${mins} ${endMer}`,
    };
  }
  const tamilTime = text.match(/(காலை|மதியம்|பிற்பகல்|மாலை)?\s*(\d{1,2})\s*மணி/);
  if (tamilTime) {
    const hr = Number.parseInt(tamilTime[2], 10);
    const period = tamilTime[1] ?? '';
    const isPm =
      period.includes('மதிய') ||
      period.includes('பிற்பக') ||
      period.includes('மாலை') ||
      (hr >= 1 && hr <= 6);
    const mer = isPm ? 'PM' : 'AM';
    const endHr = ((hr + 1) % 12) + 1;
    return {
      startTime: `${String(hr).padStart(2, '0')}:00 ${mer}`,
      endTime: `${String(endHr).padStart(2, '0')}:00 ${mer}`,
    };
  }
  return { startTime: '09:00 AM', endTime: '11:00 AM' };
}

function extractHallOrZoom(text: string): string {
  if (/\bzoom\b/i.test(text)) return 'Zoom Online Session';
  const hallMatch = text.match(/(?:Lecture\s*)?Hall\s*[-#]?\s*\d{1,3}/i);
  if (hallMatch) return hallMatch[0].replace(/\s+/g, ' ').trim();
  const roomMatch = text.match(/\b(?:Room|Lab|Auditorium)\s*[-#]?\s*[A-Za-z0-9]+/i);
  if (roomMatch) return roomMatch[0].trim();
  return 'FIA Lecture Hall 01';
}

function extractLecturer(text: string): string {
  const docMatch = text.match(/(?:Dr\.|Prof\.|Mr\.|Ms\.|Ustadh)\s+[A-Za-z. ]{3,35}/);
  return docMatch ? docMatch[0].trim() : 'FIA Lecturer';
}

function extractAmount(text: string): number {
  const m = text.match(/(?:Rs\.?|LKR)?\s*([\d,]{2,10})/i);
  if (!m) return 1000;
  const num = Number.parseFloat(m[1].replace(/,/g, ''));
  return Number.isFinite(num) && num > 0 ? num : 1000;
}

function extractPollOptionsRaw(text: string): string[] {
  const numbered = Array.from(text.matchAll(/(?:^|\s)\d[.)]\s*([^,\n\d]+)/g)).map(
    (m) => m[1].trim()
  );
  if (numbered.length >= 2) return numbered.slice(0, 6);

  const quoted = Array.from(text.matchAll(/["']([^"']{1,50})["']/g)).map((m) =>
    m[1].trim()
  );
  if (quoted.length >= 2) return quoted.slice(0, 6);

  const commaMatch = text.match(
    /([A-Za-z0-9\u0B80-\u0BFF .'-]{2,35}(?:\s*,\s*[A-Za-z0-9\u0B80-\u0BFF .'-]{2,35}){1,5})/
  );
  if (commaMatch) {
    const parts = commaMatch[1]
      .split(',')
      .map((p) =>
        p
          .replace(/ஆகிய.*$/g, '')
          .replace(/ஆகியவை.*$/g, '')
          .trim()
      )
      .filter((p) => p.length > 0);
    if (parts.length >= 2) return parts.slice(0, 6);
  }

  return ['Yes / Approve', 'No / Reschedule'];
}

function toEasyEnglishHeadline(text: string, section: CommandTargetSection): string {
  const clean = text.replace(/\s+/g, ' ').trim();
  const withoutInstructionVerbs = clean
    .replace(
      /\b(post an? (urgent )?notice( that)?|create a poll( for)?|add (to )?(timetable|schedule)|announcement|notice)\b[:\s-]*/gi,
      ''
    )
    .trim();
  const base = withoutInstructionVerbs || clean;
  const firstSentence = base.split(/[.!?\n]/)[0]?.trim() || base;
  if (firstSentence.length <= 72) {
    return firstSentence.charAt(0).toUpperCase() + firstSentence.slice(1);
  }
  const prefix =
    section === 'POLL'
      ? 'Batch Poll'
      : section === 'TIMETABLE'
        ? 'Class Schedule Update'
        : 'Batch Announcement';
  return `${prefix}: ${firstSentence.slice(0, 56).trim()}...`;
}

export async function analyzeCommandForStaticHost(
  command: string
): Promise<AdminCommandPlan> {
  const trimmed = command.trim();
  const targetSection = detectTargetSection(trimmed);
  const trackId = detectTrackId(trimmed);
  const subjectCode = extractSubjectCode(trimmed) || 'IBM 22013';
  const isUrgent =
    /\b(urgent|important|cancel|postpone|deadline|exam|today|tomorrow)\b/i.test(
      trimmed
    ) || /அவசர|முக்கிய|ரத்து|மாற்ற|பரீட்சை|நாளை|இன்று/.test(trimmed);

  const [enTranslation, taTranslation] = await Promise.all([
    translateTextSafe(trimmed, 'en'),
    translateTextSafe(trimmed, 'ta'),
  ]);

  const easyEnglishFull =
    enTranslation || normalizeTanglishForTranslation(trimmed);
  const tamilFull = taTranslation || trimmed;

  const { startTime, endTime } = extractTimes(easyEnglishFull + ' ' + trimmed);
  const hallOrZoom = extractHallOrZoom(easyEnglishFull + ' ' + trimmed);
  const lecturer = extractLecturer(easyEnglishFull + ' ' + trimmed);
  const amountLkr = extractAmount(trimmed);
  const sectionMeta = SECTION_LABELS[targetSection];

  let titleEn = toEasyEnglishHeadline(easyEnglishFull, targetSection);
  let titleTa =
    tamilFull.split(/[.!?\n]/)[0]?.trim().slice(0, 80) || titleEn;
  let bodyEn = easyEnglishFull;
  let bodyTa = tamilFull;
  let pollOptions: AdminCommandPlan['pollOptions'] = [];

  if (targetSection === 'POLL') {
    const rawOpts = extractPollOptionsRaw(trimmed);
    const translatedOpts = await Promise.all(
      rawOpts.map(async (raw, idx) => {
        const [optEn, optTa] = await Promise.all([
          translateTextSafe(raw, 'en'),
          translateTextSafe(raw, 'ta'),
        ]);
        return {
          id: `opt_${Date.now()}_${idx + 1}`,
          textEn: (optEn || raw).trim(),
          textTa: (optTa || raw).trim(),
        };
      })
    );
    pollOptions = translatedOpts;
    if (!titleEn.endsWith('?')) {
      titleEn = titleEn.replace(/[.!]+$/, '') + '?';
    }
    bodyEn = '';
    bodyTa = '';
  } else if (targetSection === 'TIMETABLE') {
    titleEn =
      titleEn.length > 48
        ? `${subjectCode} Lecture Session`
        : titleEn;
    titleTa =
      titleTa.length > 48
        ? `${subjectCode} விரிவுரை`
        : titleTa;
  } else if (targetSection === 'BAITHUL_MAAL') {
    const isIncome =
      /\b(income|received|collected|donation|deposit)\b/i.test(
        easyEnglishFull
      ) || /வரவு|கிடைத்த|வசூல்/.test(trimmed);
    return {
      targetSection,
      targetLabelEn: sectionMeta.en,
      targetLabelTa: sectionMeta.ta,
      actionSummaryEn: `Will add a ${isIncome ? 'Income (+)' : 'Expense (-)'} entry of LKR ${amountLkr.toLocaleString()} to the Baithul Maal ledger.`,
      actionSummaryTa: `பைத்துல் மால் நிதியப் பதிவேட்டில் LKR ${amountLkr.toLocaleString()} ${isIncome ? 'வரவு (+)' : 'செலவு (-)'} பதிவாகச் சேர்க்கப்படும்.`,
      reasoningEn:
        'Detected financial transaction details and formatted it in Easy English and Tamil. You can edit any field below before approving.',
      reasoningTa:
        'நிதி விபரம் கண்டறியப்பட்டு Easy English மற்றும் தமிழ் வடிவில் தயாரிக்கப்பட்டுள்ளது. கீழே சரிபார்த்து அனுமதிக்கலாம்.',
      titleEn,
      titleTa,
      bodyEn: '',
      bodyTa: '',
      isUrgent: isIncome,
      trackId,
      subjectCode,
      subjectName: '',
      startTime: '',
      endTime: '',
      lecturer: '',
      hallOrZoom: '',
      noteType: '',
      amountLkr,
      category: isIncome ? 'Batch Dues' : 'Batch Expense',
      pollOptions: [],
    };
  }

  return {
    targetSection,
    targetLabelEn: sectionMeta.en,
    targetLabelTa: sectionMeta.ta,
    actionSummaryEn: `Will publish this to ${sectionMeta.en} in clear Easy English and Tamil.`,
    actionSummaryTa: `இந்த விபரம் ${sectionMeta.ta} பகுதியில் தெளிவான Easy English மற்றும் தமிழ் வடிவில் சேமிக்கப்படும்.`,
    reasoningEn:
      'Analyzed your instruction directly in the browser and prepared Easy English & Tamil drafts. You can edit any field below before approving.',
    reasoningTa:
      'உங்கள் கட்டளை பகுப்பாய்வு செய்யப்பட்டு Easy English மற்றும் தமிழ் வடிவில் தயாரிக்கப்பட்டுள்ளது. தேவையெனில் திருத்திவிட்டு "சரி, அப்டேட் செய்" என்பதை அழுத்தவும்.',
    titleEn,
    titleTa,
    bodyEn,
    bodyTa,
    isUrgent,
    trackId,
    subjectCode,
    subjectName: titleEn,
    startTime,
    endTime,
    lecturer,
    hallOrZoom,
    noteType: 'PDF • Google Drive',
    amountLkr: 0,
    category: 'Batch Fund',
    pollOptions,
  };
}
