import React, { useState } from 'react';
import {
  ArrowLeft,
  Lock,
  LockOpen,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { PRIMARY_ADMIN_EMAIL } from '../data/seedData';
import { useFia } from '../store/FiaContext';
import {
  type BaithulMaalTransaction,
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
    currentStudent,
    isAdminUnlocked,
    isCurrentStudentAdmin,
    adminEmails,
    alerts,
    officialTimetable,
    leads,
    trackUpdates,
    sharedNotes,
    transactions,
    adminAllStudentDues,
    candidates,
    committeeMembers,
    directory,
    isVotingOpen,
    resultsReleaseTimeMillis,
    isResultsPubliclyReleased,
    closeSecondary,
    unlockAdmin,
    unlockWithCurrentStudentAdmin,
    lockAdmin,
    addAdminEmail,
    removeAdminEmail,
    saveAlert,
    deleteAlert,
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
    showFeedback,
  } = useFia();

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [adminTab, setAdminTab] = useState(0);

  // Dialog states
  const [editingAlert, setEditingAlert] = useState<PinnedAlert | null>(null);
  const [showAlertDialog, setShowAlertDialog] = useState(false);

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

  const tabLabels = [
    strings.adminTabTimetableAlerts,
    strings.adminTabLeadUpdates,
    strings.adminTabNotes,
    strings.adminTabBaithulMaal,
    strings.adminTabElection,
    strings.adminTabStudents,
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

            <div>
              <span className="inline-block rounded-full bg-[#FEF3C7] px-3 py-1 font-mono text-xs font-bold text-[#B45309]">
                {strings.adminEmailHint}
              </span>
            </div>

            {isCurrentStudentAdmin && currentStudent?.email && (
              <div className="rounded-xl border border-[#047857]/40 bg-[#ECFDF5] p-3 text-left space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#064E3B]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857]" />
                  <span>
                    {strings.authorizedAdminUnlockBanner}{' '}
                    <span className="font-mono font-bold">{currentStudent.email}</span>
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
        </main>
      ) : (
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 space-y-5">
          {/* 6 Management Tabs */}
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
                      badge={alert.isUrgent ? strings.urgentTag : strings.noticeTag}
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

          {/* TAB 5: STUDENT ACCOUNTS & ADMIN ACCESS MANAGEMENT */}
          {adminTab === 5 && (
            <div className="space-y-6">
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
                    const isPrimary = email.toLowerCase() === PRIMARY_ADMIN_EMAIL;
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
  onEdit: () => void;
  onDelete: () => void;
}> = ({ title, subtitle, badge, onEdit, onDelete }) => (
  <div className="flex items-center gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3.5">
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
