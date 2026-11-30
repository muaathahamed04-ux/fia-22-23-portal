import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  PRIMARY_ADMIN_EMAIL,
  defaultAttendanceCoursesForStudent,
  defaultGpaCoursesForStudent,
  seedAlerts,
  seedAttendanceCourses,
  seedCandidates,
  seedDirectory,
  seedElectionCommittee,
  seedGpaCourses,
  seedLeads,
  seedSharedNotes,
  seedStudentDues,
  seedTimetable,
  seedTrackUpdates,
  seedTransactions,
} from '../data/seedData';
import { getStrings, type AppStrings } from '../i18n/appStrings';
import {
  type AcademicTrackId,
  type AppLanguage,
  type AttendanceCourse,
  type BaithulMaalTransaction,
  DEFAULT_PORTAL_SETTINGS,
  type DegreeTypeId,
  type DepartmentId,
  type ElectionCandidate,
  type ElectionCommitteeMember,
  type EnrollmentRequest,
  type GpaCourse,
  type MainTab,
  type PinnedAlert,
  type PortalSettings,
  REG_NO_REGEX,
  type SecondaryDestination,
  type SharedNote,
  type StudentDirectoryEntry,
  type StudentDue,
  type StudentLoginResult,
  type TimetableEntry,
  type TrackLead,
  type TrackUpdate,
  type VoterRecord,
  getTrackById,
  getTracksForDepartmentAndDegree,
  gradePoint,
} from '../types/models';

const STORAGE_KEY = 'fia_2223_portal_store_v1';

interface PersistedData {
  language: AppLanguage;
  languageChosenByUser: boolean;
  isVotingOpen: boolean;
  loggedInRegNo: string | null;
  resultsReleaseTimeMillis: number;
  alerts: PinnedAlert[];
  timetable: TimetableEntry[];
  leads: TrackLead[];
  trackUpdates: TrackUpdate[];
  sharedNotes: SharedNote[];
  transactions: BaithulMaalTransaction[];
  studentDues: StudentDue[];
  candidates: ElectionCandidate[];
  voterRecords: VoterRecord[];
  attendanceCourses: AttendanceCourse[];
  gpaCourses: GpaCourse[];
  directory: StudentDirectoryEntry[];
  pendingEnrollments: EnrollmentRequest[];
  committeeMembers: ElectionCommitteeMember[];
  adminEmails: string[];
  portalSettings: PortalSettings;
}

function createInitialPersistedData(): PersistedData {
  return {
    language: 'en',
    languageChosenByUser: false,
    isVotingOpen: true,
    loggedInRegNo: null,
    resultsReleaseTimeMillis: Date.now() + 2 * 60 * 60 * 1000,
    alerts: seedAlerts(),
    timetable: seedTimetable(),
    leads: seedLeads(),
    trackUpdates: seedTrackUpdates(),
    sharedNotes: seedSharedNotes(),
    transactions: seedTransactions(),
    studentDues: seedStudentDues(),
    candidates: seedCandidates(),
    voterRecords: [],
    attendanceCourses: seedAttendanceCourses(),
    gpaCourses: seedGpaCourses(),
    directory: seedDirectory(),
    pendingEnrollments: [],
    committeeMembers: seedElectionCommittee(),
    adminEmails: [PRIMARY_ADMIN_EMAIL, 'muaathahamed04@gmail.com'],
    portalSettings: { ...DEFAULT_PORTAL_SETTINGS },
  };
}

function loadFromStorage(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialPersistedData();
    const parsed = JSON.parse(raw) as Partial<PersistedData>;
    const defaults = createInitialPersistedData();
    const languageChosenByUser = parsed.languageChosenByUser === true;
    return {
      language: languageChosenByUser && parsed.language === 'ta' ? 'ta' : 'en',
      languageChosenByUser,
      isVotingOpen: typeof parsed.isVotingOpen === 'boolean' ? parsed.isVotingOpen : true,
      loggedInRegNo: parsed.loggedInRegNo ?? null,
      resultsReleaseTimeMillis:
        typeof parsed.resultsReleaseTimeMillis === 'number'
          ? parsed.resultsReleaseTimeMillis
          : defaults.resultsReleaseTimeMillis,
      alerts: Array.isArray(parsed.alerts) ? parsed.alerts : defaults.alerts,
      timetable: Array.isArray(parsed.timetable) ? parsed.timetable : defaults.timetable,
      leads: Array.isArray(parsed.leads) ? parsed.leads : defaults.leads,
      trackUpdates: Array.isArray(parsed.trackUpdates) ? parsed.trackUpdates : defaults.trackUpdates,
      sharedNotes: Array.isArray(parsed.sharedNotes) ? parsed.sharedNotes : defaults.sharedNotes,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : defaults.transactions,
      studentDues: Array.isArray(parsed.studentDues) ? parsed.studentDues : defaults.studentDues,
      candidates: Array.isArray(parsed.candidates) ? parsed.candidates : defaults.candidates,
      voterRecords: Array.isArray(parsed.voterRecords) ? parsed.voterRecords : defaults.voterRecords,
      attendanceCourses: Array.isArray(parsed.attendanceCourses)
        ? parsed.attendanceCourses
        : defaults.attendanceCourses,
      gpaCourses: Array.isArray(parsed.gpaCourses) ? parsed.gpaCourses : defaults.gpaCourses,
      directory: Array.isArray(parsed.directory)
        ? parsed.directory.map((s) =>
            s.regNo.toUpperCase() === 'SEU/IS/22/012' && !s.email
              ? { ...s, email: PRIMARY_ADMIN_EMAIL }
              : s
          )
        : defaults.directory,
      pendingEnrollments: Array.isArray(parsed.pendingEnrollments)
        ? parsed.pendingEnrollments
        : [],
      committeeMembers: Array.isArray(parsed.committeeMembers)
        ? parsed.committeeMembers
        : defaults.committeeMembers,
      adminEmails: Array.isArray(parsed.adminEmails)
        ? Array.from(
            new Set([
              PRIMARY_ADMIN_EMAIL,
              'muaathahamed04@gmail.com',
              ...parsed.adminEmails.map((e) => e.trim().toLowerCase()).filter(Boolean),
            ])
          )
        : defaults.adminEmails,
      portalSettings: parsed.portalSettings
        ? { ...DEFAULT_PORTAL_SETTINGS, ...parsed.portalSettings }
        : defaults.portalSettings,
    };
  } catch {
    return createInitialPersistedData();
  }
}

function nextNumericId(items: Array<{ id: number }>): number {
  return items.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
}

export interface FiaContextValue {
  language: AppLanguage;
  strings: AppStrings;
  loggedInRegNo: string | null;
  currentStudent: StudentDirectoryEntry | null;
  activeTab: MainTab;
  secondaryDestination: SecondaryDestination;
  selectedDepartment: DepartmentId | null;
  selectedDegreeType: DegreeTypeId | null;
  selectedTrackId: AcademicTrackId | null;
  alerts: PinnedAlert[];
  officialTimetable: TimetableEntry[];
  leads: TrackLead[];
  trackUpdates: TrackUpdate[];
  sharedNotes: SharedNote[];
  transactions: BaithulMaalTransaction[];
  candidates: ElectionCandidate[];
  voterRecords: VoterRecord[];
  directory: StudentDirectoryEntry[];
  pendingEnrollments: EnrollmentRequest[];
  myPersonalTimetable: TimetableEntry[];
  myStudentDue: StudentDue | null;
  myAttendanceCourses: AttendanceCourse[];
  myGpaCourses: GpaCourse[];
  adminAllStudentDues: StudentDue[];
  committeeMembers: ElectionCommitteeMember[];
  resultsReleaseTimeMillis: number;
  isVotingOpen: boolean;
  feedbackMessage: string | null;
  isAdminUnlocked: boolean;
  isCurrentStudentAdmin: boolean;
  adminEmails: string[];
  portalSettings: PortalSettings;
  totalIncomeLkr: number;
  totalExpenseLkr: number;
  currentBalanceLkr: number;
  isCurrentStudentCommitteeMember: boolean;
  calculatedGpa: number;
  totalGpaCredits: number;
  isResultsPubliclyReleased: (nowMillis?: number) => boolean;
  canViewElectionResults: (nowMillis?: number) => boolean;
  toggleLanguage: () => void;
  loginStudent: (regNo: string, pin: string) => StudentLoginResult;
  registerStudent: (
    regNo: string,
    name: string,
    trackId: string,
    hometown: string,
    phone: string,
    pin: string,
    email?: string
  ) => StudentLoginResult;
  logoutStudent: () => void;
  selectTab: (tab: MainTab) => void;
  openSecondary: (dest: SecondaryDestination) => void;
  closeSecondary: () => void;
  selectDepartment: (dept: DepartmentId | null) => void;
  selectDegreeType: (degreeType: DegreeTypeId | null) => void;
  selectTrack: (trackId: AcademicTrackId | null) => void;
  clearFeedback: () => void;
  showFeedback: (msg: string) => void;
  saveTimetableSlot: (entry: Omit<TimetableEntry, 'id'> & { id?: number }) => void;
  deleteTimetableSlot: (id: number) => void;
  shareNote: (input: {
    title: string;
    subjectName: string;
    subjectCode: string;
    trackId: string;
    noteType: string;
    linkOrContent: string;
    authorName: string;
    authorRegNo: string;
  }) => void;
  castVoteForCurrentStudent: (candidate: ElectionCandidate) => void;
  recordAttendance: (course: AttendanceCourse, present: boolean) => void;
  addGpaCourse: (code: string, title: string, credits: number, grade: string) => void;
  updateGpaCourseGrade: (course: GpaCourse, newGrade: string) => void;
  deleteGpaCourse: (id: number) => void;
  unlockAdmin: (credential: string) => boolean;
  unlockWithCurrentStudentAdmin: () => boolean;
  lockAdmin: () => void;
  addAdminEmail: (email: string) => boolean;
  removeAdminEmail: (email: string) => void;
  saveAlert: (alert: Omit<PinnedAlert, 'id'> & { id?: number }) => void;
  deleteAlert: (id: number) => void;
  saveLead: (lead: Omit<TrackLead, 'id'> & { id?: number }) => void;
  deleteLead: (id: number) => void;
  saveTrackUpdate: (update: Omit<TrackUpdate, 'id'> & { id?: number }) => void;
  deleteTrackUpdate: (id: number) => void;
  saveSharedNote: (note: Omit<SharedNote, 'id'> & { id?: number }) => void;
  deleteSharedNote: (id: number) => void;
  saveTransaction: (tx: Omit<BaithulMaalTransaction, 'id'> & { id?: number }) => void;
  deleteTransaction: (id: number) => void;
  saveStudentDue: (due: StudentDue) => void;
  deleteStudentDue: (regNo: string) => void;
  saveCandidate: (candidate: Omit<ElectionCandidate, 'id'> & { id?: number }) => void;
  deleteCandidate: (id: number) => void;
  toggleVotingOpen: () => void;
  resetDemoBallots: () => void;
  setResultsReleaseTimeMillis: (millis: number) => void;
  saveCommitteeMember: (member: ElectionCommitteeMember) => void;
  deleteCommitteeMember: (regNo: string) => void;
  saveStudentAccount: (student: StudentDirectoryEntry) => void;
  deleteStudentAccount: (regNo: string) => void;
  approveEnrollment: (regNo: string) => void;
  rejectEnrollment: (regNo: string) => void;
  deleteEnrollmentRequest: (regNo: string) => void;
  savePortalSettings: (settings: PortalSettings) => void;
  resetPortalSettings: () => void;
}

const FiaContext = createContext<FiaContextValue | null>(null);

export const FiaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<PersistedData>(() => loadFromStorage());
  const [activeTab, setActiveTab] = useState<MainTab>('HOME');
  const [secondaryDestination, setSecondaryDestination] = useState<SecondaryDestination>('NONE');
  const [selectedDepartment, setSelectedDepartment] = useState<DepartmentId | null>(null);
  const [selectedDegreeType, setSelectedDegreeType] = useState<DegreeTypeId | null>(null);
  const [selectedTrackId, setSelectedTrackId] = useState<AcademicTrackId | null>(null);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
  }, [data]);

  const strings = useMemo(() => getStrings(data.language), [data.language]);

  const currentStudent = useMemo(() => {
    if (!data.loggedInRegNo) return null;
    return (
      data.directory.find(
        (s) => s.regNo.toUpperCase() === data.loggedInRegNo?.toUpperCase()
      ) ?? null
    );
  }, [data.directory, data.loggedInRegNo]);

  const officialTimetable = useMemo(
    () => data.timetable.filter((t) => !t.isPersonal),
    [data.timetable]
  );

  const myPersonalTimetable = useMemo(() => {
    if (!data.loggedInRegNo) return [];
    const target = data.loggedInRegNo.toUpperCase();
    return data.timetable.filter(
      (t) => t.isPersonal && t.ownerRegNo.toUpperCase() === target
    );
  }, [data.timetable, data.loggedInRegNo]);

  const myStudentDue = useMemo(() => {
    if (!data.loggedInRegNo) return null;
    const target = data.loggedInRegNo.toUpperCase();
    return data.studentDues.find((d) => d.regNo.toUpperCase() === target) ?? null;
  }, [data.studentDues, data.loggedInRegNo]);

  const myAttendanceCourses = useMemo(() => {
    if (!data.loggedInRegNo) return [];
    const target = data.loggedInRegNo.toUpperCase();
    return data.attendanceCourses.filter((c) => c.ownerRegNo.toUpperCase() === target);
  }, [data.attendanceCourses, data.loggedInRegNo]);

  const myGpaCourses = useMemo(() => {
    if (!data.loggedInRegNo) return [];
    const target = data.loggedInRegNo.toUpperCase();
    return data.gpaCourses.filter((c) => c.ownerRegNo.toUpperCase() === target);
  }, [data.gpaCourses, data.loggedInRegNo]);

  const adminAllStudentDues = useMemo(
    () => (isAdminUnlocked ? data.studentDues : []),
    [isAdminUnlocked, data.studentDues]
  );

  const totalIncomeLkr = useMemo(
    () =>
      data.transactions
        .filter((t) => t.isIncome)
        .reduce((acc, t) => acc + t.amountLkr, 0),
    [data.transactions]
  );

  const totalExpenseLkr = useMemo(
    () =>
      data.transactions
        .filter((t) => !t.isIncome)
        .reduce((acc, t) => acc + t.amountLkr, 0),
    [data.transactions]
  );

  const currentBalanceLkr = totalIncomeLkr - totalExpenseLkr;

  const isCurrentStudentCommitteeMember = useMemo(() => {
    if (!data.loggedInRegNo) return false;
    const target = data.loggedInRegNo.toUpperCase();
    return data.committeeMembers.some((m) => m.regNo.toUpperCase() === target);
  }, [data.committeeMembers, data.loggedInRegNo]);

  const isCurrentStudentAdmin = useMemo(() => {
    const email = currentStudent?.email?.trim().toLowerCase();
    return Boolean(email && data.adminEmails.includes(email));
  }, [currentStudent, data.adminEmails]);

  const isResultsPubliclyReleased = useCallback(
    (nowMillis: number = Date.now()) =>
      data.resultsReleaseTimeMillis > 0 && data.resultsReleaseTimeMillis <= nowMillis,
    [data.resultsReleaseTimeMillis]
  );

  const canViewElectionResults = useCallback(
    (nowMillis: number = Date.now()) =>
      isAdminUnlocked ||
      isCurrentStudentAdmin ||
      isCurrentStudentCommitteeMember ||
      isResultsPubliclyReleased(nowMillis),
    [
      isAdminUnlocked,
      isCurrentStudentAdmin,
      isCurrentStudentCommitteeMember,
      isResultsPubliclyReleased,
    ]
  );

  const totalGpaCredits = useMemo(
    () => myGpaCourses.reduce((acc, c) => acc + c.credits, 0),
    [myGpaCourses]
  );

  const calculatedGpa = useMemo(() => {
    if (totalGpaCredits === 0) return 0;
    const totalPoints = myGpaCourses.reduce(
      (acc, c) => acc + c.credits * gradePoint(c.gradeLetter),
      0
    );
    return totalPoints / totalGpaCredits;
  }, [myGpaCourses, totalGpaCredits]);

  const toggleLanguage = useCallback(() => {
    setData((prev) => ({
      ...prev,
      language: prev.language === 'ta' ? 'en' : 'ta',
      languageChosenByUser: true,
    }));
  }, []);

  const loginStudent = useCallback(
    (regNo: string, pin: string): StudentLoginResult => {
      const cleanReg = regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) return { status: 'INVALID_REG_FORMAT' };
      const student = data.directory.find((s) => s.regNo.toUpperCase() === cleanReg);
      if (!student) {
        const enrollment = data.pendingEnrollments.find(
          (e) => e.regNo.toUpperCase() === cleanReg
        );
        if (enrollment) {
          if (enrollment.status === 'REJECTED') {
            return { status: 'REJECTED', regNo: cleanReg };
          }
          return { status: 'PENDING_APPROVAL', regNo: cleanReg };
        }
        return { status: 'NOT_REGISTERED' };
      }
      if (student.pinCode !== pin.trim()) return { status: 'WRONG_PIN' };

      setData((prev) => {
        const hasAttendance = prev.attendanceCourses.some(
          (c) => c.ownerRegNo.toUpperCase() === cleanReg
        );
        const hasGpa = prev.gpaCourses.some(
          (c) => c.ownerRegNo.toUpperCase() === cleanReg
        );
        const nextAttendance = hasAttendance
          ? prev.attendanceCourses
          : [
              ...prev.attendanceCourses,
              ...defaultAttendanceCoursesForStudent(
                cleanReg,
                nextNumericId(prev.attendanceCourses)
              ),
            ];
        const nextGpa = hasGpa
          ? prev.gpaCourses
          : [
              ...prev.gpaCourses,
              ...defaultGpaCoursesForStudent(cleanReg, nextNumericId(prev.gpaCourses)),
            ];
        return {
          ...prev,
          loggedInRegNo: cleanReg,
          attendanceCourses: nextAttendance,
          gpaCourses: nextGpa,
        };
      });

      const track = getTrackById(student.trackId);
      setActiveTab('HOME');
      setSecondaryDestination('NONE');
      setSelectedDepartment(track.department);
      setSelectedDegreeType(track.degreeType);
      setSelectedTrackId(track.id);

      return { status: 'SUCCESS', student };
    },
    [data.directory, data.pendingEnrollments]
  );

  const registerStudent = useCallback(
    (
      regNo: string,
      name: string,
      trackId: string,
      hometown: string,
      phone: string,
      pin: string,
      email?: string
    ): StudentLoginResult => {
      const cleanReg = regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) return { status: 'INVALID_REG_FORMAT' };

      const cleanName = name.trim();
      const cleanPhone = phone.trim();
      const cleanPin = pin.trim();
      if (!cleanName || !cleanPhone || cleanPin.length < 4) {
        return { status: 'MISSING_FIELDS' };
      }

      const alreadyApproved = data.directory.some(
        (d) => d.regNo.toUpperCase() === cleanReg
      );
      if (alreadyApproved) {
        return { status: 'ALREADY_ENROLLED', regNo: cleanReg };
      }

      const cleanEmail = email?.trim().toLowerCase() || undefined;
      const request: EnrollmentRequest = {
        regNo: cleanReg,
        name: cleanName,
        trackId,
        hometown: hometown.trim() || 'Oluvil',
        phone: cleanPhone,
        email: cleanEmail,
        pinCode: cleanPin,
        status: 'PENDING',
        requestedAtMillis: Date.now(),
      };

      setData((prev) => {
        const rest = prev.pendingEnrollments.filter(
          (e) => e.regNo.toUpperCase() !== cleanReg
        );
        return {
          ...prev,
          pendingEnrollments: [request, ...rest],
        };
      });

      return { status: 'ENROLLMENT_SUBMITTED', regNo: cleanReg };
    },
    [data.directory]
  );

  const logoutStudent = useCallback(() => {
    setData((prev) => ({ ...prev, loggedInRegNo: null }));
    setActiveTab('HOME');
    setSecondaryDestination('NONE');
    setSelectedDepartment(null);
    setSelectedDegreeType(null);
    setSelectedTrackId(null);
  }, []);

  const selectTab = useCallback((tab: MainTab) => {
    setActiveTab(tab);
    setSecondaryDestination('NONE');
  }, []);

  const openSecondary = useCallback((dest: SecondaryDestination) => {
    setSecondaryDestination(dest);
  }, []);

  const closeSecondary = useCallback(() => {
    setSecondaryDestination('NONE');
  }, []);

  const selectDepartment = useCallback(
    (dept: DepartmentId | null) => {
      setSelectedDepartment(dept);
      if (dept === null) {
        setSelectedDegreeType(null);
        setSelectedTrackId(null);
      } else if (selectedTrackId) {
        const tr = getTrackById(selectedTrackId);
        if (tr.department !== dept) setSelectedTrackId(null);
      }
    },
    [selectedTrackId]
  );

  const selectDegreeType = useCallback(
    (degreeType: DegreeTypeId | null) => {
      const dept = selectedDepartment ?? 'ISLAMIC_STUDIES';
      if (degreeType !== null) setSelectedDepartment(dept);
      setSelectedDegreeType(degreeType);
      if (degreeType === null) {
        setSelectedTrackId(null);
      } else if (degreeType === 'GENERAL') {
        const first = getTracksForDepartmentAndDegree(dept, 'GENERAL')[0];
        setSelectedTrackId(first?.id ?? null);
      } else {
        const existing = selectedTrackId ? getTrackById(selectedTrackId) : null;
        if (existing && existing.department === dept && existing.degreeType === 'SPECIAL') {
          setSelectedTrackId(existing.id);
        } else {
          const first = getTracksForDepartmentAndDegree(dept, 'SPECIAL')[0];
          setSelectedTrackId(first?.id ?? null);
        }
      }
    },
    [selectedDepartment, selectedTrackId]
  );

  const selectTrack = useCallback((trackId: AcademicTrackId | null) => {
    if (trackId === null) {
      setSelectedTrackId(null);
    } else {
      const track = getTrackById(trackId);
      setSelectedDepartment(track.department);
      setSelectedDegreeType(track.degreeType);
      setSelectedTrackId(track.id);
    }
  }, []);

  const clearFeedback = useCallback(() => setFeedbackMessage(null), []);
  const showFeedback = useCallback((msg: string) => setFeedbackMessage(msg), []);

  const saveTimetableSlot = useCallback(
    (entry: Omit<TimetableEntry, 'id'> & { id?: number }) => {
      setData((prev) => {
        const owner = entry.isPersonal
          ? entry.ownerRegNo || prev.loggedInRegNo || ''
          : '';
        if (entry.id && entry.id > 0) {
          return {
            ...prev,
            timetable: prev.timetable.map((t) =>
              t.id === entry.id ? { ...entry, id: entry.id, ownerRegNo: owner } : t
            ),
          };
        }
        const newEntry: TimetableEntry = {
          ...entry,
          id: nextNumericId(prev.timetable),
          ownerRegNo: owner,
        };
        return { ...prev, timetable: [...prev.timetable, newEntry] };
      });
    },
    []
  );

  const deleteTimetableSlot = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      timetable: prev.timetable.filter((t) => t.id !== id),
    }));
  }, []);

  const shareNote = useCallback(
    (input: {
      title: string;
      subjectName: string;
      subjectCode: string;
      trackId: string;
      noteType: string;
      linkOrContent: string;
      authorName: string;
      authorRegNo: string;
    }) => {
      setData((prev) => {
        const note: SharedNote = {
          id: nextNumericId(prev.sharedNotes),
          title: input.title.trim(),
          subjectName: input.subjectName.trim(),
          subjectCode: input.subjectCode.trim().toUpperCase(),
          trackId: input.trackId,
          noteType: input.noteType.trim(),
          linkOrContent: input.linkOrContent.trim(),
          authorName: input.authorName.trim(),
          authorRegNo: input.authorRegNo.trim().toUpperCase(),
          dateLabel: 'Just now',
          createdAtMillis: Date.now(),
        };
        return { ...prev, sharedNotes: [note, ...prev.sharedNotes] };
      });
    },
    []
  );

  const castVoteForCurrentStudent = useCallback(
    (candidate: ElectionCandidate) => {
      const cleanReg = data.loggedInRegNo?.trim().toUpperCase();
      if (!cleanReg || !REG_NO_REGEX.test(cleanReg)) {
        setFeedbackMessage(strings.invalidRegNoMessage);
        return;
      }
      const voterKey = `${cleanReg}|${candidate.positionId}`;
      const alreadyVoted = data.voterRecords.some((v) => v.voterKey === voterKey);
      if (alreadyVoted) {
        setFeedbackMessage(strings.alreadyVotedMessage);
        return;
      }

      setData((prev) => ({
        ...prev,
        voterRecords: [
          ...prev.voterRecords,
          {
            voterKey,
            regNo: cleanReg,
            positionId: candidate.positionId,
            candidateId: candidate.id,
            votedAtMillis: Date.now(),
          },
        ],
        candidates: prev.candidates.map((c) =>
          c.id === candidate.id ? { ...c, voteCount: c.voteCount + 1 } : c
        ),
      }));
      setFeedbackMessage(strings.voteSuccessMessage);
    },
    [data.loggedInRegNo, data.voterRecords, strings]
  );

  const recordAttendance = useCallback((course: AttendanceCourse, present: boolean) => {
    setData((prev) => ({
      ...prev,
      attendanceCourses: prev.attendanceCourses.map((c) =>
        c.id === course.id
          ? {
              ...c,
              attendedClasses: present ? c.attendedClasses + 1 : c.attendedClasses,
              totalClasses: c.totalClasses + 1,
            }
          : c
      ),
    }));
  }, []);

  const addGpaCourse = useCallback(
    (code: string, title: string, credits: number, grade: string) => {
      if (!data.loggedInRegNo) return;
      const regNo = data.loggedInRegNo;
      setData((prev) => ({
        ...prev,
        gpaCourses: [
          ...prev.gpaCourses,
          {
            id: nextNumericId(prev.gpaCourses),
            ownerRegNo: regNo,
            courseCode: code.trim().toUpperCase(),
            courseTitle: title.trim(),
            credits: Math.min(6, Math.max(1, credits)),
            gradeLetter: grade,
          },
        ],
      }));
    },
    [data.loggedInRegNo]
  );

  const updateGpaCourseGrade = useCallback((course: GpaCourse, newGrade: string) => {
    setData((prev) => ({
      ...prev,
      gpaCourses: prev.gpaCourses.map((c) =>
        c.id === course.id ? { ...c, gradeLetter: newGrade } : c
      ),
    }));
  }, []);

  const deleteGpaCourse = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      gpaCourses: prev.gpaCourses.filter((c) => c.id !== id),
    }));
  }, []);

  const unlockAdmin = useCallback(
    (credential: string) => {
      const clean = credential.trim();
      const lower = clean.toLowerCase();
      const valid =
        clean === '2223' ||
        clean === '1122' ||
        clean === '3344' ||
        data.adminEmails.includes(lower);
      if (valid) setIsAdminUnlocked(true);
      return valid;
    },
    [data.adminEmails]
  );

  const unlockWithCurrentStudentAdmin = useCallback(() => {
    if (!isCurrentStudentAdmin) return false;
    setIsAdminUnlocked(true);
    return true;
  }, [isCurrentStudentAdmin]);

  const lockAdmin = useCallback(() => setIsAdminUnlocked(false), []);

  const addAdminEmail = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return false;
    setData((prev) => ({
      ...prev,
      adminEmails: prev.adminEmails.includes(clean)
        ? prev.adminEmails
        : [...prev.adminEmails, clean],
    }));
    return true;
  }, []);

  const removeAdminEmail = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    if (clean === PRIMARY_ADMIN_EMAIL) return;
    setData((prev) => ({
      ...prev,
      adminEmails: prev.adminEmails.filter((e) => e !== clean),
    }));
  }, []);

  const saveAlert = useCallback((alert: Omit<PinnedAlert, 'id'> & { id?: number }) => {
    setData((prev) => {
      if (alert.id && alert.id > 0) {
        return {
          ...prev,
          alerts: prev.alerts.map((a) =>
            a.id === alert.id ? { ...alert, id: alert.id } : a
          ),
        };
      }
      return {
        ...prev,
        alerts: [{ ...alert, id: nextNumericId(prev.alerts) }, ...prev.alerts],
      };
    });
  }, []);

  const deleteAlert = useCallback((id: number) => {
    setData((prev) => ({ ...prev, alerts: prev.alerts.filter((a) => a.id !== id) }));
  }, []);

  const saveLead = useCallback((lead: Omit<TrackLead, 'id'> & { id?: number }) => {
    setData((prev) => {
      if (lead.id && lead.id > 0) {
        return {
          ...prev,
          leads: prev.leads.map((l) => (l.id === lead.id ? { ...lead, id: lead.id } : l)),
        };
      }
      return {
        ...prev,
        leads: [...prev.leads, { ...lead, id: nextNumericId(prev.leads) }],
      };
    });
  }, []);

  const deleteLead = useCallback((id: number) => {
    setData((prev) => ({ ...prev, leads: prev.leads.filter((l) => l.id !== id) }));
  }, []);

  const saveTrackUpdate = useCallback(
    (update: Omit<TrackUpdate, 'id'> & { id?: number }) => {
      setData((prev) => {
        if (update.id && update.id > 0) {
          return {
            ...prev,
            trackUpdates: prev.trackUpdates.map((u) =>
              u.id === update.id ? { ...update, id: update.id } : u
            ),
          };
        }
        return {
          ...prev,
          trackUpdates: [
            { ...update, id: nextNumericId(prev.trackUpdates) },
            ...prev.trackUpdates,
          ],
        };
      });
    },
    []
  );

  const deleteTrackUpdate = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      trackUpdates: prev.trackUpdates.filter((u) => u.id !== id),
    }));
  }, []);

  const saveSharedNote = useCallback(
    (note: Omit<SharedNote, 'id'> & { id?: number }) => {
      setData((prev) => {
        if (note.id && note.id > 0) {
          return {
            ...prev,
            sharedNotes: prev.sharedNotes.map((n) =>
              n.id === note.id ? { ...note, id: note.id } : n
            ),
          };
        }
        return {
          ...prev,
          sharedNotes: [
            { ...note, id: nextNumericId(prev.sharedNotes) },
            ...prev.sharedNotes,
          ],
        };
      });
    },
    []
  );

  const deleteSharedNote = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      sharedNotes: prev.sharedNotes.filter((n) => n.id !== id),
    }));
  }, []);

  const saveTransaction = useCallback(
    (tx: Omit<BaithulMaalTransaction, 'id'> & { id?: number }) => {
      setData((prev) => {
        if (tx.id && tx.id > 0) {
          return {
            ...prev,
            transactions: prev.transactions.map((t) =>
              t.id === tx.id ? { ...tx, id: tx.id } : t
            ),
          };
        }
        return {
          ...prev,
          transactions: [
            { ...tx, id: nextNumericId(prev.transactions) },
            ...prev.transactions,
          ],
        };
      });
    },
    []
  );

  const deleteTransaction = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      transactions: prev.transactions.filter((t) => t.id !== id),
    }));
  }, []);

  const saveStudentDue = useCallback((due: StudentDue) => {
    const cleanReg = due.regNo.trim().toUpperCase();
    setData((prev) => {
      const rest = prev.studentDues.filter((d) => d.regNo.toUpperCase() !== cleanReg);
      return {
        ...prev,
        studentDues: [...rest, { ...due, regNo: cleanReg }].sort((a, b) =>
          a.regNo.localeCompare(b.regNo)
        ),
      };
    });
  }, []);

  const deleteStudentDue = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => ({
      ...prev,
      studentDues: prev.studentDues.filter((d) => d.regNo.toUpperCase() !== cleanReg),
    }));
  }, []);

  const saveCandidate = useCallback(
    (candidate: Omit<ElectionCandidate, 'id'> & { id?: number }) => {
      setData((prev) => {
        if (candidate.id && candidate.id > 0) {
          return {
            ...prev,
            candidates: prev.candidates.map((c) =>
              c.id === candidate.id ? { ...candidate, id: candidate.id } : c
            ),
          };
        }
        return {
          ...prev,
          candidates: [
            ...prev.candidates,
            { ...candidate, id: nextNumericId(prev.candidates) },
          ],
        };
      });
    },
    []
  );

  const deleteCandidate = useCallback((id: number) => {
    setData((prev) => ({
      ...prev,
      candidates: prev.candidates.filter((c) => c.id !== id),
    }));
  }, []);

  const toggleVotingOpen = useCallback(() => {
    setData((prev) => ({ ...prev, isVotingOpen: !prev.isVotingOpen }));
  }, []);

  const resetDemoBallots = useCallback(() => {
    setData((prev) => ({
      ...prev,
      voterRecords: [],
      candidates: prev.candidates.map((c) => ({ ...c, voteCount: 0 })),
    }));
  }, []);

  const setResultsReleaseTimeMillis = useCallback((millis: number) => {
    setData((prev) => ({ ...prev, resultsReleaseTimeMillis: millis }));
  }, []);

  const saveCommitteeMember = useCallback(
    (member: ElectionCommitteeMember) => {
      const cleanReg = member.regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) {
        setFeedbackMessage(strings.committeeFullError);
        return;
      }
      const alreadyExists = data.committeeMembers.some(
        (m) => m.regNo.toUpperCase() === cleanReg
      );
      if (!alreadyExists && data.committeeMembers.length >= 6) {
        setFeedbackMessage(strings.committeeFullError);
        return;
      }
      setData((prev) => {
        const rest = prev.committeeMembers.filter(
          (m) => m.regNo.toUpperCase() !== cleanReg
        );
        return {
          ...prev,
          committeeMembers: [...rest, { ...member, regNo: cleanReg }].sort(
            (a, b) => a.appointedAtMillis - b.appointedAtMillis
          ),
        };
      });
      setFeedbackMessage(strings.actionSavedToast);
    },
    [data.committeeMembers, strings]
  );

  const deleteCommitteeMember = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => ({
      ...prev,
      committeeMembers: prev.committeeMembers.filter(
        (m) => m.regNo.toUpperCase() !== cleanReg
      ),
    }));
  }, []);

  const saveStudentAccount = useCallback((student: StudentDirectoryEntry) => {
    const cleanReg = student.regNo.trim().toUpperCase();
    setData((prev) => {
      const rest = prev.directory.filter((d) => d.regNo.toUpperCase() !== cleanReg);
      return {
        ...prev,
        directory: [...rest, { ...student, regNo: cleanReg }].sort((a, b) =>
          a.regNo.localeCompare(b.regNo)
        ),
      };
    });
  }, []);

  const deleteStudentAccount = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => ({
      ...prev,
      directory: prev.directory.filter((d) => d.regNo.toUpperCase() !== cleanReg),
    }));
  }, []);

  const approveEnrollment = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => {
      const req = prev.pendingEnrollments.find(
        (e) => e.regNo.toUpperCase() === cleanReg
      );
      if (!req) return prev;
      const isAuthorizedAdmin = Boolean(
        req.email && prev.adminEmails.includes(req.email.toLowerCase())
      );
      const approvedStudent: StudentDirectoryEntry = {
        regNo: cleanReg,
        name: req.name,
        trackId: req.trackId,
        hometown: req.hometown,
        phone: req.phone,
        email: req.email,
        roleBadgeTa: isAuthorizedAdmin ? 'நிர்வாகி (Admin)' : 'மாணவர்',
        roleBadgeEn: isAuthorizedAdmin ? 'Admin' : 'Student',
        pinCode: req.pinCode,
      };
      const filteredDir = prev.directory.filter(
        (d) => d.regNo.toUpperCase() !== cleanReg
      );
      const hasDue = prev.studentDues.some(
        (d) => d.regNo.toUpperCase() === cleanReg
      );
      const nextDues = hasDue
        ? prev.studentDues
        : [
            ...prev.studentDues,
            {
              regNo: cleanReg,
              studentName: approvedStudent.name,
              trackId: req.trackId,
              totalFeeLkr: 3000,
              paidLkr: 0,
              lastPaidDate: '—',
              remarksTa: 'புதிய பதிவு • நிலுவை உள்ளது',
              remarksEn: 'Approved enrollment • Standard batch fee pending',
            },
          ];
      const hasAttendance = prev.attendanceCourses.some(
        (c) => c.ownerRegNo.toUpperCase() === cleanReg
      );
      const hasGpa = prev.gpaCourses.some(
        (c) => c.ownerRegNo.toUpperCase() === cleanReg
      );
      return {
        ...prev,
        directory: [...filteredDir, approvedStudent].sort((a, b) =>
          a.regNo.localeCompare(b.regNo)
        ),
        pendingEnrollments: prev.pendingEnrollments.filter(
          (e) => e.regNo.toUpperCase() !== cleanReg
        ),
        studentDues: nextDues,
        attendanceCourses: hasAttendance
          ? prev.attendanceCourses
          : [
              ...prev.attendanceCourses,
              ...defaultAttendanceCoursesForStudent(
                cleanReg,
                nextNumericId(prev.attendanceCourses)
              ),
            ],
        gpaCourses: hasGpa
          ? prev.gpaCourses
          : [
              ...prev.gpaCourses,
              ...defaultGpaCoursesForStudent(
                cleanReg,
                nextNumericId(prev.gpaCourses)
              ),
            ],
      };
    });
  }, []);

  const rejectEnrollment = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => ({
      ...prev,
      pendingEnrollments: prev.pendingEnrollments.map((e) =>
        e.regNo.toUpperCase() === cleanReg ? { ...e, status: 'REJECTED' } : e
      ),
    }));
  }, []);

  const deleteEnrollmentRequest = useCallback((regNo: string) => {
    const cleanReg = regNo.trim().toUpperCase();
    setData((prev) => ({
      ...prev,
      pendingEnrollments: prev.pendingEnrollments.filter(
        (e) => e.regNo.toUpperCase() !== cleanReg
      ),
    }));
  }, []);

  const savePortalSettings = useCallback((settings: PortalSettings) => {
    setData((prev) => ({
      ...prev,
      portalSettings: {
        ...DEFAULT_PORTAL_SETTINGS,
        ...settings,
        logoDataUrl: settings.logoDataUrl.trim() || DEFAULT_PORTAL_SETTINGS.logoDataUrl,
        heroImageDataUrl:
          settings.heroImageDataUrl.trim() || DEFAULT_PORTAL_SETTINGS.heroImageDataUrl,
        brandWordmark:
          settings.brandWordmark.trim() || DEFAULT_PORTAL_SETTINGS.brandWordmark,
      },
    }));
  }, []);

  const resetPortalSettings = useCallback(() => {
    setData((prev) => ({
      ...prev,
      portalSettings: { ...DEFAULT_PORTAL_SETTINGS },
    }));
  }, []);

  const value: FiaContextValue = {
    language: data.language,
    strings,
    loggedInRegNo: data.loggedInRegNo,
    currentStudent,
    activeTab,
    secondaryDestination,
    selectedDepartment,
    selectedDegreeType,
    selectedTrackId,
    alerts: data.alerts,
    officialTimetable,
    leads: data.leads,
    trackUpdates: data.trackUpdates,
    sharedNotes: data.sharedNotes,
    transactions: data.transactions,
    candidates: data.candidates,
    voterRecords: data.voterRecords,
    directory: data.directory,
    pendingEnrollments: data.pendingEnrollments,
    myPersonalTimetable,
    myStudentDue,
    myAttendanceCourses,
    myGpaCourses,
    adminAllStudentDues,
    committeeMembers: data.committeeMembers,
    resultsReleaseTimeMillis: data.resultsReleaseTimeMillis,
    isVotingOpen: data.isVotingOpen,
    feedbackMessage,
    isAdminUnlocked,
    isCurrentStudentAdmin,
    adminEmails: data.adminEmails,
    portalSettings: data.portalSettings,
    totalIncomeLkr,
    totalExpenseLkr,
    currentBalanceLkr,
    isCurrentStudentCommitteeMember,
    calculatedGpa,
    totalGpaCredits,
    isResultsPubliclyReleased,
    canViewElectionResults,
    toggleLanguage,
    loginStudent,
    registerStudent,
    logoutStudent,
    selectTab,
    openSecondary,
    closeSecondary,
    selectDepartment,
    selectDegreeType,
    selectTrack,
    clearFeedback,
    showFeedback,
    saveTimetableSlot,
    deleteTimetableSlot,
    shareNote,
    castVoteForCurrentStudent,
    recordAttendance,
    addGpaCourse,
    updateGpaCourseGrade,
    deleteGpaCourse,
    unlockAdmin,
    unlockWithCurrentStudentAdmin,
    lockAdmin,
    addAdminEmail,
    removeAdminEmail,
    saveAlert,
    deleteAlert,
    saveLead,
    deleteLead,
    saveTrackUpdate,
    deleteTrackUpdate,
    saveSharedNote,
    deleteSharedNote,
    saveTransaction,
    deleteTransaction,
    saveStudentDue,
    deleteStudentDue,
    saveCandidate,
    deleteCandidate,
    toggleVotingOpen,
    resetDemoBallots,
    setResultsReleaseTimeMillis,
    saveCommitteeMember,
    deleteCommitteeMember,
    saveStudentAccount,
    deleteStudentAccount,
    approveEnrollment,
    rejectEnrollment,
    deleteEnrollmentRequest,
    savePortalSettings,
    resetPortalSettings,
  };

  return <FiaContext.Provider value={value}>{children}</FiaContext.Provider>;
};

export function useFia(): FiaContextValue {
  const ctx = useContext(FiaContext);
  if (!ctx) throw new Error('useFia must be used inside FiaProvider');
  return ctx;
}
