import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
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
import {
  OperationType,
  auth,
  db,
  emailToDocId,
  handleFirestoreError,
  regToDocId,
  signInWithGooglePopup,
  signOutFirebase,
  testFirestoreConnection,
} from '../firebase';
import { getStrings, type AppStrings } from '../i18n/appStrings';
import {
  type AcademicTrackId,
  type AppLanguage,
  type AttendanceCourse,
  type BaithulMaalTransaction,
  type BatchPoll,
  DEFAULT_PORTAL_SETTINGS,
  type DegreeTypeId,
  type DepartmentId,
  type ElectionCandidate,
  type ElectionCommitteeMember,
  type EnrollmentRequest,
  type GpaCourse,
  type MainTab,
  type PinnedAlert,
  type PollOption,
  type PollVote,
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

const UI_STORAGE_KEY = 'fia_2223_portal_ui_v2';
const BOOTSTRAPPED_ADMIN_EMAILS = [
  PRIMARY_ADMIN_EMAIL.toLowerCase(),
  'muaathahamed04@gmail.com',
];

interface CachedUiState {
  language: AppLanguage;
  languageChosenByUser: boolean;
  loggedInRegNo: string | null;
  portalSettings: PortalSettings;
}

function loadUiState(): CachedUiState {
  try {
    const raw = localStorage.getItem(UI_STORAGE_KEY);
    if (!raw) {
      return {
        language: 'en',
        languageChosenByUser: false,
        loggedInRegNo: null,
        portalSettings: { ...DEFAULT_PORTAL_SETTINGS },
      };
    }
    const parsed = JSON.parse(raw) as Partial<CachedUiState>;
    const languageChosenByUser = parsed.languageChosenByUser === true;
    return {
      language: languageChosenByUser && parsed.language === 'ta' ? 'ta' : 'en',
      languageChosenByUser,
      loggedInRegNo: parsed.loggedInRegNo ?? null,
      portalSettings: parsed.portalSettings
        ? { ...DEFAULT_PORTAL_SETTINGS, ...parsed.portalSettings }
        : { ...DEFAULT_PORTAL_SETTINGS },
    };
  } catch {
    return {
      language: 'en',
      languageChosenByUser: false,
      loggedInRegNo: null,
      portalSettings: { ...DEFAULT_PORTAL_SETTINGS },
    };
  }
}

function createUniqueIntId(existing: Array<{ id: number }>): number {
  const maxExisting = existing.reduce((max, item) => (item.id > max ? item.id : max), 0);
  const ts = Date.now();
  return ts > maxExisting ? ts : maxExisting + 1;
}

function clip(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

interface StoreData {
  isVotingOpen: boolean;
  resultsReleaseTimeMillis: number;
  alerts: PinnedAlert[];
  polls: BatchPoll[];
  pollVotes: PollVote[];
  officialTimetable: TimetableEntry[];
  personalTimetable: TimetableEntry[];
  leads: TrackLead[];
  trackUpdates: TrackUpdate[];
  sharedNotes: SharedNote[];
  transactions: BaithulMaalTransaction[];
  studentDues: StudentDue[];
  candidates: ElectionCandidate[];
  voterRecords: VoterRecord[];
  attendanceCourses: AttendanceCourse[];
  gpaCourses: GpaCourse[];
  studentsPublic: Omit<StudentDirectoryEntry, 'phone' | 'pinCode' | 'email'>[];
  studentProfiles: StudentDirectoryEntry[];
  pendingEnrollments: EnrollmentRequest[];
  committeeMembers: ElectionCommitteeMember[];
  adminEmails: string[];
  portalSettings: PortalSettings;
}

function createEmptyStoreData(cachedPortalSettings: PortalSettings): StoreData {
  return {
    isVotingOpen: true,
    resultsReleaseTimeMillis: Date.now() + 2 * 60 * 60 * 1000,
    alerts: [],
    polls: [],
    pollVotes: [],
    officialTimetable: [],
    personalTimetable: [],
    leads: [],
    trackUpdates: [],
    sharedNotes: [],
    transactions: [],
    studentDues: [],
    candidates: [],
    voterRecords: [],
    attendanceCourses: [],
    gpaCourses: [],
    studentsPublic: [],
    studentProfiles: [],
    pendingEnrollments: [],
    committeeMembers: [],
    adminEmails: [...BOOTSTRAPPED_ADMIN_EMAILS],
    portalSettings: cachedPortalSettings,
  };
}

export interface FiaContextValue {
  language: AppLanguage;
  strings: AppStrings;
  authUser: User | null;
  isAuthReady: boolean;
  isGoogleAdmin: boolean;
  isSyncing: boolean;
  loggedInRegNo: string | null;
  currentStudent: StudentDirectoryEntry | null;
  matchedStudentProfile: StudentDirectoryEntry | null;
  activeTab: MainTab;
  secondaryDestination: SecondaryDestination;
  selectedDepartment: DepartmentId | null;
  selectedDegreeType: DegreeTypeId | null;
  selectedTrackId: AcademicTrackId | null;
  alerts: PinnedAlert[];
  polls: BatchPoll[];
  pollVotes: PollVote[];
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
  signInWithGoogle: () => Promise<boolean>;
  signOutGoogle: () => Promise<void>;
  loginStudent: (regNo: string, pin: string) => Promise<StudentLoginResult>;
  registerStudent: (
    regNo: string,
    name: string,
    trackId: string,
    hometown: string,
    phone: string,
    pin: string,
    email?: string,
    photoDataUrl?: string
  ) => Promise<StudentLoginResult>;
  updateMyProfilePhoto: (photoDataUrl: string) => Promise<boolean>;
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
  savePoll: (poll: Omit<BatchPoll, 'id'> & { id?: number }) => void;
  deletePoll: (id: number) => void;
  togglePollOpen: (poll: BatchPoll) => void;
  castPollVote: (pollId: number, optionId: string) => void;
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
  const initialUi = useMemo(() => loadUiState(), []);
  const [language, setLanguage] = useState<AppLanguage>(initialUi.language);
  const [languageChosenByUser, setLanguageChosenByUser] = useState<boolean>(
    initialUi.languageChosenByUser
  );
  const [loggedInRegNo, setLoggedInRegNo] = useState<string | null>(
    initialUi.loggedInRegNo
  );

  const [authUser, setAuthUser] = useState<User | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [data, setData] = useState<StoreData>(() =>
    createEmptyStoreData(initialUi.portalSettings)
  );

  const [activeTab, setActiveTab] = useState<MainTab>('HOME');
  const [secondaryDestination, setSecondaryDestination] =
    useState<SecondaryDestination>('NONE');
  const [selectedDepartment, setSelectedDepartment] =
    useState<DepartmentId | null>(null);
  const [selectedDegreeType, setSelectedDegreeType] =
    useState<DegreeTypeId | null>(null);
  const [selectedTrackId, setSelectedTrackId] =
    useState<AcademicTrackId | null>(null);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const seededRef = useRef(false);

  // Save lightweight UI preferences + cached branding
  useEffect(() => {
    try {
      const payload: CachedUiState = {
        language,
        languageChosenByUser,
        loggedInRegNo,
        portalSettings: data.portalSettings,
      };
      localStorage.setItem(UI_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [language, languageChosenByUser, loggedInRegNo, data.portalSettings]);

  // Monitor Firebase Auth + test Firestore connection
  useEffect(() => {
    void testFirestoreConnection();
    const unsub = onAuthStateChanged(auth, (user) => {
      setAuthUser(user);
      setIsAuthReady(true);
      if (!user) {
        setLoggedInRegNo(null);
        setIsAdminUnlocked(false);
        setData((prev) => createEmptyStoreData(prev.portalSettings));
        seededRef.current = false;
      }
    });
    return () => unsub();
  }, []);

  const googleEmail = useMemo(() => {
    if (!authUser?.emailVerified || !authUser.email) return '';
    return authUser.email.trim().toLowerCase();
  }, [authUser]);

  const isGoogleAdmin = useMemo(() => {
    if (!googleEmail) return false;
    return (
      BOOTSTRAPPED_ADMIN_EMAILS.includes(googleEmail) ||
      data.adminEmails.includes(googleEmail)
    );
  }, [googleEmail, data.adminEmails]);

  // First-time Admin database seeding when Firestore is empty
  useEffect(() => {
    if (!isAuthReady || !authUser?.emailVerified || !isGoogleAdmin || seededRef.current) {
      return;
    }

    let cancelled = false;
    const seedIfNeeded = async () => {
      try {
        const configRef = doc(db, 'portalConfig', 'settings');
        const snap = await getDoc(configRef);
        if (cancelled) return;

        // Ensure current admin UID exists in /admins/{uid}
        const adminRef = doc(db, 'admins', authUser.uid);
        const adminSnap = await getDoc(adminRef);
        if (!adminSnap.exists()) {
          await setDoc(adminRef, {
            uid: authUser.uid,
            email: googleEmail,
            addedBy: authUser.uid,
            createdAt: serverTimestamp(),
          });
        }

        if (snap.exists()) {
          seededRef.current = true;
          return;
        }

        const batch = writeBatch(db);
        const defaultsRelease = Date.now() + 2 * 60 * 60 * 1000;

        batch.set(configRef, {
          ...DEFAULT_PORTAL_SETTINGS,
          updatedAt: serverTimestamp(),
        });

        batch.set(doc(db, 'electionConfig', 'main'), {
          isVotingOpen: true,
          resultsReleaseTimeMillis: defaultsRelease,
        });

        for (const em of BOOTSTRAPPED_ADMIN_EMAILS) {
          batch.set(doc(db, 'adminEmails', emailToDocId(em)), {
            email: em,
            isPrimary: true,
            addedBy: authUser.uid,
            createdAt: serverTimestamp(),
          });
        }

        for (const alert of seedAlerts()) {
          batch.set(doc(db, 'alerts', String(alert.id)), alert);
        }

        for (const slot of seedTimetable()) {
          const payload =
            slot.isPersonal && slot.ownerRegNo === 'SEU/IS/22/IC/012'
              ? { ...slot, ownerUid: authUser.uid }
              : slot;
          batch.set(doc(db, 'timetable', String(slot.id)), payload);
        }

        for (const lead of seedLeads()) {
          batch.set(doc(db, 'leads', String(lead.id)), lead);
        }

        for (const upd of seedTrackUpdates()) {
          batch.set(doc(db, 'trackUpdates', String(upd.id)), upd);
        }

        for (const note of seedSharedNotes()) {
          batch.set(doc(db, 'sharedNotes', String(note.id)), {
            ...note,
            authorUid: authUser.uid,
          });
        }

        for (const tx of seedTransactions()) {
          batch.set(doc(db, 'transactions', String(tx.id)), tx);
        }

        for (const due of seedStudentDues()) {
          const docId = regToDocId(due.regNo);
          const extra =
            due.regNo === 'SEU/IS/22/IC/012'
              ? { ownerUid: authUser.uid, ownerEmail: googleEmail }
              : {};
          batch.set(doc(db, 'studentDues', docId), { ...due, ...extra });
        }

        for (const cand of seedCandidates()) {
          batch.set(doc(db, 'candidates', String(cand.id)), cand);
        }

        for (const member of seedElectionCommittee()) {
          batch.set(doc(db, 'committeeMembers', regToDocId(member.regNo)), member);
        }

        for (const student of seedDirectory()) {
          const docId = regToDocId(student.regNo);
          const ownerProps =
            student.regNo === 'SEU/IS/22/IC/012' ? { ownerUid: authUser.uid } : {};
          batch.set(doc(db, 'studentsPublic', docId), {
            regNo: student.regNo,
            name: student.name,
            trackId: student.trackId,
            hometown: student.hometown,
            roleBadgeTa: student.roleBadgeTa,
            roleBadgeEn: student.roleBadgeEn,
            ...ownerProps,
          });
          batch.set(doc(db, 'studentProfiles', docId), {
            regNo: student.regNo,
            name: student.name,
            trackId: student.trackId,
            hometown: student.hometown,
            phone: student.phone,
            ...(student.email ? { email: student.email.toLowerCase() } : {}),
            roleBadgeTa: student.roleBadgeTa,
            roleBadgeEn: student.roleBadgeEn,
            pinCode: student.pinCode,
            ...ownerProps,
          });
        }

        for (const course of seedAttendanceCourses().filter(
          (c) => c.ownerRegNo === 'SEU/IS/22/IC/012'
        )) {
          batch.set(
            doc(db, 'attendanceCourses', `${regToDocId(course.ownerRegNo)}_${course.id}`),
            { ...course, ownerUid: authUser.uid }
          );
        }

        for (const course of seedGpaCourses().filter(
          (c) => c.ownerRegNo === 'SEU/IS/22/IC/012'
        )) {
          batch.set(
            doc(db, 'gpaCourses', `${regToDocId(course.ownerRegNo)}_${course.id}`),
            { ...course, ownerUid: authUser.uid }
          );
        }

        await batch.commit();
        seededRef.current = true;
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'portalConfig/settings');
      }
    };

    void seedIfNeeded();
    return () => {
      cancelled = true;
    };
  }, [isAuthReady, authUser, googleEmail, isGoogleAdmin]);

  // Attach real-time Firestore listeners once authenticated
  useEffect(() => {
    if (!isAuthReady || !authUser || !authUser.emailVerified) {
      setIsSyncing(false);
      return;
    }

    setIsSyncing(true);
    const unsubs: Array<() => void> = [];

    // 1. Portal Config
    unsubs.push(
      onSnapshot(
        doc(db, 'portalConfig', 'settings'),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data() as Partial<PortalSettings>;
            setData((prev) => ({
              ...prev,
              portalSettings: {
                ...DEFAULT_PORTAL_SETTINGS,
                logoDataUrl: raw.logoDataUrl ?? DEFAULT_PORTAL_SETTINGS.logoDataUrl,
                heroImageDataUrl:
                  raw.heroImageDataUrl ?? DEFAULT_PORTAL_SETTINGS.heroImageDataUrl,
                brandWordmark: raw.brandWordmark ?? DEFAULT_PORTAL_SETTINGS.brandWordmark,
                universityNameEn:
                  raw.universityNameEn ?? DEFAULT_PORTAL_SETTINGS.universityNameEn,
                universityNameTa:
                  raw.universityNameTa ?? DEFAULT_PORTAL_SETTINGS.universityNameTa,
                facultyNameEn: raw.facultyNameEn ?? DEFAULT_PORTAL_SETTINGS.facultyNameEn,
                facultyNameTa: raw.facultyNameTa ?? DEFAULT_PORTAL_SETTINGS.facultyNameTa,
                batchBadgeEn: raw.batchBadgeEn ?? DEFAULT_PORTAL_SETTINGS.batchBadgeEn,
                batchBadgeTa: raw.batchBadgeTa ?? DEFAULT_PORTAL_SETTINGS.batchBadgeTa,
              },
            }));
          }
          setIsSyncing(false);
        },
        (err) => handleFirestoreError(err, OperationType.GET, 'portalConfig/settings')
      )
    );

    // 2. Election Config
    unsubs.push(
      onSnapshot(
        doc(db, 'electionConfig', 'main'),
        (snap) => {
          if (snap.exists()) {
            const raw = snap.data() as {
              isVotingOpen?: boolean;
              resultsReleaseTimeMillis?: number;
            };
            setData((prev) => ({
              ...prev,
              isVotingOpen:
                typeof raw.isVotingOpen === 'boolean' ? raw.isVotingOpen : true,
              resultsReleaseTimeMillis:
                typeof raw.resultsReleaseTimeMillis === 'number'
                  ? raw.resultsReleaseTimeMillis
                  : prev.resultsReleaseTimeMillis,
            }));
          }
        },
        (err) => handleFirestoreError(err, OperationType.GET, 'electionConfig/main')
      )
    );

    // 3. Alerts
    unsubs.push(
      onSnapshot(
        collection(db, 'alerts'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as PinnedAlert)
            .sort((a, b) => b.createdAtMillis - a.createdAtMillis);
          setData((prev) => ({ ...prev, alerts: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'alerts')
      )
    );

    // 3b. Polls
    unsubs.push(
      onSnapshot(
        collection(db, 'polls'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as BatchPoll)
            .sort((a, b) => b.createdAtMillis - a.createdAtMillis);
          setData((prev) => ({ ...prev, polls: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'polls')
      )
    );

    // 3c. Poll Votes
    unsubs.push(
      onSnapshot(
        collection(db, 'pollVotes'),
        (snap) => {
          const items = snap.docs.map((d) => {
            const raw = d.data() as {
              pollId: number;
              optionId: string;
              voterUid: string;
              votedAt?: { toMillis?: () => number } | null;
            };
            return {
              pollId: raw.pollId,
              optionId: raw.optionId,
              voterUid: raw.voterUid,
              votedAtMillis: raw.votedAt?.toMillis?.() ?? Date.now(),
            } satisfies PollVote;
          });
          setData((prev) => ({ ...prev, pollVotes: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'pollVotes')
      )
    );

    // 4. Official Timetable
    unsubs.push(
      onSnapshot(
        query(collection(db, 'timetable'), where('isPersonal', '==', false)),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as TimetableEntry)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, officialTimetable: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'timetable')
      )
    );

    // 5. Personal Timetable (ownerUid == authUser.uid)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'timetable'), where('ownerUid', '==', authUser.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as TimetableEntry)
            .filter((t) => t.isPersonal)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, personalTimetable: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'timetable')
      )
    );

    // 6. Leads
    unsubs.push(
      onSnapshot(
        collection(db, 'leads'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as TrackLead)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, leads: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'leads')
      )
    );

    // 7. Track Updates
    unsubs.push(
      onSnapshot(
        collection(db, 'trackUpdates'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as TrackUpdate)
            .sort((a, b) => b.createdAtMillis - a.createdAtMillis);
          setData((prev) => ({ ...prev, trackUpdates: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'trackUpdates')
      )
    );

    // 8. Shared Notes
    unsubs.push(
      onSnapshot(
        collection(db, 'sharedNotes'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as SharedNote)
            .sort((a, b) => b.createdAtMillis - a.createdAtMillis);
          setData((prev) => ({ ...prev, sharedNotes: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'sharedNotes')
      )
    );

    // 9. Transactions
    unsubs.push(
      onSnapshot(
        collection(db, 'transactions'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as BaithulMaalTransaction)
            .sort((a, b) => b.createdAtMillis - a.createdAtMillis);
          setData((prev) => ({ ...prev, transactions: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'transactions')
      )
    );

    // 10. Candidates
    unsubs.push(
      onSnapshot(
        collection(db, 'candidates'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as ElectionCandidate)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, candidates: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'candidates')
      )
    );

    // 11. Committee Members
    unsubs.push(
      onSnapshot(
        collection(db, 'committeeMembers'),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as ElectionCommitteeMember)
            .sort((a, b) => a.appointedAtMillis - b.appointedAtMillis);
          setData((prev) => ({ ...prev, committeeMembers: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'committeeMembers')
      )
    );

    // 12. Students Public Directory (non-PII)
    unsubs.push(
      onSnapshot(
        collection(db, 'studentsPublic'),
        (snap) => {
          const items = snap.docs
            .map(
              (d) =>
                d.data() as Omit<StudentDirectoryEntry, 'phone' | 'pinCode' | 'email'>
            )
            .sort((a, b) => a.regNo.localeCompare(b.regNo));
          setData((prev) => ({ ...prev, studentsPublic: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'studentsPublic')
      )
    );

    // 13. Admin Emails
    const adminEmailsSource = isGoogleAdmin
      ? collection(db, 'adminEmails')
      : query(collection(db, 'adminEmails'), where('email', '==', googleEmail));
    unsubs.push(
      onSnapshot(
        adminEmailsSource,
        (snap) => {
          const fetched = snap.docs
            .map((d) => (d.data() as { email?: string }).email?.toLowerCase() ?? '')
            .filter(Boolean);
          const merged = Array.from(new Set([...BOOTSTRAPPED_ADMIN_EMAILS, ...fetched]));
          setData((prev) => ({ ...prev, adminEmails: merged }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'adminEmails')
      )
    );

    // 14. Enrollments (Admin sees all; student sees own applicantUid)
    const enrollmentsSource = isGoogleAdmin
      ? collection(db, 'enrollments')
      : query(collection(db, 'enrollments'), where('applicantUid', '==', authUser.uid));
    unsubs.push(
      onSnapshot(
        enrollmentsSource,
        (snap) => {
          const items = snap.docs
            .map((d) => {
              const raw = d.data() as {
                regNo: string;
                name: string;
                trackId: string;
                hometown: string;
                phone: string;
                email?: string;
                pinCode: string;
                status: 'PENDING' | 'REJECTED';
                applicantUid?: string;
                photoDataUrl?: string;
                requestedAt?: { toMillis?: () => number } | null;
              };
              return {
                regNo: raw.regNo,
                name: raw.name,
                trackId: raw.trackId,
                hometown: raw.hometown,
                phone: raw.phone,
                email: raw.email,
                pinCode: raw.pinCode,
                status: raw.status,
                applicantUid: raw.applicantUid,
                photoDataUrl: raw.photoDataUrl,
                requestedAtMillis: raw.requestedAt?.toMillis?.() ?? Date.now(),
              } satisfies EnrollmentRequest;
            })
            .sort((a, b) => b.requestedAtMillis - a.requestedAtMillis);
          setData((prev) => ({ ...prev, pendingEnrollments: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'enrollments')
      )
    );

    // 15. Private Student Profiles
    if (isGoogleAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'studentProfiles'),
          (snap) => {
            const items = snap.docs
              .map((d) => d.data() as StudentDirectoryEntry)
              .sort((a, b) => a.regNo.localeCompare(b.regNo));
            setData((prev) => ({ ...prev, studentProfiles: items }));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentProfiles')
        )
      );
    } else {
      let byUid: StudentDirectoryEntry[] = [];
      let byEmail: StudentDirectoryEntry[] = [];
      const mergeProfiles = () => {
        const map = new Map<string, StudentDirectoryEntry>();
        for (const item of [...byEmail, ...byUid]) {
          map.set(item.regNo.toUpperCase(), item);
        }
        setData((prev) => ({
          ...prev,
          studentProfiles: Array.from(map.values()).sort((a, b) =>
            a.regNo.localeCompare(b.regNo)
          ),
        }));
      };
      unsubs.push(
        onSnapshot(
          query(collection(db, 'studentProfiles'), where('ownerUid', '==', authUser.uid)),
          (snap) => {
            byUid = snap.docs.map((d) => d.data() as StudentDirectoryEntry);
            mergeProfiles();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentProfiles')
        )
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'studentProfiles'), where('email', '==', googleEmail)),
          (snap) => {
            byEmail = snap.docs.map((d) => d.data() as StudentDirectoryEntry);
            mergeProfiles();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentProfiles')
        )
      );
    }

    // 16. Student Dues (Admin sees all; student sees own)
    if (isGoogleAdmin) {
      unsubs.push(
        onSnapshot(
          collection(db, 'studentDues'),
          (snap) => {
            const items = snap.docs
              .map((d) => d.data() as StudentDue)
              .sort((a, b) => a.regNo.localeCompare(b.regNo));
            setData((prev) => ({ ...prev, studentDues: items }));
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentDues')
        )
      );
    } else {
      let byUid: StudentDue[] = [];
      let byEmail: StudentDue[] = [];
      const mergeDues = () => {
        const map = new Map<string, StudentDue>();
        for (const item of [...byEmail, ...byUid]) {
          map.set(item.regNo.toUpperCase(), item);
        }
        setData((prev) => ({
          ...prev,
          studentDues: Array.from(map.values()).sort((a, b) =>
            a.regNo.localeCompare(b.regNo)
          ),
        }));
      };
      unsubs.push(
        onSnapshot(
          query(collection(db, 'studentDues'), where('ownerUid', '==', authUser.uid)),
          (snap) => {
            byUid = snap.docs.map((d) => d.data() as StudentDue);
            mergeDues();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentDues')
        )
      );
      unsubs.push(
        onSnapshot(
          query(collection(db, 'studentDues'), where('ownerEmail', '==', googleEmail)),
          (snap) => {
            byEmail = snap.docs.map((d) => d.data() as StudentDue);
            mergeDues();
          },
          (err) => handleFirestoreError(err, OperationType.LIST, 'studentDues')
        )
      );
    }

    // 17. Voter Records
    const voterSource = isGoogleAdmin
      ? collection(db, 'voterRecords')
      : query(collection(db, 'voterRecords'), where('voterUid', '==', authUser.uid));
    unsubs.push(
      onSnapshot(
        voterSource,
        (snap) => {
          const items = snap.docs.map((d) => {
            const raw = d.data() as {
              voterKey: string;
              regNo: string;
              positionId: string;
              candidateId: number;
              votedAt?: { toMillis?: () => number } | null;
            };
            return {
              voterKey: raw.voterKey,
              regNo: raw.regNo,
              positionId: raw.positionId,
              candidateId: raw.candidateId,
              votedAtMillis: raw.votedAt?.toMillis?.() ?? Date.now(),
            } satisfies VoterRecord;
          });
          setData((prev) => ({ ...prev, voterRecords: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'voterRecords')
      )
    );

    // 18. Attendance Courses (user-scoped)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'attendanceCourses'), where('ownerUid', '==', authUser.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as AttendanceCourse)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, attendanceCourses: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'attendanceCourses')
      )
    );

    // 19. GPA Courses (user-scoped)
    unsubs.push(
      onSnapshot(
        query(collection(db, 'gpaCourses'), where('ownerUid', '==', authUser.uid)),
        (snap) => {
          const items = snap.docs
            .map((d) => d.data() as GpaCourse)
            .sort((a, b) => a.id - b.id);
          setData((prev) => ({ ...prev, gpaCourses: items }));
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'gpaCourses')
      )
    );

    return () => {
      for (const u of unsubs) u();
    };
  }, [isAuthReady, authUser, googleEmail, isGoogleAdmin]);

  const strings = useMemo(() => getStrings(language), [language]);

  // Combined directory: full PII profiles for Admin + own profile, non-PII public directory for batchmates
  const directory = useMemo(() => {
    const map = new Map<string, StudentDirectoryEntry>();
    for (const pub of data.studentsPublic) {
      map.set(pub.regNo.toUpperCase(), {
        regNo: pub.regNo,
        name: pub.name,
        trackId: pub.trackId,
        hometown: pub.hometown,
        roleBadgeTa: pub.roleBadgeTa,
        roleBadgeEn: pub.roleBadgeEn,
        phone: '',
        pinCode: '',
        ownerUid: pub.ownerUid,
        photoDataUrl: pub.photoDataUrl,
      });
    }
    for (const priv of data.studentProfiles) {
      const existing = map.get(priv.regNo.toUpperCase());
      map.set(priv.regNo.toUpperCase(), {
        ...priv,
        photoDataUrl: priv.photoDataUrl ?? existing?.photoDataUrl,
      });
    }
    return Array.from(map.values()).sort((a, b) => a.regNo.localeCompare(b.regNo));
  }, [data.studentsPublic, data.studentProfiles]);

  const matchedStudentProfile = useMemo(() => {
    if (!authUser?.emailVerified) return null;
    return (
      data.studentProfiles.find(
        (s) =>
          s.ownerUid === authUser.uid ||
          (googleEmail && s.email?.toLowerCase() === googleEmail)
      ) ?? null
    );
  }, [authUser, googleEmail, data.studentProfiles]);

  const currentStudent = useMemo(() => {
    if (!loggedInRegNo) return null;
    return (
      directory.find(
        (s) => s.regNo.toUpperCase() === loggedInRegNo.toUpperCase()
      ) ??
      data.studentProfiles.find(
        (s) => s.regNo.toUpperCase() === loggedInRegNo.toUpperCase()
      ) ??
      null
    );
  }, [data.studentProfiles, directory, loggedInRegNo]);

  // Verify stored loggedInRegNo belongs to this authenticated user
  useEffect(() => {
    if (!isAuthReady || !authUser || !loggedInRegNo) return;
    if (isSyncing) return;
    // Wait until profiles or public list loads before clearing stale session
    if (data.studentsPublic.length === 0 && data.studentProfiles.length === 0) return;

    const cleanReg = loggedInRegNo.toUpperCase();
    const matched = data.studentProfiles.find(
      (s) => s.regNo.toUpperCase() === cleanReg
    );
    if (!matched && !isGoogleAdmin) {
      setLoggedInRegNo(null);
    }
  }, [
    isAuthReady,
    authUser,
    isSyncing,
    loggedInRegNo,
    data.studentProfiles,
    data.studentsPublic.length,
    isGoogleAdmin,
  ]);

  const officialTimetable = data.officialTimetable;

  const myPersonalTimetable = useMemo(() => {
    if (!loggedInRegNo) return [];
    const target = loggedInRegNo.toUpperCase();
    return data.personalTimetable.filter(
      (t) => t.isPersonal && t.ownerRegNo.toUpperCase() === target
    );
  }, [data.personalTimetable, loggedInRegNo]);

  const myStudentDue = useMemo(() => {
    if (!loggedInRegNo) return null;
    const target = loggedInRegNo.toUpperCase();
    return data.studentDues.find((d) => d.regNo.toUpperCase() === target) ?? null;
  }, [data.studentDues, loggedInRegNo]);

  const myAttendanceCourses = useMemo(() => {
    if (!loggedInRegNo) return [];
    const target = loggedInRegNo.toUpperCase();
    return data.attendanceCourses.filter((c) => c.ownerRegNo.toUpperCase() === target);
  }, [data.attendanceCourses, loggedInRegNo]);

  const myGpaCourses = useMemo(() => {
    if (!loggedInRegNo) return [];
    const target = loggedInRegNo.toUpperCase();
    return data.gpaCourses.filter((c) => c.ownerRegNo.toUpperCase() === target);
  }, [data.gpaCourses, loggedInRegNo]);

  const adminAllStudentDues = useMemo(
    () => (isAdminUnlocked && isGoogleAdmin ? data.studentDues : []),
    [isAdminUnlocked, isGoogleAdmin, data.studentDues]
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
    if (!loggedInRegNo) return false;
    const target = loggedInRegNo.toUpperCase();
    return data.committeeMembers.some((m) => m.regNo.toUpperCase() === target);
  }, [data.committeeMembers, loggedInRegNo]);

  const isCurrentStudentAdmin = useMemo(() => {
    if (isGoogleAdmin) return true;
    const email = currentStudent?.email?.trim().toLowerCase();
    return Boolean(email && data.adminEmails.includes(email));
  }, [isGoogleAdmin, currentStudent, data.adminEmails]);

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
    setLanguage((prev) => (prev === 'ta' ? 'en' : 'ta'));
    setLanguageChosenByUser(true);
  }, []);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    try {
      await signInWithGooglePopup();
      return true;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setFeedbackMessage(msg);
      }
      return false;
    }
  }, []);

  const signOutGoogle = useCallback(async () => {
    try {
      await signOutFirebase();
      setLoggedInRegNo(null);
      setIsAdminUnlocked(false);
      setActiveTab('HOME');
      setSecondaryDestination('NONE');
    } catch (err) {
      setFeedbackMessage(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const loginStudent = useCallback(
    async (regNo: string, pin: string): Promise<StudentLoginResult> => {
      if (!authUser || !authUser.emailVerified) {
        return { status: 'AUTH_REQUIRED' };
      }
      const cleanReg = regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) return { status: 'INVALID_REG_FORMAT' };

      const profile = data.studentProfiles.find(
        (s) => s.regNo.toUpperCase() === cleanReg
      );

      if (!profile) {
        const enrollment = data.pendingEnrollments.find(
          (e) => e.regNo.toUpperCase() === cleanReg
        );
        if (enrollment) {
          if (enrollment.status === 'REJECTED') {
            return { status: 'REJECTED', regNo: cleanReg };
          }
          return { status: 'PENDING_APPROVAL', regNo: cleanReg };
        }
        const existsInPublic = data.studentsPublic.some(
          (s) => s.regNo.toUpperCase() === cleanReg
        );
        if (existsInPublic && !isGoogleAdmin) {
          return { status: 'OWNED_BY_OTHER_ACCOUNT', regNo: cleanReg };
        }
        return { status: 'NOT_REGISTERED' };
      }

      if (profile.pinCode !== pin.trim()) return { status: 'WRONG_PIN' };

      const docKey = regToDocId(cleanReg);

      // Claim ownerUid on first sign-in via matching email
      if (!profile.ownerUid && profile.email?.toLowerCase() === googleEmail) {
        try {
          await updateDoc(doc(db, 'studentProfiles', docKey), {
            ownerUid: authUser.uid,
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `studentProfiles/${docKey}`);
        }
      }

      // Initialize private Attendance & GPA defaults if user doesn't have any for this Reg No
      const hasAttendance = data.attendanceCourses.some(
        (c) => c.ownerRegNo.toUpperCase() === cleanReg
      );
      const hasGpa = data.gpaCourses.some(
        (c) => c.ownerRegNo.toUpperCase() === cleanReg
      );

      if (!hasAttendance || !hasGpa) {
        try {
          const batch = writeBatch(db);
          const seedBase = Date.now() * 20;
          if (!hasAttendance) {
            defaultAttendanceCoursesForStudent(cleanReg, seedBase).forEach((c) => {
              batch.set(doc(db, 'attendanceCourses', `${docKey}_${c.id}`), {
                ...c,
                ownerUid: authUser.uid,
              });
            });
          }
          if (!hasGpa) {
            defaultGpaCoursesForStudent(cleanReg, seedBase + 10).forEach((c) => {
              batch.set(doc(db, 'gpaCourses', `${docKey}_${c.id}`), {
                ...c,
                ownerUid: authUser.uid,
              });
            });
          }
          await batch.commit();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, 'attendanceCourses/gpaCourses');
        }
      }

      setLoggedInRegNo(cleanReg);
      const track = getTrackById(profile.trackId);
      setActiveTab('HOME');
      setSecondaryDestination('NONE');
      setSelectedDepartment(track.department);
      setSelectedDegreeType(track.degreeType);
      setSelectedTrackId(track.id);

      return { status: 'SUCCESS', student: profile };
    },
    [
      authUser,
      googleEmail,
      isGoogleAdmin,
      data.studentProfiles,
      data.pendingEnrollments,
      data.studentsPublic,
      data.attendanceCourses,
      data.gpaCourses,
    ]
  );

  const registerStudent = useCallback(
    async (
      regNo: string,
      name: string,
      trackId: string,
      hometown: string,
      phone: string,
      pin: string,
      email?: string,
      photoDataUrl?: string
    ): Promise<StudentLoginResult> => {
      if (!authUser || !authUser.emailVerified) {
        return { status: 'AUTH_REQUIRED' };
      }
      const cleanReg = regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) return { status: 'INVALID_REG_FORMAT' };

      const cleanName = clip(name, 100);
      const cleanCity = clip(hometown, 80);
      const cleanPhone = clip(phone, 25);
      const cleanPin = pin.replace(/\D/g, '').slice(0, 4);
      if (!cleanName || !cleanCity || cleanPhone.length < 7 || !/^\d{4}$/.test(cleanPin)) {
        return { status: 'MISSING_FIELDS' };
      }

      const alreadyApproved = data.studentsPublic.some(
        (d) => d.regNo.toUpperCase() === cleanReg
      );
      if (alreadyApproved) {
        return { status: 'ALREADY_ENROLLED', regNo: cleanReg };
      }

      const cleanEmail = clip((email || googleEmail || '').toLowerCase(), 200);
      const trimmedPhoto = photoDataUrl?.trim() ?? '';
      const cleanPhoto = trimmedPhoto.startsWith('data:image/')
        ? trimmedPhoto.slice(0, 440000)
        : '';
      const docKey = regToDocId(cleanReg);

      try {
        await setDoc(doc(db, 'enrollments', docKey), {
          regNo: cleanReg,
          name: cleanName,
          trackId: clip(trackId, 30),
          hometown: cleanCity,
          phone: cleanPhone,
          ...(cleanEmail ? { email: cleanEmail } : {}),
          ...(cleanPhoto ? { photoDataUrl: cleanPhoto } : {}),
          pinCode: cleanPin,
          status: 'PENDING',
          applicantUid: authUser.uid,
          requestedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `enrollments/${docKey}`);
      }

      return { status: 'ENROLLMENT_SUBMITTED', regNo: cleanReg };
    },
    [authUser, googleEmail, data.studentsPublic]
  );

  const updateMyProfilePhoto = useCallback(
    async (photoDataUrl: string): Promise<boolean> => {
      if (!authUser || !authUser.emailVerified || !loggedInRegNo) {
        setFeedbackMessage(strings.profilePhotoErrorToast);
        return false;
      }
      const trimmed = photoDataUrl.trim();
      const cleanPhoto = trimmed.startsWith('data:image/')
        ? trimmed.slice(0, 440000)
        : '';
      const docKey = regToDocId(loggedInRegNo.trim().toUpperCase());

      try {
        const batch = writeBatch(db);
        batch.update(doc(db, 'studentsPublic', docKey), {
          photoDataUrl: cleanPhoto,
        });
        batch.update(doc(db, 'studentProfiles', docKey), {
          photoDataUrl: cleanPhoto,
        });
        await batch.commit();
        setFeedbackMessage(
          cleanPhoto ? strings.profilePhotoSavedToast : strings.profilePhotoRemovedToast
        );
        return true;
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `studentProfiles/${docKey}`);
        setFeedbackMessage(strings.profilePhotoErrorToast);
        return false;
      }
    },
    [
      authUser,
      loggedInRegNo,
      strings.profilePhotoErrorToast,
      strings.profilePhotoRemovedToast,
      strings.profilePhotoSavedToast,
    ]
  );

  const logoutStudent = useCallback(() => {
    setLoggedInRegNo(null);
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

  const openSecondary = useCallback(
    (dest: SecondaryDestination) => {
      if (dest === 'ADMIN_PANEL' && !isGoogleAdmin) return;
      setSecondaryDestination(dest);
    },
    [isGoogleAdmin]
  );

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
      if (!authUser) return;
      const allSlots = [...data.officialTimetable, ...data.personalTimetable];
      const slotId = entry.id && entry.id > 0 ? entry.id : createUniqueIntId(allSlots);
      const ownerReg = entry.isPersonal
        ? clip(entry.ownerRegNo || loggedInRegNo || '', 20)
        : '';

      const payload: TimetableEntry & { ownerUid?: string } = {
        id: slotId,
        dayOfWeek: clip(entry.dayOfWeek || 'Today', 40),
        startTime: clip(entry.startTime, 30),
        endTime: clip(entry.endTime, 30),
        subjectCode: clip(entry.subjectCode.toUpperCase(), 30),
        subjectTitleTa: clip(entry.subjectTitleTa || entry.subjectTitleEn, 200),
        subjectTitleEn: clip(entry.subjectTitleEn || entry.subjectTitleTa, 200),
        lecturer: clip(entry.lecturer || 'Staff', 120),
        hallOrZoom: clip(entry.hallOrZoom || 'FIA Hall', 150),
        trackId: clip(entry.trackId, 30),
        isPersonal: Boolean(entry.isPersonal),
        ownerRegNo: ownerReg,
        ...(entry.isPersonal ? { ownerUid: authUser.uid } : {}),
      };

      void setDoc(doc(db, 'timetable', String(slotId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `timetable/${slotId}`)
      );
    },
    [authUser, data.officialTimetable, data.personalTimetable, loggedInRegNo]
  );

  const deleteTimetableSlot = useCallback((id: number) => {
    void deleteDoc(doc(db, 'timetable', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `timetable/${id}`)
    );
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
      if (!authUser) return;
      const newId = createUniqueIntId(data.sharedNotes);
      const payload = {
        id: newId,
        title: clip(input.title, 200),
        subjectName: clip(input.subjectName, 150),
        subjectCode: clip(input.subjectCode.toUpperCase(), 30),
        trackId: clip(input.trackId, 30),
        noteType: clip(input.noteType || 'PDF', 40),
        linkOrContent: clip(input.linkOrContent, 2000),
        authorName: clip(input.authorName, 100),
        authorRegNo: clip(input.authorRegNo.toUpperCase(), 25),
        authorUid: authUser.uid,
        dateLabel: 'Just now',
        createdAtMillis: Date.now(),
      };
      void setDoc(doc(db, 'sharedNotes', String(newId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `sharedNotes/${newId}`)
      );
    },
    [authUser, data.sharedNotes]
  );

  const castVoteForCurrentStudent = useCallback(
    (candidate: ElectionCandidate) => {
      if (!authUser) {
        setFeedbackMessage(strings.googleAuthRequiredError);
        return;
      }
      const cleanReg = loggedInRegNo?.trim().toUpperCase();
      if (!cleanReg || !REG_NO_REGEX.test(cleanReg)) {
        setFeedbackMessage(strings.invalidRegNoMessage);
        return;
      }
      const voterKey = `${cleanReg}|${candidate.positionId}`;
      const alreadyVoted = data.voterRecords.some(
        (v) => v.voterKey === voterKey || v.positionId === candidate.positionId
      );
      if (alreadyVoted) {
        setFeedbackMessage(strings.alreadyVotedMessage);
        return;
      }

      const voterDocId = `${authUser.uid}_${candidate.positionId}`;
      const batch = writeBatch(db);
      batch.set(doc(db, 'voterRecords', voterDocId), {
        voterKey,
        regNo: cleanReg,
        positionId: candidate.positionId,
        candidateId: candidate.id,
        voterUid: authUser.uid,
        votedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'candidates', String(candidate.id)), {
        voteCount: increment(1),
      });

      void batch
        .commit()
        .then(() => {
          setFeedbackMessage(strings.voteSuccessMessage);
        })
        .catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, `voterRecords/${voterDocId}`);
        });
    },
    [authUser, loggedInRegNo, data.voterRecords, strings]
  );

  const recordAttendance = useCallback(
    (course: AttendanceCourse, present: boolean) => {
      const docId = `${regToDocId(course.ownerRegNo)}_${course.id}`;
      void updateDoc(doc(db, 'attendanceCourses', docId), {
        attendedClasses: present ? course.attendedClasses + 1 : course.attendedClasses,
        totalClasses: course.totalClasses + 1,
      }).catch((err) =>
        handleFirestoreError(err, OperationType.UPDATE, `attendanceCourses/${docId}`)
      );
    },
    []
  );

  const addGpaCourse = useCallback(
    (code: string, title: string, credits: number, grade: string) => {
      if (!loggedInRegNo || !authUser) return;
      const newId = createUniqueIntId(data.gpaCourses);
      const cleanReg = loggedInRegNo.trim().toUpperCase();
      const docId = `${regToDocId(cleanReg)}_${newId}`;
      void setDoc(doc(db, 'gpaCourses', docId), {
        id: newId,
        ownerRegNo: cleanReg,
        ownerUid: authUser.uid,
        courseCode: clip(code.toUpperCase(), 30),
        courseTitle: clip(title, 150),
        credits: Math.min(6, Math.max(1, Math.round(credits))),
        gradeLetter: clip(grade, 4),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.CREATE, `gpaCourses/${docId}`)
      );
    },
    [authUser, loggedInRegNo, data.gpaCourses]
  );

  const updateGpaCourseGrade = useCallback((course: GpaCourse, newGrade: string) => {
    const docId = `${regToDocId(course.ownerRegNo)}_${course.id}`;
    void updateDoc(doc(db, 'gpaCourses', docId), {
      gradeLetter: clip(newGrade, 4),
    }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `gpaCourses/${docId}`)
    );
  }, []);

  const deleteGpaCourse = useCallback(
    (id: number) => {
      const target = data.gpaCourses.find((c) => c.id === id);
      if (!target) return;
      const docId = `${regToDocId(target.ownerRegNo)}_${id}`;
      void deleteDoc(doc(db, 'gpaCourses', docId)).catch((err) =>
        handleFirestoreError(err, OperationType.DELETE, `gpaCourses/${docId}`)
      );
    },
    [data.gpaCourses]
  );

  const unlockAdmin = useCallback(
    (credential: string) => {
      if (!isGoogleAdmin) return false;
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
    [isGoogleAdmin, data.adminEmails]
  );

  const unlockWithCurrentStudentAdmin = useCallback(() => {
    if (!isGoogleAdmin) return false;
    setIsAdminUnlocked(true);
    return true;
  }, [isGoogleAdmin]);

  const lockAdmin = useCallback(() => setIsAdminUnlocked(false), []);

  const addAdminEmail = useCallback(
    (email: string) => {
      if (!authUser) return false;
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return false;
      const docId = emailToDocId(clean);
      void setDoc(doc(db, 'adminEmails', docId), {
        email: clip(clean, 200),
        isPrimary: BOOTSTRAPPED_ADMIN_EMAILS.includes(clean),
        addedBy: authUser.uid,
        createdAt: serverTimestamp(),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `adminEmails/${docId}`)
      );
      return true;
    },
    [authUser]
  );

  const removeAdminEmail = useCallback((email: string) => {
    const clean = email.trim().toLowerCase();
    if (BOOTSTRAPPED_ADMIN_EMAILS.includes(clean)) return;
    const docId = emailToDocId(clean);
    void deleteDoc(doc(db, 'adminEmails', docId)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `adminEmails/${docId}`)
    );
  }, []);

  const saveAlert = useCallback(
    (alert: Omit<PinnedAlert, 'id'> & { id?: number }) => {
      const alertId = alert.id && alert.id > 0 ? alert.id : createUniqueIntId(data.alerts);
      const cleanImage = alert.imageDataUrl?.trim();
      const cleanAudio = alert.audioDataUrl?.trim();
      const cleanAudioSec =
        typeof alert.audioDurationSec === 'number' && Number.isFinite(alert.audioDurationSec)
          ? Math.max(0, Math.min(600, Math.round(alert.audioDurationSec)))
          : undefined;
      const payload: PinnedAlert = {
        id: alertId,
        titleTa: clip(alert.titleTa || alert.titleEn, 200),
        titleEn: clip(alert.titleEn || alert.titleTa, 200),
        messageTa: clip(alert.messageTa || alert.messageEn, 2000),
        messageEn: clip(alert.messageEn || alert.messageTa, 2000),
        isUrgent: Boolean(alert.isUrgent),
        timestampLabel: clip(alert.timestampLabel || 'Just now', 60),
        createdAtMillis: alert.createdAtMillis || Date.now(),
        ...(cleanImage ? { imageDataUrl: cleanImage.slice(0, 450000) } : {}),
        ...(cleanAudio ? { audioDataUrl: cleanAudio.slice(0, 450000) } : {}),
        ...(cleanAudio && cleanAudioSec !== undefined
          ? { audioDurationSec: cleanAudioSec }
          : {}),
      };
      void setDoc(doc(db, 'alerts', String(alertId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `alerts/${alertId}`)
      );
    },
    [data.alerts]
  );

  const deleteAlert = useCallback((id: number) => {
    void deleteDoc(doc(db, 'alerts', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `alerts/${id}`)
    );
  }, []);

  const savePoll = useCallback(
    (poll: Omit<BatchPoll, 'id'> & { id?: number }) => {
      const pollId = poll.id && poll.id > 0 ? poll.id : createUniqueIntId(data.polls);
      const cleanOptions: PollOption[] = poll.options
        .slice(0, 6)
        .map((opt, idx) => ({
          id: clip(opt.id || `opt_${idx + 1}`, 40),
          textTa: clip(opt.textTa || opt.textEn, 200),
          textEn: clip(opt.textEn || opt.textTa, 200),
        }))
        .filter((opt) => opt.textTa.length > 0 && opt.textEn.length > 0);
      if (cleanOptions.length < 2) return;

      const payload: BatchPoll = {
        id: pollId,
        questionTa: clip(poll.questionTa || poll.questionEn, 400),
        questionEn: clip(poll.questionEn || poll.questionTa, 400),
        options: cleanOptions,
        isOpen: Boolean(poll.isOpen),
        createdAtMillis: poll.createdAtMillis || Date.now(),
      };
      void setDoc(doc(db, 'polls', String(pollId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `polls/${pollId}`)
      );
    },
    [data.polls]
  );

  const deletePoll = useCallback((id: number) => {
    void deleteDoc(doc(db, 'polls', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `polls/${id}`)
    );
  }, []);

  const togglePollOpen = useCallback((poll: BatchPoll) => {
    void setDoc(doc(db, 'polls', String(poll.id)), {
      id: poll.id,
      questionTa: poll.questionTa,
      questionEn: poll.questionEn,
      options: poll.options,
      isOpen: !poll.isOpen,
      createdAtMillis: poll.createdAtMillis,
    }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `polls/${poll.id}`)
    );
  }, []);

  const castPollVote = useCallback(
    (pollId: number, optionId: string) => {
      if (!authUser) return;
      const alreadyVoted = data.pollVotes.some(
        (v) => v.pollId === pollId && v.voterUid === authUser.uid
      );
      if (alreadyVoted) return;
      const voteDocId = `${authUser.uid}_${pollId}`;
      void setDoc(doc(db, 'pollVotes', voteDocId), {
        pollId,
        optionId: clip(optionId, 40),
        voterUid: authUser.uid,
        votedAt: serverTimestamp(),
      })
        .then(() => {
          setFeedbackMessage(strings.voteSuccessMessage);
        })
        .catch((err) =>
          handleFirestoreError(err, OperationType.CREATE, `pollVotes/${voteDocId}`)
        );
    },
    [authUser, data.pollVotes, strings.voteSuccessMessage]
  );

  const saveLead = useCallback(
    (lead: Omit<TrackLead, 'id'> & { id?: number }) => {
      const leadId = lead.id && lead.id > 0 ? lead.id : createUniqueIntId(data.leads);
      const payload: TrackLead = {
        id: leadId,
        trackId: clip(lead.trackId, 30),
        name: clip(lead.name, 100),
        regNo: clip(lead.regNo.toUpperCase(), 25),
        roleTa: clip(lead.roleTa, 100),
        roleEn: clip(lead.roleEn, 100),
        phone: clip(lead.phone, 30),
        email: clip(lead.email || '', 200),
      };
      void setDoc(doc(db, 'leads', String(leadId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `leads/${leadId}`)
      );
    },
    [data.leads]
  );

  const deleteLead = useCallback((id: number) => {
    void deleteDoc(doc(db, 'leads', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `leads/${id}`)
    );
  }, []);

  const saveTrackUpdate = useCallback(
    (update: Omit<TrackUpdate, 'id'> & { id?: number }) => {
      const updateId =
        update.id && update.id > 0 ? update.id : createUniqueIntId(data.trackUpdates);
      const payload: TrackUpdate = {
        id: updateId,
        trackId: clip(update.trackId, 30),
        titleTa: clip(update.titleTa || update.titleEn, 200),
        titleEn: clip(update.titleEn || update.titleTa, 200),
        bodyTa: clip(update.bodyTa || update.bodyEn, 2000),
        bodyEn: clip(update.bodyEn || update.bodyTa, 2000),
        authorLeadName: clip(update.authorLeadName || 'Track Lead', 100),
        dateLabel: clip(update.dateLabel || 'Just now', 60),
        isImportant: Boolean(update.isImportant),
        createdAtMillis: update.createdAtMillis || Date.now(),
      };
      void setDoc(doc(db, 'trackUpdates', String(updateId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `trackUpdates/${updateId}`)
      );
    },
    [data.trackUpdates]
  );

  const deleteTrackUpdate = useCallback((id: number) => {
    void deleteDoc(doc(db, 'trackUpdates', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `trackUpdates/${id}`)
    );
  }, []);

  const saveSharedNote = useCallback(
    (note: Omit<SharedNote, 'id'> & { id?: number }) => {
      const noteId =
        note.id && note.id > 0 ? note.id : createUniqueIntId(data.sharedNotes);
      const payload = {
        id: noteId,
        title: clip(note.title, 200),
        subjectName: clip(note.subjectName, 150),
        subjectCode: clip(note.subjectCode.toUpperCase(), 30),
        trackId: clip(note.trackId, 30),
        noteType: clip(note.noteType || 'PDF', 40),
        linkOrContent: clip(note.linkOrContent, 2000),
        authorName: clip(note.authorName, 100),
        authorRegNo: clip(note.authorRegNo.toUpperCase(), 25),
        ...(authUser ? { authorUid: authUser.uid } : {}),
        dateLabel: clip(note.dateLabel || 'Just now', 60),
        createdAtMillis: note.createdAtMillis || Date.now(),
      };
      void setDoc(doc(db, 'sharedNotes', String(noteId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `sharedNotes/${noteId}`)
      );
    },
    [authUser, data.sharedNotes]
  );

  const deleteSharedNote = useCallback((id: number) => {
    void deleteDoc(doc(db, 'sharedNotes', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `sharedNotes/${id}`)
    );
  }, []);

  const saveTransaction = useCallback(
    (tx: Omit<BaithulMaalTransaction, 'id'> & { id?: number }) => {
      const txId = tx.id && tx.id > 0 ? tx.id : createUniqueIntId(data.transactions);
      const payload: BaithulMaalTransaction = {
        id: txId,
        titleTa: clip(tx.titleTa || tx.titleEn, 200),
        titleEn: clip(tx.titleEn || tx.titleTa, 200),
        amountLkr: Math.max(0, Number(tx.amountLkr) || 0),
        isIncome: Boolean(tx.isIncome),
        category: clip(tx.category || 'General', 80),
        dateLabel: clip(tx.dateLabel || 'Just now', 60),
        recordedBy: clip(tx.recordedBy || 'FIA Treasurer', 100),
        createdAtMillis: tx.createdAtMillis || Date.now(),
      };
      void setDoc(doc(db, 'transactions', String(txId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `transactions/${txId}`)
      );
    },
    [data.transactions]
  );

  const deleteTransaction = useCallback((id: number) => {
    void deleteDoc(doc(db, 'transactions', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `transactions/${id}`)
    );
  }, []);

  const saveStudentDue = useCallback(
    (due: StudentDue) => {
      const cleanReg = due.regNo.trim().toUpperCase();
      if (!REG_NO_REGEX.test(cleanReg)) return;
      const docKey = regToDocId(cleanReg);
      const matchedProfile = data.studentProfiles.find(
        (p) => p.regNo.toUpperCase() === cleanReg
      );
      const payload = {
        regNo: cleanReg,
        studentName: clip(due.studentName, 100),
        trackId: clip(due.trackId, 30),
        totalFeeLkr: Math.max(0, Number(due.totalFeeLkr) || 0),
        paidLkr: Math.max(0, Number(due.paidLkr) || 0),
        lastPaidDate: clip(due.lastPaidDate || '—', 60),
        remarksTa: clip(due.remarksTa, 300),
        remarksEn: clip(due.remarksEn, 300),
        ...(matchedProfile?.ownerUid ? { ownerUid: matchedProfile.ownerUid } : {}),
        ...(matchedProfile?.email
          ? { ownerEmail: matchedProfile.email.toLowerCase() }
          : {}),
      };
      void setDoc(doc(db, 'studentDues', docKey), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `studentDues/${docKey}`)
      );
    },
    [data.studentProfiles]
  );

  const deleteStudentDue = useCallback((regNo: string) => {
    const docKey = regToDocId(regNo);
    void deleteDoc(doc(db, 'studentDues', docKey)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `studentDues/${docKey}`)
    );
  }, []);

  const saveCandidate = useCallback(
    (candidate: Omit<ElectionCandidate, 'id'> & { id?: number }) => {
      const candId =
        candidate.id && candidate.id > 0
          ? candidate.id
          : createUniqueIntId(data.candidates);
      const payload: ElectionCandidate = {
        id: candId,
        name: clip(candidate.name, 100),
        regNo: clip(candidate.regNo.toUpperCase(), 25),
        positionId: clip(candidate.positionId, 40),
        departmentId: clip(candidate.departmentId, 40),
        manifestoTa: clip(candidate.manifestoTa || candidate.manifestoEn, 1500),
        manifestoEn: clip(candidate.manifestoEn || candidate.manifestoTa, 1500),
        avatarKey: (candidate.avatarKey || 'male_1').slice(0, 450000),
        voteCount: Math.max(0, Math.round(candidate.voteCount || 0)),
      };
      void setDoc(doc(db, 'candidates', String(candId)), payload).catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `candidates/${candId}`)
      );
    },
    [data.candidates]
  );

  const deleteCandidate = useCallback((id: number) => {
    void deleteDoc(doc(db, 'candidates', String(id))).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `candidates/${id}`)
    );
  }, []);

  const toggleVotingOpen = useCallback(() => {
    void setDoc(doc(db, 'electionConfig', 'main'), {
      isVotingOpen: !data.isVotingOpen,
      resultsReleaseTimeMillis: data.resultsReleaseTimeMillis,
    }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, 'electionConfig/main')
    );
  }, [data.isVotingOpen, data.resultsReleaseTimeMillis]);

  const resetDemoBallots = useCallback(() => {
    const batch = writeBatch(db);
    for (const cand of data.candidates) {
      batch.update(doc(db, 'candidates', String(cand.id)), { voteCount: 0 });
    }
    void (async () => {
      try {
        const snap = await getDocs(collection(db, 'voterRecords'));
        snap.docs.forEach((d) => batch.delete(d.ref));
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'voterRecords');
      }
    })();
  }, [data.candidates]);

  const setResultsReleaseTimeMillis = useCallback(
    (millis: number) => {
      void setDoc(doc(db, 'electionConfig', 'main'), {
        isVotingOpen: data.isVotingOpen,
        resultsReleaseTimeMillis: Math.round(millis),
      }).catch((err) =>
        handleFirestoreError(err, OperationType.UPDATE, 'electionConfig/main')
      );
    },
    [data.isVotingOpen]
  );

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
      const docKey = regToDocId(cleanReg);
      const payload: ElectionCommitteeMember = {
        regNo: cleanReg,
        name: clip(member.name, 100),
        roleTa: clip(member.roleTa, 100),
        roleEn: clip(member.roleEn, 100),
        appointedAtMillis: member.appointedAtMillis || Date.now(),
      };
      void setDoc(doc(db, 'committeeMembers', docKey), payload)
        .then(() => {
          setFeedbackMessage(strings.actionSavedToast);
        })
        .catch((err) =>
          handleFirestoreError(err, OperationType.WRITE, `committeeMembers/${docKey}`)
        );
    },
    [data.committeeMembers, strings]
  );

  const deleteCommitteeMember = useCallback((regNo: string) => {
    const docKey = regToDocId(regNo);
    void deleteDoc(doc(db, 'committeeMembers', docKey)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `committeeMembers/${docKey}`)
    );
  }, []);

  const saveStudentAccount = useCallback((student: StudentDirectoryEntry) => {
    const cleanReg = student.regNo.trim().toUpperCase();
    if (!REG_NO_REGEX.test(cleanReg)) return;
    const docKey = regToDocId(cleanReg);
    const cleanEmail = student.email?.trim().toLowerCase();
    const hasPhotoField = student.photoDataUrl !== undefined;
    const cleanPhoto = student.photoDataUrl?.trim().slice(0, 440000) ?? '';

    const batch = writeBatch(db);
    batch.set(doc(db, 'studentsPublic', docKey), {
      regNo: cleanReg,
      name: clip(student.name, 100),
      trackId: clip(student.trackId, 30),
      hometown: clip(student.hometown || 'Oluvil', 80),
      roleBadgeTa: clip(student.roleBadgeTa || 'மாணவர்', 80),
      roleBadgeEn: clip(student.roleBadgeEn || 'Student', 80),
      ...(student.ownerUid ? { ownerUid: student.ownerUid } : {}),
      ...(hasPhotoField ? { photoDataUrl: cleanPhoto } : {}),
    });
    batch.set(doc(db, 'studentProfiles', docKey), {
      regNo: cleanReg,
      name: clip(student.name, 100),
      trackId: clip(student.trackId, 30),
      hometown: clip(student.hometown || 'Oluvil', 80),
      phone: clip(student.phone || '077 000 0000', 25),
      ...(cleanEmail ? { email: clip(cleanEmail, 200) } : {}),
      roleBadgeTa: clip(student.roleBadgeTa || 'மாணவர்', 80),
      roleBadgeEn: clip(student.roleBadgeEn || 'Student', 80),
      pinCode: clip(student.pinCode || '1234', 20),
      ...(student.ownerUid ? { ownerUid: student.ownerUid } : {}),
      ...(hasPhotoField ? { photoDataUrl: cleanPhoto } : {}),
    });

    void batch.commit().catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, `studentProfiles/${docKey}`)
    );
  }, []);

  const deleteStudentAccount = useCallback((regNo: string) => {
    const docKey = regToDocId(regNo);
    const batch = writeBatch(db);
    batch.delete(doc(db, 'studentsPublic', docKey));
    batch.delete(doc(db, 'studentProfiles', docKey));
    void batch.commit().catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `studentProfiles/${docKey}`)
    );
  }, []);

  const approveEnrollment = useCallback(
    (regNo: string) => {
      const cleanReg = regNo.trim().toUpperCase();
      const req = data.pendingEnrollments.find(
        (e) => e.regNo.toUpperCase() === cleanReg
      );
      if (!req) return;

      const docKey = regToDocId(cleanReg);
      const cleanEmail = req.email?.trim().toLowerCase();
      const isAuthorizedAdmin = Boolean(
        cleanEmail && data.adminEmails.includes(cleanEmail)
      );
      const ownerProps = req.applicantUid ? { ownerUid: req.applicantUid } : {};
      const cleanPhoto = req.photoDataUrl?.trim().startsWith('data:image/')
        ? req.photoDataUrl.trim().slice(0, 440000)
        : '';
      const photoProps = cleanPhoto ? { photoDataUrl: cleanPhoto } : {};

      const batch = writeBatch(db);

      batch.set(doc(db, 'studentsPublic', docKey), {
        regNo: cleanReg,
        name: clip(req.name, 100),
        trackId: clip(req.trackId, 30),
        hometown: clip(req.hometown || 'Oluvil', 80),
        roleBadgeTa: isAuthorizedAdmin ? 'நிர்வாகி (Admin)' : 'மாணவர்',
        roleBadgeEn: isAuthorizedAdmin ? 'Admin' : 'Student',
        ...ownerProps,
        ...photoProps,
      });

      batch.set(doc(db, 'studentProfiles', docKey), {
        regNo: cleanReg,
        name: clip(req.name, 100),
        trackId: clip(req.trackId, 30),
        hometown: clip(req.hometown || 'Oluvil', 80),
        phone: clip(req.phone, 25),
        ...(cleanEmail ? { email: clip(cleanEmail, 200) } : {}),
        roleBadgeTa: isAuthorizedAdmin ? 'நிர்வாகி (Admin)' : 'மாணவர்',
        roleBadgeEn: isAuthorizedAdmin ? 'Admin' : 'Student',
        pinCode: clip(req.pinCode, 20),
        ...ownerProps,
        ...photoProps,
      });

      const hasDue = data.studentDues.some((d) => d.regNo.toUpperCase() === cleanReg);
      if (!hasDue) {
        batch.set(doc(db, 'studentDues', docKey), {
          regNo: cleanReg,
          studentName: clip(req.name, 100),
          trackId: clip(req.trackId, 30),
          totalFeeLkr: 3000,
          paidLkr: 0,
          lastPaidDate: '—',
          remarksTa: 'புதிய பதிவு • நிலுவை உள்ளது',
          remarksEn: 'Approved enrollment • Standard batch fee pending',
          ...ownerProps,
          ...(cleanEmail ? { ownerEmail: clip(cleanEmail, 200) } : {}),
        });
      }

      if (req.applicantUid) {
        const seedBase = Date.now() * 20;
        defaultAttendanceCoursesForStudent(cleanReg, seedBase).forEach((c) => {
          batch.set(doc(db, 'attendanceCourses', `${docKey}_${c.id}`), {
            ...c,
            ownerUid: req.applicantUid,
          });
        });
        defaultGpaCoursesForStudent(cleanReg, seedBase + 10).forEach((c) => {
          batch.set(doc(db, 'gpaCourses', `${docKey}_${c.id}`), {
            ...c,
            ownerUid: req.applicantUid,
          });
        });
      }

      batch.delete(doc(db, 'enrollments', docKey));

      void batch.commit().catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, `enrollments/${docKey}`)
      );
    },
    [data.pendingEnrollments, data.adminEmails, data.studentDues]
  );

  const rejectEnrollment = useCallback((regNo: string) => {
    const docKey = regToDocId(regNo);
    void updateDoc(doc(db, 'enrollments', docKey), {
      status: 'REJECTED',
    }).catch((err) =>
      handleFirestoreError(err, OperationType.UPDATE, `enrollments/${docKey}`)
    );
  }, []);

  const deleteEnrollmentRequest = useCallback((regNo: string) => {
    const docKey = regToDocId(regNo);
    void deleteDoc(doc(db, 'enrollments', docKey)).catch((err) =>
      handleFirestoreError(err, OperationType.DELETE, `enrollments/${docKey}`)
    );
  }, []);

  const savePortalSettings = useCallback((settings: PortalSettings) => {
    const payload = {
      logoDataUrl: (
        settings.logoDataUrl.trim() || DEFAULT_PORTAL_SETTINGS.logoDataUrl
      ).slice(0, 450000),
      heroImageDataUrl: (
        settings.heroImageDataUrl.trim() || DEFAULT_PORTAL_SETTINGS.heroImageDataUrl
      ).slice(0, 450000),
      brandWordmark: clip(
        settings.brandWordmark || DEFAULT_PORTAL_SETTINGS.brandWordmark,
        80
      ),
      universityNameEn: clip(
        settings.universityNameEn || DEFAULT_PORTAL_SETTINGS.universityNameEn,
        150
      ),
      universityNameTa: clip(
        settings.universityNameTa || DEFAULT_PORTAL_SETTINGS.universityNameTa,
        200
      ),
      facultyNameEn: clip(
        settings.facultyNameEn || DEFAULT_PORTAL_SETTINGS.facultyNameEn,
        150
      ),
      facultyNameTa: clip(
        settings.facultyNameTa || DEFAULT_PORTAL_SETTINGS.facultyNameTa,
        200
      ),
      batchBadgeEn: clip(
        settings.batchBadgeEn || DEFAULT_PORTAL_SETTINGS.batchBadgeEn,
        80
      ),
      batchBadgeTa: clip(
        settings.batchBadgeTa || DEFAULT_PORTAL_SETTINGS.batchBadgeTa,
        100
      ),
      updatedAt: serverTimestamp(),
    };
    void setDoc(doc(db, 'portalConfig', 'settings'), payload).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, 'portalConfig/settings')
    );
  }, []);

  const resetPortalSettings = useCallback(() => {
    void setDoc(doc(db, 'portalConfig', 'settings'), {
      ...DEFAULT_PORTAL_SETTINGS,
      updatedAt: serverTimestamp(),
    }).catch((err) =>
      handleFirestoreError(err, OperationType.WRITE, 'portalConfig/settings')
    );
  }, []);

  const value: FiaContextValue = {
    language,
    strings,
    authUser,
    isAuthReady,
    isGoogleAdmin,
    isSyncing,
    loggedInRegNo,
    currentStudent,
    matchedStudentProfile,
    activeTab,
    secondaryDestination,
    selectedDepartment,
    selectedDegreeType,
    selectedTrackId,
    alerts: data.alerts,
    polls: data.polls,
    pollVotes: data.pollVotes,
    officialTimetable,
    leads: data.leads,
    trackUpdates: data.trackUpdates,
    sharedNotes: data.sharedNotes,
    transactions: data.transactions,
    candidates: data.candidates,
    voterRecords: data.voterRecords,
    directory,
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
    signInWithGoogle,
    signOutGoogle,
    loginStudent,
    registerStudent,
    updateMyProfilePhoto,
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
    savePoll,
    deletePoll,
    togglePollOpen,
    castPollVote,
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
