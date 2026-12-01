export type AppLanguage = 'ta' | 'en';

export type DepartmentId = 'ISLAMIC_STUDIES' | 'ARABIC_LANGUAGE';
export type DegreeTypeId = 'GENERAL' | 'SPECIAL';
export type AcademicTrackId =
  | 'IS_GENERAL'
  | 'IS_SPEC_1'
  | 'IS_SPEC_2'
  | 'IS_SPEC_3'
  | 'AL_GENERAL'
  | 'AL_SPEC_1'
  | 'AL_SPEC_2'
  | 'AL_SPEC_3';

export type MainTab = 'HOME' | 'LEADS' | 'NOTES' | 'BAITHUL_MAAL' | 'ELECTION';
export type SecondaryDestination = 'NONE' | 'UTILITIES' | 'ADMIN_PANEL';
export type ElectionPositionId =
  | 'PRESIDENT'
  | 'VICE_PRESIDENT'
  | 'SECRETARY'
  | 'TREASURER'
  | 'COMMITTEE';

export interface DepartmentMeta {
  id: DepartmentId;
  nameEn: string;
  nameTa: string;
  shortCode: 'IS' | 'AL';
}

export const DEPARTMENTS: DepartmentMeta[] = [
  {
    id: 'ISLAMIC_STUDIES',
    nameEn: 'Department of Islamic Studies',
    nameTa: 'இஸ்லாமிய கற்கைகள் துறை',
    shortCode: 'IS',
  },
  {
    id: 'ARABIC_LANGUAGE',
    nameEn: 'Department of Arabic Language',
    nameTa: 'அரபு மொழித் துறை',
    shortCode: 'AL',
  },
];

export interface DegreeTypeMeta {
  id: DegreeTypeId;
  nameEn: string;
  nameTa: string;
}

export const DEGREE_TYPES: DegreeTypeMeta[] = [
  { id: 'GENERAL', nameEn: 'General Degree', nameTa: 'பொதுப் பட்டப்படிப்பு' },
  { id: 'SPECIAL', nameEn: 'Special Degree', nameTa: 'சிறப்புப் பட்டப்படிப்பு' },
];

export interface AcademicTrackMeta {
  id: AcademicTrackId;
  department: DepartmentId;
  degreeType: DegreeTypeId;
  code: string;
  nameEn: string;
  nameTa: string;
}

export const ACADEMIC_TRACKS: AcademicTrackMeta[] = [
  {
    id: 'IS_GENERAL',
    department: 'ISLAMIC_STUDIES',
    degreeType: 'GENERAL',
    code: 'IS-GEN',
    nameEn: 'Islamic Studies (General)',
    nameTa: 'இஸ்லாமிய கற்கைகள் (பொது)',
  },
  {
    id: 'IS_SPEC_1',
    department: 'ISLAMIC_STUDIES',
    degreeType: 'SPECIAL',
    code: 'IS-SP1',
    nameEn: 'Special 1: Islamic Thought & Civilization',
    nameTa: 'சிறப்பு 1: இஸ்லாமிய சிந்தனை & நாகரிகம்',
  },
  {
    id: 'IS_SPEC_2',
    department: 'ISLAMIC_STUDIES',
    degreeType: 'SPECIAL',
    code: 'IS-SP2',
    nameEn: 'Special 2: Islamic Law & Jurisprudence (Shariah)',
    nameTa: 'சிறப்பு 2: இஸ்லாமிய சட்டம் & பிக்ஹ் (ஷரீஆ)',
  },
  {
    id: 'IS_SPEC_3',
    department: 'ISLAMIC_STUDIES',
    degreeType: 'SPECIAL',
    code: 'IS-SP3',
    nameEn: 'Special 3: Islamic Banking & Finance',
    nameTa: 'சிறப்பு 3: இஸ்லாமிய வங்கியல் & பொருளாதாரம்',
  },
  {
    id: 'AL_GENERAL',
    department: 'ARABIC_LANGUAGE',
    degreeType: 'GENERAL',
    code: 'AL-GEN',
    nameEn: 'Arabic Language (General)',
    nameTa: 'அரபு மொழி (பொது)',
  },
  {
    id: 'AL_SPEC_1',
    department: 'ARABIC_LANGUAGE',
    degreeType: 'SPECIAL',
    code: 'AL-SP1',
    nameEn: 'Special 1: Arabic Literature & Rhetoric',
    nameTa: 'சிறப்பு 1: அரபு இலக்கியம் & அணி இலக்கணம்',
  },
  {
    id: 'AL_SPEC_2',
    department: 'ARABIC_LANGUAGE',
    degreeType: 'SPECIAL',
    code: 'AL-SP2',
    nameEn: 'Special 2: Arabic Linguistics & Grammar',
    nameTa: 'சிறப்பு 2: அரபு மொழியியல் & இலக்கணம்',
  },
  {
    id: 'AL_SPEC_3',
    department: 'ARABIC_LANGUAGE',
    degreeType: 'SPECIAL',
    code: 'AL-SP3',
    nameEn: 'Special 3: Arabic Translation & Media',
    nameTa: 'சிறப்பு 3: அரபு மொழிபெயர்ப்பு & ஊடகவியல்',
  },
];

export interface ElectionPositionMeta {
  id: ElectionPositionId;
  nameEn: string;
  nameTa: string;
}

export const ELECTION_POSITIONS: ElectionPositionMeta[] = [
  { id: 'PRESIDENT', nameEn: 'President', nameTa: 'தலைவர்' },
  { id: 'VICE_PRESIDENT', nameEn: 'Vice President', nameTa: 'உப தலைவர்' },
  { id: 'SECRETARY', nameEn: 'General Secretary', nameTa: 'பொதுச் செயலாளர்' },
  { id: 'TREASURER', nameEn: 'Treasurer', nameTa: 'பொருளாளர்' },
  { id: 'COMMITTEE', nameEn: 'Committee Member', nameTa: 'செயற்குழு உறுப்பினர்' },
];

export interface TimetableEntry {
  id: number;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  subjectCode: string;
  subjectTitleTa: string;
  subjectTitleEn: string;
  lecturer: string;
  hallOrZoom: string;
  trackId: string;
  isPersonal: boolean;
  ownerRegNo: string;
}

export interface PinnedAlert {
  id: number;
  titleTa: string;
  titleEn: string;
  messageTa: string;
  messageEn: string;
  isUrgent: boolean;
  timestampLabel: string;
  createdAtMillis: number;
  imageDataUrl?: string;
  audioDataUrl?: string;
  audioDurationSec?: number;
}

export interface PollOption {
  id: string;
  textTa: string;
  textEn: string;
}

export interface BatchPoll {
  id: number;
  questionTa: string;
  questionEn: string;
  options: PollOption[];
  isOpen: boolean;
  createdAtMillis: number;
}

export interface PollVote {
  pollId: number;
  optionId: string;
  voterUid: string;
  votedAtMillis: number;
}

export interface TrackLead {
  id: number;
  trackId: string;
  name: string;
  regNo: string;
  roleTa: string;
  roleEn: string;
  phone: string;
  email: string;
}

export interface TrackUpdate {
  id: number;
  trackId: string;
  titleTa: string;
  titleEn: string;
  bodyTa: string;
  bodyEn: string;
  authorLeadName: string;
  dateLabel: string;
  isImportant: boolean;
  createdAtMillis: number;
}

export interface SharedNote {
  id: number;
  title: string;
  subjectName: string;
  subjectCode: string;
  trackId: string;
  noteType: string;
  linkOrContent: string;
  authorName: string;
  authorRegNo: string;
  dateLabel: string;
  createdAtMillis: number;
}

export interface BaithulMaalTransaction {
  id: number;
  titleTa: string;
  titleEn: string;
  amountLkr: number;
  isIncome: boolean;
  category: string;
  dateLabel: string;
  recordedBy: string;
  createdAtMillis: number;
}

export interface StudentDue {
  regNo: string;
  studentName: string;
  trackId: string;
  totalFeeLkr: number;
  paidLkr: number;
  lastPaidDate: string;
  remarksTa: string;
  remarksEn: string;
}

export interface ElectionCandidate {
  id: number;
  name: string;
  regNo: string;
  positionId: string;
  departmentId: string;
  manifestoTa: string;
  manifestoEn: string;
  avatarKey: string;
  voteCount: number;
}

export interface VoterRecord {
  voterKey: string;
  regNo: string;
  positionId: string;
  candidateId: number;
  votedAtMillis: number;
}

export interface AttendanceCourse {
  id: number;
  ownerRegNo: string;
  courseCode: string;
  courseTitleTa: string;
  courseTitleEn: string;
  attendedClasses: number;
  totalClasses: number;
}

export interface GpaCourse {
  id: number;
  ownerRegNo: string;
  courseCode: string;
  courseTitle: string;
  credits: number;
  gradeLetter: string;
}

export interface StudentDirectoryEntry {
  regNo: string;
  name: string;
  trackId: string;
  hometown: string;
  phone: string;
  email?: string;
  roleBadgeTa: string;
  roleBadgeEn: string;
  pinCode: string;
  ownerUid?: string;
  photoDataUrl?: string;
}

export interface ElectionCommitteeMember {
  regNo: string;
  name: string;
  roleTa: string;
  roleEn: string;
  appointedAtMillis: number;
}

export interface PortalSettings {
  logoDataUrl: string;
  heroImageDataUrl: string;
  brandWordmark: string;
  universityNameEn: string;
  universityNameTa: string;
  facultyNameEn: string;
  facultyNameTa: string;
  batchBadgeEn: string;
  batchBadgeTa: string;
}

export const DEFAULT_PORTAL_SETTINGS: PortalSettings = {
  logoDataUrl: '/images/ic_fia_emblem_art.jpg',
  heroImageDataUrl: '/images/img_fia_hero.jpg',
  brandWordmark: 'SEUSL • FIA 22/23',
  universityNameEn: 'South Eastern University of Sri Lanka (SEUSL)',
  universityNameTa: 'இலங்கை தென்கிழக்குப் பல்கலைக்கழகம் (SEUSL)',
  facultyNameEn: 'Faculty of Islamic Studies & Arabic Language (FIA)',
  facultyNameTa: 'இஸ்லாமிய கற்கைகள் & அரபு மொழி பீடம் (FIA)',
  batchBadgeEn: '22/23 Batch • 2nd Year',
  batchBadgeTa: '22/23 தொகுதி • 2ம் வருடம்',
};

export type EnrollmentStatus = 'PENDING' | 'REJECTED';

export interface EnrollmentRequest {
  regNo: string;
  name: string;
  trackId: string;
  hometown: string;
  phone: string;
  email?: string;
  pinCode: string;
  status: EnrollmentStatus;
  requestedAtMillis: number;
  applicantUid?: string;
  photoDataUrl?: string;
}

export type StudentLoginResult =
  | { status: 'SUCCESS'; student: StudentDirectoryEntry }
  | { status: 'ENROLLMENT_SUBMITTED'; regNo: string }
  | { status: 'PENDING_APPROVAL'; regNo: string }
  | { status: 'REJECTED'; regNo: string }
  | { status: 'ALREADY_ENROLLED'; regNo: string }
  | { status: 'AUTH_REQUIRED' }
  | { status: 'OWNED_BY_OTHER_ACCOUNT'; regNo: string }
  | { status: 'MISSING_FIELDS' }
  | { status: 'INVALID_REG_FORMAT' }
  | { status: 'WRONG_PIN' }
  | { status: 'NOT_REGISTERED' };

export type VoteResult = 'SUCCESS' | 'ALREADY_VOTED' | 'INVALID_REG_NO';

export const REG_NO_REGEX = /^SEU\/IS\/22\/(IC|AL)\/\d{3,4}$/;

export function detectDepartmentFromRegNo(regNo: string): DepartmentId | null {
  const upper = regNo.trim().toUpperCase();
  if (/^SEU\/IS\/22\/IC\//.test(upper)) return 'ISLAMIC_STUDIES';
  if (/^SEU\/IS\/22\/AL\//.test(upper)) return 'ARABIC_LANGUAGE';
  return null;
}

export function getDepartmentTitle(deptId: DepartmentId, lang: AppLanguage): string {
  const dept = DEPARTMENTS.find((d) => d.id === deptId) ?? DEPARTMENTS[0];
  return lang === 'ta' ? dept.nameTa : dept.nameEn;
}

export function getDegreeTypeTitle(degreeId: DegreeTypeId, lang: AppLanguage): string {
  const deg = DEGREE_TYPES.find((d) => d.id === degreeId) ?? DEGREE_TYPES[0];
  return lang === 'ta' ? deg.nameTa : deg.nameEn;
}

export function getTrackById(id: string): AcademicTrackMeta {
  return ACADEMIC_TRACKS.find((t) => t.id === id) ?? ACADEMIC_TRACKS[0];
}

export function getTrackTitle(track: AcademicTrackMeta, lang: AppLanguage): string {
  return lang === 'ta' ? track.nameTa : track.nameEn;
}

export function getTracksForDepartmentAndDegree(
  dept: DepartmentId,
  degreeType: DegreeTypeId
): AcademicTrackMeta[] {
  return ACADEMIC_TRACKS.filter(
    (t) => t.department === dept && t.degreeType === degreeType
  );
}

export function getElectionPositionTitle(
  pos: ElectionPositionMeta,
  lang: AppLanguage
): string {
  return lang === 'ta' ? pos.nameTa : pos.nameEn;
}

export function getPendingLkr(due: StudentDue): number {
  return Math.max(0, due.totalFeeLkr - due.paidLkr);
}

export function formatLkr(amount: number): string {
  const rounded = Math.round(amount);
  return `Rs. ${rounded.toLocaleString('en-US')}`;
}

export function gradePoint(grade: string): number {
  switch (grade) {
    case 'A+':
    case 'A':
      return 4.0;
    case 'A-':
      return 3.7;
    case 'B+':
      return 3.3;
    case 'B':
      return 3.0;
    case 'B-':
      return 2.7;
    case 'C+':
      return 2.3;
    case 'C':
      return 2.0;
    case 'C-':
      return 1.7;
    case 'D+':
      return 1.3;
    case 'D':
      return 1.0;
    default:
      return 0.0;
  }
}

export function formatReleaseTimestamp(millis: number): string {
  if (!millis || millis <= 0) return '—';
  const d = new Date(millis);
  return d.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
