import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Image as ImageIcon,
  Lock,
  LockOpen,
  Mail,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { AdminCommandBox } from '../components/AdminCommandBox';
import { SafeImage } from '../components/CommonComponents';
import { PRIMARY_ADMIN_EMAIL } from '../data/seedData';
import { useFia } from '../store/FiaContext';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';
import { resolveHeroBackdrop, resolvePortalCrest } from '../utils/portalMedia';
import {
  DEFAULT_PORTAL_SETTINGS,
  type PortalSettings,
  type BaithulMaalTransaction,
  type BatchPoll,
  type ElectionCandidate,
  type ElectionCommitteeMember,
  type PinnedAlert,
  type SharedNote,
  type StudentDirectoryEntry,
  type StudentDue,
  type TimetableEntry,
  type TrackLead,
  type TrackUpdate,
  formatLkr,
  formatReleaseTimestamp,
  getPendingLkr,
  getTrackById,
} from '../types/models';
import {
  AdminAlertDialog,
  AdminCandidateDialog,
  AdminCommitteeMemberDialog,
  AdminLeadDialog,
  AdminNoteDialog,
  AdminPollDialog,
  AdminReleaseTimeDialog,
  AdminStudentAccountDialog,
  AdminStudentDueDialog,
  AdminTimetableDialog,
  AdminTrackUpdateDialog,
  AdminTransactionDialog,
} from './AdminDialogs';

export const AdminPanelScreen: React.FC = () => {
  const {
    language,
    strings,
    authUser,
    isGoogleAdmin,
    currentStudent,
    isAdminUnlocked,
    isCurrentStudentAdmin,
    adminEmails,
    alerts,
    polls,
    pollVotes,
    officialTimetable,
    leads,
    trackUpdates,
    sharedNotes,
    transactions,
    adminAllStudentDues,
    candidates,
    committeeMembers,
    directory,
    pendingEnrollments,
    isVotingOpen,
    resultsReleaseTimeMillis,
    isResultsPubliclyReleased,
    closeSecondary,
    signInWithGoogle,
    signOutGoogle,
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
    saveTimetableSlot,
    deleteTimetableSlot,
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
    portalSettings,
    savePortalSettings,
    resetPortalSettings,
    showFeedback,
  } = useFia();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminTab, setAdminTab] = useState(0);

  // Dialog states
  const [editingAlert, setEditingAlert] = useState<PinnedAlert | null>(null);
  const [showAlertDialog, setShowAlertDialog] = useState(false);

  const [editingPoll, setEditingPoll] = useState<BatchPoll | null>(null);
  const [showPollDialog, setShowPollDialog] = useState(false);

  const [editingClass, setEditingClass] = useState<TimetableEntry | null>(null);
  const [showClassDialog, setShowClassDialog] = useState(false);

  const [editingLead, setEditingLead] = useState<TrackLead | null>(null);
  const [showLeadDialog, setShowLeadDialog] = useState(false);

  const [editingUpdate, setEditingUpdate] = useState<TrackUpdate | null>(null);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);

  const [editingNote, setEditingNote] = useState<SharedNote | null>(null);
  const [showNoteDialog, setShowNoteDialog] = useState(false);

  const [editingTx, setEditingTx] = useState<BaithulMaalTransaction | null>(null);
  const [showTxDialog, setShowTxDialog] = useState(false);

  const [editingDue, setEditingDue] = useState<StudentDue | null>(null);
  const [showDueDialog, setShowDueDialog] = useState(false);

  const [editingCandidate, setEditingCandidate] =
    useState<ElectionCandidate | null>(null);
  const [showCandidateDialog, setShowCandidateDialog] = useState(false);

  const [editingStudent, setEditingStudent] =
    useState<StudentDirectoryEntry | null>(null);
  const [showStudentDialog, setShowStudentDialog] = useState(false);

  const [editingCommitteeMember, setEditingCommitteeMember] =
    useState<ElectionCommitteeMember | null>(null);
  const [showCommitteeDialog, setShowCommitteeDialog] = useState(false);

  const [showReleaseTimeDialog, setShowReleaseTimeDialog] = useState(false);

  const handleUnlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = unlockAdmin(pinInput);
    setPinError(!ok);
  };

  const pendingCount = pendingEnrollments.filter(
    (e) => e.status === 'PENDING'
  ).length;

  const tabLabels = [
    strings.adminTabTimetableAlerts,
    strings.adminTabLeadUpdates,
    strings.adminTabNotes,
    strings.adminTabBaithulMaal,
    strings.adminTabElection,
    pendingCount > 0
      ? `${strings.adminTabStudents} (${pendingCount})`
      : strings.adminTabStudents,
    strings.adminTabBranding,
  ];

  const releaseLabel = formatReleaseTimestamp(resultsReleaseTimeMillis);
  const isReleased = isResultsPubliclyReleased();

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 bg-[#022C22] text-white shadow-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={closeSecondary}
              data-testid="admin_back_btn"
              aria-label={strings.closeLabel}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <SafeImage
              src={resolvePortalCrest(portalSettings.logoDataUrl)}
              alt={portalSettings.brandWordmark}
              className="h-8 w-8 shrink-0 rounded-full border border-[#F59E0B] object-cover"
            />
            <h1 className="truncate text-base sm:text-lg font-bold">
              {strings.adminLockTitle}
            </h1>
          </div>

          {isAdminUnlocked && (
            <button
              type="button"
              onClick={lockAdmin}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#F59E0B]/40 bg-[#064E3B] px-3 py-1.5 text-xs font-semibold text-[#FDE68A] hover:bg-[#065F46] whitespace-nowrap shrink-0"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>{strings.lockSessionButton}</span>
            </button>
          )}
        </div>
      </header>

      {!isAdminUnlocked ? (
        <main className="flex flex-1 items-center justify-center p-6">
          {!authUser || !isGoogleAdmin ? (
            <div className="w-full max-w-md rounded-2xl border border-[#F59E0B]/60 bg-white p-6 shadow-md text-center space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFFBEB] text-[#D97706]">
                <ShieldCheck className="h-7 w-7" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-lg font-bold text-[#064E3B]">
                  {strings.adminLockTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[#4B5563]">
                  {strings.googleAdminRequiredNotice}
                </p>
              </div>

              {authUser && (
                <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2]/50 px-3 py-2 text-xs text-[#B91C1C]">
                  {strings.googleSignedInAsLabel}{' '}
                  <span className="font-mono font-bold">{authUser.email}</span>
                </div>
              )}

              <div>
                <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 font-mono text-xs font-bold text-[#B45309]">
                  {strings.adminEmailHint}
                </span>
              </div>

              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                data-testid="admin_google_signin_btn"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] py-3 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
              >
                <Mail className="h-4 w-4 text-[#FDE68A]" />
                <span>
                  {authUser
                    ? strings.switchGoogleAccountButton
                    : strings.googleSignInButton}
                </span>
              </button>

              {authUser && (
                <button
                  type="button"
                  onClick={() => void signOutGoogle()}
                  className="text-xs font-semibold text-[#4B5563] hover:underline"
                >
                  {strings.signOutLabel}
                </button>
              )}
            </div>
          ) : (
            <form
              onSubmit={handleUnlockSubmit}
              className="w-full max-w-md rounded-2xl border border-[#F59E0B]/60 bg-white p-6 shadow-md text-center space-y-4"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FFFBEB] text-[#D97706]">
                <LockOpen className="h-7 w-7" />
              </div>

              <div className="space-y-1">
                <h2 className="text-lg font-bold text-[#064E3B]">
                  {strings.adminLockTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[#4B5563]">
                  {strings.adminLockSubtitle}
                </p>
              </div>

              {(isGoogleAdmin || (isCurrentStudentAdmin && currentStudent?.email)) && (
                <div className="rounded-xl border border-[#047857]/40 bg-[#ECFDF5] p-3 text-left space-y-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[#064E3B]">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857]" />
                    <span>
                      {strings.googleAdminDetectedBanner}{' '}
                      <span className="font-mono font-bold">
                        {authUser.email ?? currentStudent?.email}
                      </span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={unlockWithCurrentStudentAdmin}
                    data-testid="admin_instant_email_unlock_btn"
                    className="w-full rounded-xl bg-[#047857] py-2 text-xs font-bold text-white hover:bg-[#065F46] transition-colors"
                  >
                    {strings.instantAdminUnlockBtn}
                  </button>
                </div>
              )}

              <div className="text-left">
                <label className="mb-1 block text-xs font-semibold text-[#111827]">
                  {strings.enterPinOrAdminEmailLabel}
                </label>
                <input
                  type="text"
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    setPinError(false);
                  }}
                  placeholder="muaathahamed02@gmail.com / 2223"
                  data-testid="admin_pin_input"
                  className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${
                    pinError
                      ? 'border-[#B91C1C] bg-[#FEE2E2]/30'
                      : 'border-[#E5E0D5] bg-white focus:border-[#064E3B]'
                  }`}
                />
              </div>

              {pinError && (
                <div className="text-xs font-medium text-[#B91C1C]">
                  {strings.wrongPinOrEmailError}
                </div>
              )}

              <button
                type="submit"
                data-testid="admin_unlock_btn"
                className="w-full rounded-xl bg-[#064E3B] py-3 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
              >
                {strings.unlockButton}
              </button>
            </form>
          )}
        </main>
      ) : (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 space-y-5">
          {isGoogleAdmin && <AdminCommandBox />}

          {/* Management Tabs */}
          <div className="flex flex-wrap gap-2">
            {tabLabels.map((label, idx) => (
              <button
                key={label}
                type="button"
                onClick={() => setAdminTab(idx)}
                data-testid={`admin_tab_${idx}`}
                className={`whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
                  adminTab === idx
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#4B5563] hover:bg-[#F3F1EC]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* TAB 0: ALERTS & OFFICIAL TIMETABLE */}
          {adminTab === 0 && (
            <div className="space-y-6">
              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageAlertsTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingAlert(null);
                    setShowAlertDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {alerts.map((alert) => (
                    <AdminEditableRow
                      key={alert.id}
                      title={
                        language === 'ta' ? alert.titleTa : alert.titleEn
                      }
                      subtitle={
                        language === 'ta' ? alert.messageTa : alert.messageEn
                      }
                      badge={
                        alert.audioDataUrl
                          ? `${alert.isUrgent ? strings.urgentTag : strings.noticeTag} · Voice`
                          : alert.isUrgent
                            ? strings.urgentTag
                            : strings.noticeTag
                      }
                      onEdit={() => {
                        setEditingAlert(alert);
                        setShowAlertDialog(true);
                      }}
                      onDelete={() => deleteAlert(alert.id)}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.managePollsTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingPoll(null);
                    setShowPollDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {polls.map((poll) => {
                    const votesCount = pollVotes.filter(
                      (v) => v.pollId === poll.id
                    ).length;
                    return (
                      <div
                        key={poll.id}
                        className="flex items-center gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3.5"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${
                              poll.isOpen
                                ? 'bg-[#DCFCE7] text-[#15803D]'
                                : 'bg-[#FEE2E2] text-[#B91C1C]'
                            }`}
                          >
                            {poll.isOpen
                              ? strings.pollOpenBadge
                              : strings.pollClosedBadge}{' '}
                            • {votesCount} {strings.totalPollVotesLabel}
                          </span>
                          <div className="line-clamp-2 text-sm font-bold text-[#111827]">
                            {language === 'ta' ? poll.questionTa : poll.questionEn}
                          </div>
                          <div className="line-clamp-1 text-xs text-[#4B5563]">
                            {poll.options
                              .map((o) => (language === 'ta' ? o.textTa : o.textEn))
                              .join(' • ')}
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => togglePollOpen(poll)}
                            aria-label={strings.pollStatusToggleLabel}
                            title={strings.pollStatusToggleLabel}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#D97706] hover:bg-[#FEF3C7] transition-colors"
                          >
                            {poll.isOpen ? (
                              <LockOpen className="h-4 w-4" />
                            ) : (
                              <Lock className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPoll(poll);
                              setShowPollDialog(true);
                            }}
                            aria-label="Edit"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#047857] hover:bg-[#ECFDF5] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePoll(poll.id)}
                            aria-label="Delete"
                            className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageTimetableTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingClass(null);
                    setShowClassDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {officialTimetable.map((slot) => (
                    <AdminEditableRow
                      key={slot.id}
                      title={`${slot.subjectCode} • ${
                        language === 'ta'
                          ? slot.subjectTitleTa
                          : slot.subjectTitleEn
                      }`}
                      subtitle={`${slot.startTime}–${slot.endTime} • ${slot.lecturer} • ${slot.hallOrZoom}`}
                      badge={getTrackById(slot.trackId).code}
                      onEdit={() => {
                        setEditingClass(slot);
                        setShowClassDialog(true);
                      }}
                      onDelete={() => deleteTimetableSlot(slot.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 1: LEADS & TRACK UPDATES */}
          {adminTab === 1 && (
            <div className="space-y-6">
              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageUpdatesTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingUpdate(null);
                    setShowUpdateDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {trackUpdates.map((upd) => (
                    <AdminEditableRow
                      key={upd.id}
                      title={language === 'ta' ? upd.titleTa : upd.titleEn}
                      subtitle={`${upd.authorLeadName} • ${upd.dateLabel}`}
                      badge={getTrackById(upd.trackId).code}
                      onEdit={() => {
                        setEditingUpdate(upd);
                        setShowUpdateDialog(true);
                      }}
                      onDelete={() => deleteTrackUpdate(upd.id)}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageLeadsTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingLead(null);
                    setShowLeadDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {leads.map((lead) => (
                    <AdminEditableRow
                      key={lead.id}
                      title={`${lead.name} (${lead.regNo})`}
                      subtitle={`${
                        language === 'ta' ? lead.roleTa : lead.roleEn
                      } • ${lead.phone}`}
                      badge={getTrackById(lead.trackId).code}
                      onEdit={() => {
                        setEditingLead(lead);
                        setShowLeadDialog(true);
                      }}
                      onDelete={() => deleteLead(lead.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 2: COMMUNITY NOTES MODERATION */}
          {adminTab === 2 && (
            <section className="space-y-3">
              <AdminSectionHeader
                title={strings.manageNotesTitle}
                addLabel={strings.addNewAction}
                onAdd={() => {
                  setEditingNote(null);
                  setShowNoteDialog(true);
                }}
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sharedNotes.map((note) => (
                  <AdminEditableRow
                    key={note.id}
                    title={note.title}
                    subtitle={`${note.subjectCode} • ${note.authorName} (${note.authorRegNo})`}
                    badge={getTrackById(note.trackId).code}
                    onEdit={() => {
                      setEditingNote(note);
                      setShowNoteDialog(true);
                    }}
                    onDelete={() => deleteSharedNote(note.id)}
                  />
                ))}
              </div>
            </section>
          )}

          {/* TAB 3: BAITHUL MAAL LEDGER & ALL STUDENT DUES */}
          {adminTab === 3 && (
            <div className="space-y-6">
              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageTransactionsTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingTx(null);
                    setShowTxDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {transactions.map((tx) => (
                    <AdminEditableRow
                      key={tx.id}
                      title={language === 'ta' ? tx.titleTa : tx.titleEn}
                      subtitle={`${tx.category} • ${tx.dateLabel}`}
                      badge={`${tx.isIncome ? '+' : '-'}${formatLkr(tx.amountLkr)}`}
                      onEdit={() => {
                        setEditingTx(tx);
                        setShowTxDialog(true);
                      }}
                      onDelete={() => deleteTransaction(tx.id)}
                    />
                  ))}
                </div>
              </section>

              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageStudentDuesTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingDue(null);
                    setShowDueDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {adminAllStudentDues.map((due) => (
                    <AdminEditableRow
                      key={due.regNo}
                      title={`${due.studentName} (${due.regNo})`}
                      subtitle={`${strings.paidAmountLabel}: ${formatLkr(
                        due.paidLkr
                      )} / ${formatLkr(due.totalFeeLkr)}`}
                      badge={`${strings.amountToPayLabel}: ${formatLkr(
                        getPendingLkr(due)
                      )}`}
                      onEdit={() => {
                        setEditingDue(due);
                        setShowDueDialog(true);
                      }}
                      onDelete={() => deleteStudentDue(due.regNo)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 4: ELECTION CONTROLS, RESULTS SCHEDULE, 6-MEMBER COMMITTEE & CANDIDATES */}
          {adminTab === 4 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Polling Controls */}
                <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-3">
                  <h2 className="text-base font-bold text-[#111827]">
                    {strings.electionControlTitle}
                  </h2>
                  <div
                    className={`text-sm font-bold ${
                      isVotingOpen ? 'text-[#15803D]' : 'text-[#B91C1C]'
                    }`}
                  >
                    {isVotingOpen
                      ? strings.votingOpenBadge
                      : strings.votingClosedBadge}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        toggleVotingOpen();
                        showFeedback(strings.actionSavedToast);
                      }}
                      className="flex-1 rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#047857] whitespace-nowrap"
                    >
                      {strings.toggleVotingStatus}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoBallots();
                        showFeedback(strings.actionSavedToast);
                      }}
                      className="flex-1 rounded-xl border border-[#B91C1C]/40 px-3 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#FEE2E2] whitespace-nowrap"
                    >
                      {strings.resetDemoVotes}
                    </button>
                  </div>
                </div>

                {/* Results Release Schedule Control */}
                <div className="rounded-2xl border border-[#F59E0B]/70 bg-white p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#111827]">
                      {strings.resultsScheduleTitle}
                    </h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${
                        isReleased
                          ? 'bg-[#DCFCE7] text-[#15803D]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {isReleased
                        ? strings.officialResultsReleasedBadge
                        : strings.committeeEarlyAccessBadge}
                    </span>
                  </div>
                  <div className="font-mono text-xs font-semibold text-[#064E3B]">
                    {strings.resultsReleaseAtLabel} {releaseLabel}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setResultsReleaseTimeMillis(Date.now() - 1000);
                        showFeedback(strings.actionSavedToast);
                      }}
                      className="rounded-xl bg-[#064E3B] px-3 py-2 text-xs font-bold text-white hover:bg-[#047857] whitespace-nowrap"
                    >
                      {strings.releaseNowButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResultsReleaseTimeMillis(Date.now() + 60 * 60 * 1000);
                        showFeedback(strings.actionSavedToast);
                      }}
                      className="rounded-xl border border-[#E5E0D5] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] whitespace-nowrap"
                    >
                      {strings.schedulePlus1Hour}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResultsReleaseTimeMillis(
                          Date.now() + 2 * 60 * 60 * 1000
                        );
                        showFeedback(strings.actionSavedToast);
                      }}
                      className="rounded-xl border border-[#E5E0D5] px-3 py-2 text-xs font-semibold text-[#111827] hover:bg-[#F3F1EC] whitespace-nowrap"
                    >
                      {strings.schedulePlus2Hours}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowReleaseTimeDialog(true)}
                      className="rounded-xl bg-[#FEF3C7] px-3 py-2 text-xs font-bold text-[#B45309] hover:bg-[#FDE68A] whitespace-nowrap"
                    >
                      {strings.customReleaseTimeButton}
                    </button>
                  </div>
                </div>
              </div>

              {/* Live Admin Results Summary */}
              <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-2">
                <h3 className="text-sm font-bold text-[#064E3B]">
                  {strings.liveAdminResultsPreviewTitle}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                  {[...candidates]
                    .sort((a, b) => b.voteCount - a.voteCount)
                    .map((cand) => (
                      <div
                        key={cand.id}
                        className="flex items-center justify-between gap-2 text-xs py-1 border-b border-[#EDEAE2]/60"
                      >
                        <span className="truncate text-[#111827]">
                          {cand.name} ({cand.positionId})
                        </span>
                        <span className="shrink-0 font-mono font-bold tabular-nums text-[#B45309]">
                          {cand.voteCount} {strings.votesLabel}
                        </span>
                      </div>
                    ))}
                </div>
              </div>

              {/* 6-Member Election Committee Management */}
              <section className="space-y-3">
                <AdminSectionHeader
                  title={`${strings.committeeManagementTitle} (${committeeMembers.length}/6)`}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    if (committeeMembers.length >= 6) {
                      showFeedback(strings.committeeFullError);
                    } else {
                      setEditingCommitteeMember(null);
                      setShowCommitteeDialog(true);
                    }
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {committeeMembers.map((member) => (
                    <AdminEditableRow
                      key={member.regNo}
                      title={`${member.name} (${member.regNo})`}
                      subtitle={
                        language === 'ta' ? member.roleTa : member.roleEn
                      }
                      badge={strings.committeeEarlyAccessBadge}
                      onEdit={() => {
                        setEditingCommitteeMember(member);
                        setShowCommitteeDialog(true);
                      }}
                      onDelete={() => deleteCommitteeMember(member.regNo)}
                    />
                  ))}
                </div>
              </section>

              {/* Election Candidates Management */}
              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageCandidatesTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingCandidate(null);
                    setShowCandidateDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {candidates.map((cand) => (
                    <AdminEditableRow
                      key={cand.id}
                      title={`${cand.name} (${cand.regNo})`}
                      subtitle={`${cand.positionId} • ${cand.voteCount} ${strings.votesLabel}`}
                      badge={cand.departmentId.slice(0, 2)}
                      onEdit={() => {
                        setEditingCandidate(cand);
                        setShowCandidateDialog(true);
                      }}
                      onDelete={() => deleteCandidate(cand.id)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 5: STUDENT ENROLLMENT APPROVAL, ACCOUNTS & ADMIN ACCESS */}
          {adminTab === 5 && (
            <div className="space-y-6">
              {/* Pending Student Enrollments Section */}
              <section className="rounded-2xl border border-[#F59E0B]/60 bg-white p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[#D97706]" />
                    <h2 className="text-base font-bold text-[#111827]">
                      {strings.pendingEnrollmentsTitle}
                    </h2>
                  </div>
                  {pendingCount > 0 && (
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-xs font-bold text-[#B45309]">
                      {pendingCount} {strings.pendingBadge}
                    </span>
                  )}
                </div>

                {pendingEnrollments.length === 0 ? (
                  <p className="rounded-xl bg-[#FAF9F6] px-3.5 py-3 text-xs text-[#6B7280]">
                    {strings.noPendingEnrollments}
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {pendingEnrollments.map((req) => {
                      const isRejected = req.status === 'REJECTED';
                      return (
                        <div
                          key={req.regNo}
                          data-testid={`pending_enrollment_${req.regNo}`}
                          className="rounded-2xl border border-[#E5E0D5] bg-[#FAF9F6] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-2.5">
                            {req.photoDataUrl?.trim() && (
                              <SafeImage
                                src={req.photoDataUrl}
                                alt={req.name}
                                className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-[#E9B44C]/70"
                              />
                            )}
                            <div className="min-w-0 flex-1 space-y-0.5">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span
                                  className={`rounded-full px-2 py-0.5 font-mono text-[10.5px] font-bold ${
                                    isRejected
                                      ? 'bg-[#FEE2E2] text-[#B91C1C]'
                                      : 'bg-[#FEF3C7] text-[#B45309]'
                                  }`}
                                >
                                  {isRejected
                                    ? strings.rejectedBadge
                                    : strings.pendingBadge}
                                </span>
                                <span className="rounded-full bg-[#ECFDF5] px-2 py-0.5 font-mono text-[10.5px] font-bold text-[#064E3B]">
                                  {getTrackById(req.trackId).code}
                                </span>
                              </div>
                              <div className="text-sm font-bold text-[#111827] truncate">
                                {req.name} ({req.regNo})
                              </div>
                              <div className="text-xs text-[#4B5563]">
                                {req.hometown} • {req.phone}
                                {req.email ? ` • ${req.email}` : ''}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                approveEnrollment(req.regNo);
                                showFeedback(strings.actionSavedToast);
                              }}
                              data-testid={`approve_enrollment_${req.regNo}`}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-3 py-2 text-xs font-bold text-white hover:bg-[#065F46] transition-colors"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              <span>{strings.approveStudentButton}</span>
                            </button>

                            {!isRejected && (
                              <button
                                type="button"
                                onClick={() => {
                                  rejectEnrollment(req.regNo);
                                  showFeedback(strings.actionSavedToast);
                                }}
                                data-testid={`reject_enrollment_${req.regNo}`}
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-[#B91C1C]/40 bg-white px-3 py-2 text-xs font-bold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                              >
                                <XCircle className="h-3.5 w-3.5" />
                                <span>{strings.rejectStudentButton}</span>
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => deleteEnrollmentRequest(req.regNo)}
                              aria-label="Delete request"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#6B7280] hover:bg-[#FEE2E2] hover:text-[#B91C1C] transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>

              <section className="rounded-2xl border border-[#F59E0B]/50 bg-white p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#064E3B]" />
                  <h2 className="text-base font-bold text-[#111827]">
                    {strings.manageAdminEmailsTitle}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <input
                    type="email"
                    value={newAdminEmail}
                    onChange={(e) => setNewAdminEmail(e.target.value)}
                    placeholder={strings.addAdminEmailPlaceholder}
                    className="flex-1 min-w-[220px] rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-2 text-xs text-[#111827] focus:border-[#064E3B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (addAdminEmail(newAdminEmail)) {
                        setNewAdminEmail('');
                        showFeedback(strings.actionSavedToast);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-4 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{strings.addAdminEmailButton}</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {adminEmails.map((email) => {
                    const lowerEmail = email.toLowerCase();
                    const isPrimary =
                      lowerEmail === PRIMARY_ADMIN_EMAIL ||
                      lowerEmail === 'muaathahamed04@gmail.com';
                    return (
                      <div
                        key={email}
                        className="flex items-center justify-between gap-3 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] px-3.5 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857]" />
                          <span className="truncate font-mono text-xs font-semibold text-[#111827]">
                            {email}
                          </span>
                          {isPrimary && (
                            <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 text-[10px] font-bold text-[#B45309] shrink-0">
                              {strings.primaryAdminBadge}
                            </span>
                          )}
                        </div>
                        {!isPrimary && (
                          <button
                            type="button"
                            onClick={() => removeAdminEmail(email)}
                            aria-label="Remove admin email"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="space-y-3">
                <AdminSectionHeader
                  title={strings.manageStudentsTitle}
                  addLabel={strings.addNewAction}
                  onAdd={() => {
                    setEditingStudent(null);
                    setShowStudentDialog(true);
                  }}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {directory.map((student) => (
                    <AdminEditableRow
                      key={student.regNo}
                      title={`${student.name} (${student.regNo})`}
                      subtitle={`${student.hometown} • ${student.phone}${student.email ? ` • ${student.email}` : ''} • PIN: ${student.pinCode}`}
                      badge={getTrackById(student.trackId).code}
                      avatarUrl={student.photoDataUrl}
                      onEdit={() => {
                        setEditingStudent(student);
                        setShowStudentDialog(true);
                      }}
                      onDelete={() => deleteStudentAccount(student.regNo)}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}

          {/* TAB 6: LOGO, BANNER & PORTAL BRANDING */}
          {adminTab === 6 && (
            <AdminBrandingTab
              portalSettings={portalSettings}
              onSave={(next) => {
                savePortalSettings(next);
                showFeedback(strings.actionSavedToast);
              }}
              onReset={() => {
                resetPortalSettings();
                showFeedback(strings.actionSavedToast);
              }}
            />
          )}
        </main>
      )}

      {/* Dialog Hosts */}
      {showAlertDialog && (
        <AdminAlertDialog
          initial={editingAlert}
          onClose={() => setShowAlertDialog(false)}
          onSave={(a) => {
            saveAlert(a);
            setShowAlertDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showPollDialog && (
        <AdminPollDialog
          initial={editingPoll}
          onClose={() => setShowPollDialog(false)}
          onSave={(p) => {
            savePoll(p);
            setShowPollDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showClassDialog && (
        <AdminTimetableDialog
          initial={editingClass}
          onClose={() => setShowClassDialog(false)}
          onSave={(t) => {
            saveTimetableSlot(t);
            setShowClassDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showLeadDialog && (
        <AdminLeadDialog
          initial={editingLead}
          onClose={() => setShowLeadDialog(false)}
          onSave={(l) => {
            saveLead(l);
            setShowLeadDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showUpdateDialog && (
        <AdminTrackUpdateDialog
          initial={editingUpdate}
          onClose={() => setShowUpdateDialog(false)}
          onSave={(u) => {
            saveTrackUpdate(u);
            setShowUpdateDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showNoteDialog && (
        <AdminNoteDialog
          initial={editingNote}
          onClose={() => setShowNoteDialog(false)}
          onSave={(n) => {
            saveSharedNote(n);
            setShowNoteDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showTxDialog && (
        <AdminTransactionDialog
          initial={editingTx}
          onClose={() => setShowTxDialog(false)}
          onSave={(tx) => {
            saveTransaction(tx);
            setShowTxDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showDueDialog && (
        <AdminStudentDueDialog
          initial={editingDue}
          onClose={() => setShowDueDialog(false)}
          onSave={(d) => {
            saveStudentDue(d);
            setShowDueDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showCandidateDialog && (
        <AdminCandidateDialog
          initial={editingCandidate}
          onClose={() => setShowCandidateDialog(false)}
          onSave={(c) => {
            saveCandidate(c);
            setShowCandidateDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showStudentDialog && (
        <AdminStudentAccountDialog
          initial={editingStudent}
          onClose={() => setShowStudentDialog(false)}
          onSave={(s) => {
            saveStudentAccount(s);
            setShowStudentDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
      {showCommitteeDialog && (
        <AdminCommitteeMemberDialog
          initial={editingCommitteeMember}
          directory={directory}
          onClose={() => setShowCommitteeDialog(false)}
          onSave={(m) => {
            saveCommitteeMember(m);
            setShowCommitteeDialog(false);
          }}
        />
      )}
      {showReleaseTimeDialog && (
        <AdminReleaseTimeDialog
          currentReleaseMillis={resultsReleaseTimeMillis}
          onClose={() => setShowReleaseTimeDialog(false)}
          onSave={(millis) => {
            setResultsReleaseTimeMillis(millis);
            setShowReleaseTimeDialog(false);
            showFeedback(strings.actionSavedToast);
          }}
        />
      )}
    </div>
  );
};

const AdminSectionHeader: React.FC<{
  title: string;
  addLabel: string;
  onAdd: () => void;
}> = ({ title, addLabel, onAdd }) => (
  <div className="flex items-center justify-between gap-3">
    <h2 className="text-base font-bold text-[#111827]">{title}</h2>
    <button
      type="button"
      onClick={onAdd}
      className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF3C7] px-3.5 py-2 text-xs font-bold text-[#B45309] hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0"
    >
      <Plus className="h-4 w-4" />
      <span>{addLabel}</span>
    </button>
  </div>
);

const AdminEditableRow: React.FC<{
  title: string;
  subtitle: string;
  badge: string;
  avatarUrl?: string;
  onEdit: () => void;
  onDelete: () => void;
}> = ({ title, subtitle, badge, avatarUrl, onEdit, onDelete }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3.5">
    {avatarUrl?.trim() && (
      <SafeImage
        src={avatarUrl}
        alt={title}
        className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-[#E9B44C]/70"
      />
    )}
    <div className="min-w-0 flex-1 space-y-1">
      <span className="inline-block rounded-full bg-[#ECFDF5] px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-[#064E3B]">
        {badge}
      </span>
      <div className="line-clamp-2 text-sm font-bold text-[#111827]">
        {title}
      </div>
      <div className="line-clamp-2 text-xs text-[#4B5563]">{subtitle}</div>
    </div>

    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={onEdit}
        aria-label="Edit"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#047857] hover:bg-[#ECFDF5] transition-colors"
      >
        <Pencil className="h-4 w-4" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        aria-label="Delete"
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  </div>
);

const AdminBrandingTab: React.FC<{
  portalSettings: PortalSettings;
  onSave: (settings: PortalSettings) => void;
  onReset: () => void;
}> = ({ portalSettings, onSave, onReset }) => {
  const { strings } = useFia();
  const [draft, setDraft] = useState<PortalSettings>(portalSettings);

  useEffect(() => {
    setDraft(portalSettings);
  }, [portalSettings]);

  const handleLogoFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 320);
      setDraft((prev) => ({ ...prev, logoDataUrl: dataUrl }));
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const handleHeroFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 1000);
      setDraft((prev) => ({ ...prev, heroImageDataUrl: dataUrl }));
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const fieldCls =
    'w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none';
  const lblCls = 'mb-1 block text-xs font-semibold text-[#111827]';

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-base font-bold text-[#111827]">
            {strings.brandingSettingsTitle}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            onReset();
            setDraft({ ...DEFAULT_PORTAL_SETTINGS });
          }}
          data-testid="admin_branding_reset_all_btn"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-white px-3.5 py-2 text-xs font-bold text-[#4B5563] hover:bg-[#F3F1EC] transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{strings.resetDefaultButton}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Portal Logo / Emblem Editor */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#064E3B]">
              {strings.portalLogoLabel}
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  logoDataUrl: DEFAULT_PORTAL_SETTINGS.logoDataUrl,
                }))
              }
              className="text-xs font-semibold text-[#B45309] hover:underline"
            >
              {strings.resetDefaultButton}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <SafeImage
              src={resolvePortalCrest(draft.logoDataUrl)}
              alt="Portal Logo Preview"
              className="h-20 w-20 shrink-0 rounded-full border-2 border-[#F59E0B] object-cover"
            />
            <div className="flex-1 space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors">
                <Upload className="h-3.5 w-3.5" />
                <span>{strings.uploadImageButton}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoFile}
                  data-testid="admin_logo_file_input"
                  className="hidden"
                />
              </label>
              <input
                type="text"
                value={draft.logoDataUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, logoDataUrl: e.target.value }))
                }
                placeholder={strings.imageUrlPlaceholder}
                className={fieldCls}
              />
            </div>
          </div>
        </div>

        {/* Hero Banner Image Editor */}
        <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#064E3B]">
              {strings.portalHeroLabel}
            </span>
            <button
              type="button"
              onClick={() =>
                setDraft((prev) => ({
                  ...prev,
                  heroImageDataUrl: DEFAULT_PORTAL_SETTINGS.heroImageDataUrl,
                }))
              }
              className="text-xs font-semibold text-[#B45309] hover:underline"
            >
              {strings.resetDefaultButton}
            </button>
          </div>

          <SafeImage
            src={resolveHeroBackdrop(draft.heroImageDataUrl)}
            alt="Hero Banner Preview"
            className="h-28 w-full rounded-xl border border-[#E5E0D5] object-cover"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors shrink-0">
              <Upload className="h-3.5 w-3.5" />
              <span>{strings.uploadImageButton}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleHeroFile}
                data-testid="admin_hero_file_input"
                className="hidden"
              />
            </label>
            <input
              type="text"
              value={draft.heroImageDataUrl}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  heroImageDataUrl: e.target.value,
                }))
              }
              placeholder={strings.imageUrlPlaceholder}
              className="flex-1 min-w-[180px] rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* Portal Titles & Badges */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-3">
        <div>
          <label className={lblCls}>{strings.brandWordmarkLabel}</label>
          <input
            type="text"
            value={draft.brandWordmark}
            onChange={(e) =>
              setDraft((prev) => ({ ...prev, brandWordmark: e.target.value }))
            }
            data-testid="admin_brand_wordmark_input"
            className={fieldCls}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={lblCls}>{strings.universityNameEnLabel}</label>
            <input
              type="text"
              value={draft.universityNameEn}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  universityNameEn: e.target.value,
                }))
              }
              className={fieldCls}
            />
          </div>
          <div>
            <label className={lblCls}>{strings.universityNameTaLabel}</label>
            <input
              type="text"
              value={draft.universityNameTa}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  universityNameTa: e.target.value,
                }))
              }
              className={fieldCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={lblCls}>{strings.facultyNameEnLabel}</label>
            <input
              type="text"
              value={draft.facultyNameEn}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, facultyNameEn: e.target.value }))
              }
              className={fieldCls}
            />
          </div>
          <div>
            <label className={lblCls}>{strings.facultyNameTaLabel}</label>
            <input
              type="text"
              value={draft.facultyNameTa}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, facultyNameTa: e.target.value }))
              }
              className={fieldCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className={lblCls}>{strings.batchBadgeEnLabel}</label>
            <input
              type="text"
              value={draft.batchBadgeEn}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, batchBadgeEn: e.target.value }))
              }
              className={fieldCls}
            />
          </div>
          <div>
            <label className={lblCls}>{strings.batchBadgeTaLabel}</label>
            <input
              type="text"
              value={draft.batchBadgeTa}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, batchBadgeTa: e.target.value }))
              }
              className={fieldCls}
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="button"
            onClick={() => onSave(draft)}
            data-testid="admin_branding_save_btn"
            className="rounded-xl bg-[#064E3B] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
          >
            {strings.saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
