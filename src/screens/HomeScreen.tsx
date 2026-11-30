import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  Calculator,
  CalendarOff,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  Trash2,
  User,
  Video,
} from 'lucide-react';
import {
  DepartmentTrackFilterCard,
  SafeImage,
  TrackBadge,
  getAllTracksCount,
} from '../components/CommonComponents';
import { Modal } from '../components/Modal';
import { useFia } from '../store/FiaContext';
import {
  type AcademicTrackId,
  type TimetableEntry,
  getDepartmentTitle,
  getTrackById,
  getTrackTitle,
} from '../types/models';

export const HomeScreen: React.FC = () => {
  const {
    language,
    strings,
    authUser,
    portalSettings,
    currentStudent,
    selectedDepartment,
    selectedDegreeType,
    selectedTrackId,
    alerts,
    polls,
    pollVotes,
    calculatedGpa,
    totalGpaCredits,
    officialTimetable,
    myPersonalTimetable,
    selectDepartment,
    selectDegreeType,
    selectTrack,
    saveTimetableSlot,
    deleteTimetableSlot,
    castPollVote,
    openSecondary,
  } = useFia();

  const [timetableTab, setTimetableTab] = useState<'official' | 'personal'>('official');
  const [showSlotDialog, setShowSlotDialog] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null);

  const officialClasses = useMemo(() => {
    return officialTimetable.filter((entry) => {
      const track = getTrackById(entry.trackId);
      const deptMatch =
        selectedDepartment === null || track.department === selectedDepartment;
      const degreeMatch =
        selectedDegreeType === null || track.degreeType === selectedDegreeType;
      const trackMatch = selectedTrackId === null || track.id === selectedTrackId;
      return deptMatch && degreeMatch && trackMatch;
    });
  }, [officialTimetable, selectedDepartment, selectedDegreeType, selectedTrackId]);

  const activeTrackLabel = useMemo(() => {
    if (selectedTrackId) return getTrackTitle(getTrackById(selectedTrackId), language);
    if (selectedDepartment) return getDepartmentTitle(selectedDepartment, language);
    return `${strings.allLabel} (${getAllTracksCount()} Tracks)`;
  }, [selectedTrackId, selectedDepartment, language, strings.allLabel]);

  const displayedSlots =
    timetableTab === 'official' ? officialClasses : myPersonalTimetable;

  return (
    <div className="space-y-7">
      {/* 1. FIRST AT TOP: Premium Institutional University, Faculty & Student Identity Banner */}
      <section
        data-testid="home_hero_banner"
        className="relative overflow-hidden rounded-3xl border border-[#F59E0B]/30 bg-[#022C22] shadow-md"
      >
        <SafeImage
          src={portalSettings.heroImageDataUrl}
          alt={
            language === 'ta'
              ? portalSettings.universityNameTa
              : portalSettings.universityNameEn
          }
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-[#022C22]/96 via-[#064E3B]/86 to-[#022C22]/78" />

        <div className="relative p-5 sm:p-7 space-y-5">
          {/* Top Editorial University Line + Crest */}
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold tracking-wide text-[#FDE68A]">
                <span>
                  {language === 'ta'
                    ? portalSettings.universityNameTa
                    : portalSettings.universityNameEn}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {language === 'ta'
                    ? portalSettings.batchBadgeTa
                    : portalSettings.batchBadgeEn}
                </span>
              </div>

              <h1
                className="text-2xl sm:text-3xl font-bold text-white leading-tight text-balance max-w-3xl"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {language === 'ta'
                  ? portalSettings.facultyNameTa
                  : portalSettings.facultyNameEn}
              </h1>
            </div>

            <SafeImage
              src={portalSettings.logoDataUrl}
              alt={portalSettings.brandWordmark}
              fallbackText="FIA"
              className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-full border-2 border-[#F59E0B]/80 object-cover shadow-sm"
            />
          </div>

          {/* Student Name, Registration Number & Selected Track Inset Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-2xl border border-white/15 bg-black/25 px-4 py-3 backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#F59E0B]/20 text-[#FDE68A]">
                <User className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold text-white">
                  {currentStudent ? currentStudent.name : portalSettings.brandWordmark}
                </div>
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#FDE68A] font-mono tabular-nums">
                  <span>{currentStudent ? currentStudent.regNo : 'FIA 22/23'}</span>
                  {currentStudent?.hometown && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-sans text-white/80">
                        {currentStudent.hometown}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 border-t border-white/10 pt-2 sm:border-t-0 sm:border-l sm:pl-4 sm:pt-0 text-xs text-white/90 min-w-0">
              <GraduationCap className="h-4 w-4 shrink-0 text-[#F59E0B]" />
              <span className="truncate">
                {strings.selectedTrackLabel}:{' '}
                <strong className="font-semibold text-white">{activeTrackLabel}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Pinned Alerts & Urgent Updates (right below the Hero Banner, with optional photos) */}
      {alerts.length > 0 && (
        <section className="space-y-3.5" data-testid="home_announcements_section">
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E0D5] pb-2.5">
            <div className="flex items-center gap-2">
              <Megaphone className="h-4 w-4 text-[#D97706]" />
              <h2 className="text-base font-bold text-[#111827]">
                {strings.pinnedAlertsTitle}
              </h2>
            </div>
            <span className="text-xs font-medium text-[#6B7280] tabular-nums">
              {alerts.length}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {alerts.map((alert) => {
              const isUrgent = alert.isUrgent;
              const titleText = language === 'ta' ? alert.titleTa : alert.titleEn;
              return (
                <article
                  key={alert.id}
                  className={`overflow-hidden rounded-2xl border flex flex-col transition-colors ${
                    isUrgent
                      ? 'border-[#064E3B] bg-[#022C22] text-white'
                      : 'border-[#E5E0D5] bg-white text-[#111827]'
                  }`}
                >
                  {alert.imageDataUrl && (
                    <SafeImage
                      src={alert.imageDataUrl}
                      alt={titleText}
                      className="h-48 sm:h-52 w-full object-cover border-b border-black/10"
                    />
                  )}
                  <div className="p-4 sm:p-5 space-y-2 flex-1">
                    <div
                      className={`flex items-center gap-2 text-xs font-semibold ${
                        isUrgent ? 'text-[#FDE68A]' : 'text-[#047857]'
                      }`}
                    >
                      <span>{isUrgent ? strings.urgentTag : strings.noticeTag}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`font-mono tabular-nums font-normal ${
                          isUrgent ? 'text-white/75' : 'text-[#6B7280]'
                        }`}
                      >
                        {alert.timestampLabel}
                      </span>
                    </div>

                    <h3
                      className={`text-base font-bold leading-snug ${
                        isUrgent ? 'text-white' : 'text-[#111827]'
                      }`}
                    >
                      {titleText}
                    </h3>

                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed whitespace-pre-line ${
                        isUrgent ? 'text-white/85' : 'text-[#4B5563]'
                      }`}
                    >
                      {language === 'ta' ? alert.messageTa : alert.messageEn}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Batch Polls (if Admin created polls) */}
      {polls.length > 0 && (
        <section className="space-y-3.5" data-testid="home_polls_section">
          <div className="flex items-center justify-between gap-3 border-b border-[#E5E0D5] pb-2.5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#047857]" />
              <h2 className="text-base font-bold text-[#111827]">
                {strings.pollsSectionTitle}
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {polls.map((poll) => {
              const votesForPoll = pollVotes.filter((v) => v.pollId === poll.id);
              const totalVotes = votesForPoll.length;
              const myVote = authUser
                ? votesForPoll.find((v) => v.voterUid === authUser.uid)
                : undefined;

              return (
                <div
                  key={poll.id}
                  data-testid={`home_poll_card_${poll.id}`}
                  className="rounded-2xl border border-[#E5E0D5] bg-white p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-bold ${
                        poll.isOpen ? 'text-[#047857]' : 'text-[#B91C1C]'
                      }`}
                    >
                      {poll.isOpen ? strings.pollOpenBadge : strings.pollClosedBadge}
                    </span>
                    <span className="font-mono text-[#6B7280] tabular-nums">
                      {totalVotes} {strings.totalPollVotesLabel}
                    </span>
                  </div>

                  <h3 className="text-sm sm:text-base font-bold text-[#111827] leading-snug">
                    {language === 'ta' ? poll.questionTa : poll.questionEn}
                  </h3>

                  <div className="space-y-2">
                    {poll.options.map((opt) => {
                      const optCount = votesForPoll.filter(
                        (v) => v.optionId === opt.id
                      ).length;
                      const pct =
                        totalVotes > 0 ? Math.round((optCount * 100) / totalVotes) : 0;
                      const isChosen = myVote?.optionId === opt.id;
                      const canVote = poll.isOpen && !myVote;

                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={!canVote}
                          onClick={() => castPollVote(poll.id, opt.id)}
                          data-testid={`poll_${poll.id}_opt_${opt.id}`}
                          className={`relative w-full overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            isChosen
                              ? 'border-[#064E3B] bg-[#ECFDF5]'
                              : canVote
                                ? 'border-[#E5E0D5] bg-[#FAF9F6] hover:border-[#047857]'
                                : 'border-[#E5E0D5] bg-[#FAF9F6]/70 cursor-default'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                              isChosen ? 'bg-[#047857]/18' : 'bg-[#064E3B]/8'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                              {isChosen && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                              )}
                              <span>{language === 'ta' ? opt.textTa : opt.textEn}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-[#064E3B]">
                              {pct}% ({optCount})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {myVote && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#047857]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{strings.pollVotedBadge}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. Standalone Executive GPA Calculator Card */}
      <section>
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E5E0D5] bg-white p-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#064E3B]">
              <Calculator className="h-6 w-6" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h2 className="text-base font-bold text-[#111827]">
                  {strings.gpaCalculatorShort}
                </h2>
                <span className="font-mono text-xs font-bold tabular-nums text-[#B45309]">
                  {calculatedGpa.toFixed(2)} GPA · {totalGpaCredits} {strings.creditsLabel}
                </span>
              </div>
              <p className="text-xs text-[#4B5563]">{strings.gpaHomeSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => openSecondary('UTILITIES')}
            data-testid="quick_gpa_btn"
            className="inline-flex items-center gap-2 rounded-xl bg-[#064E3B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#047857] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{strings.openGpaCalculatorBtn}</span>
            <ArrowRight className="h-4 w-4 text-[#FDE68A]" />
          </button>
        </div>
      </section>

      {/* 5. Department & Track Filter */}
      <DepartmentTrackFilterCard
        language={language}
        strings={strings}
        selectedDepartment={selectedDepartment}
        selectedDegreeType={selectedDegreeType}
        selectedTrackId={selectedTrackId}
        allowAll
        onSelectDepartment={selectDepartment}
        onSelectDegreeType={selectDegreeType}
        onSelectTrack={selectTrack}
      />

      {/* 6. Today's Smart Timetable */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E5E0D5] pb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#047857]" />
            <h2 className="text-base font-bold text-[#111827]">
              {strings.todaysTimetableTitle}
            </h2>
          </div>

          {timetableTab === 'personal' && (
            <button
              type="button"
              onClick={() => {
                setEditingSlot(null);
                setShowSlotDialog(true);
              }}
              data-testid="add_personal_slot_btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#FEF3C7] px-3.5 py-2 text-xs font-bold text-[#B45309] hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" />
              <span>{strings.addPersonalSlot}</span>
            </button>
          )}
        </div>

        {/* Segmented Control */}
        <div className="grid grid-cols-2 rounded-xl border border-[#E5E0D5] bg-white p-1">
          <button
            type="button"
            onClick={() => setTimetableTab('official')}
            data-testid="tab_official_timetable"
            className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
              timetableTab === 'official'
                ? 'bg-[#064E3B] text-white'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {strings.batchOfficialTab}
          </button>
          <button
            type="button"
            onClick={() => setTimetableTab('personal')}
            data-testid="tab_personal_timetable"
            className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
              timetableTab === 'personal'
                ? 'bg-[#064E3B] text-white'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {strings.myPersonalTab}
          </button>
        </div>

        {/* Timetable List */}
        {displayedSlots.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E5E0D5] bg-[#F3F1EC] p-8 text-center">
            <CalendarOff className="h-9 w-9 text-[#6B7280]" />
            <p className="text-sm text-[#4B5563]">
              {timetableTab === 'official'
                ? strings.noClassesMessage
                : strings.personalEmptyHint}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {displayedSlots.map((entry) => {
              const track = getTrackById(entry.trackId);
              const isZoom = entry.hallOrZoom.toLowerCase().includes('zoom');
              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#E5E0D5] bg-white p-4"
                >
                  <div
                    className={`shrink-0 rounded-xl border px-3 py-2 text-center font-mono text-[11px] tabular-nums ${
                      entry.isPersonal
                        ? 'border-[#F59E0B]/40 bg-[#FFFBEB] text-[#B45309]'
                        : 'border-[#D1FAE5] bg-[#ECFDF5] text-[#064E3B]'
                    }`}
                  >
                    <div className="font-bold">{entry.startTime}</div>
                    <div className="text-[#6B7280]">—</div>
                    <div className="text-[#4B5563]">{entry.endTime}</div>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-bold text-[#B45309]">
                        {entry.subjectCode}
                      </span>
                      {!entry.isPersonal ? (
                        <TrackBadge track={track} language={language} />
                      ) : (
                        <span className="font-mono text-[11px] font-semibold text-[#B45309]">
                          {entry.dayOfWeek}
                        </span>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-[#111827] leading-snug">
                      {language === 'ta'
                        ? entry.subjectTitleTa
                        : entry.subjectTitleEn}
                    </h3>

                    <div className="flex items-center gap-1.5 text-xs text-[#4B5563]">
                      <User className="h-3.5 w-3.5 shrink-0 text-[#6B7280]" />
                      <span className="truncate">{entry.lecturer}</span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#047857]">
                        {isZoom ? (
                          <Video className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <MapPin className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="truncate">{entry.hallOrZoom}</span>
                      </div>

                      {timetableTab === 'personal' && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlot(entry);
                              setShowSlotDialog(true);
                            }}
                            aria-label={strings.editSlot}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#047857] hover:bg-[#ECFDF5] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTimetableSlot(entry.id)}
                            aria-label={strings.deleteSlot}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {showSlotDialog && (
        <TimetableSlotDialog
          initial={editingSlot}
          defaultTrackId={selectedTrackId ?? 'IS_GENERAL'}
          onClose={() => setShowSlotDialog(false)}
          onSave={(entry) => {
            saveTimetableSlot(entry);
            setShowSlotDialog(false);
          }}
        />
      )}
    </div>
  );
};

const TimetableSlotDialog: React.FC<{
  initial: TimetableEntry | null;
  defaultTrackId: AcademicTrackId;
  onClose: () => void;
  onSave: (entry: Omit<TimetableEntry, 'id'> & { id?: number }) => void;
}> = ({ initial, defaultTrackId, onClose, onSave }) => {
  const { language, strings } = useFia();
  const [code, setCode] = useState(initial?.subjectCode ?? 'IBM 22013');
  const [title, setTitle] = useState(
    initial == null
      ? ''
      : language === 'ta'
        ? initial.subjectTitleTa
        : initial.subjectTitleEn
  );
  const [startTime, setStartTime] = useState(initial?.startTime ?? '05:00 PM');
  const [endTime, setEndTime] = useState(initial?.endTime ?? '06:30 PM');
  const [day, setDay] = useState(initial?.dayOfWeek ?? 'Today');
  const [lecturer, setLecturer] = useState(initial?.lecturer ?? 'Self Study');
  const [hall, setHall] = useState(initial?.hallOrZoom ?? 'Main Library');

  const handleSave = () => {
    if (!title.trim()) return;
    onSave({
      id: initial?.id,
      dayOfWeek: day.trim() || 'Today',
      startTime: startTime.trim() || '05:00 PM',
      endTime: endTime.trim() || '06:30 PM',
      subjectCode: code.trim() || 'STUDY',
      subjectTitleTa: title.trim(),
      subjectTitleEn: title.trim(),
      lecturer: lecturer.trim() || 'Self Study',
      hallOrZoom: hall.trim() || 'Study Desk',
      trackId: initial?.trackId ?? defaultTrackId,
      isPersonal: true,
      ownerRegNo: initial?.ownerRegNo ?? '',
    });
  };

  return (
    <Modal
      title={initial ? strings.editSlot : strings.addPersonalSlot}
      onClose={onClose}
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F3F1EC]"
          >
            {strings.cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleSave}
            data-testid="save_personal_slot_btn"
            className="rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
          >
            {strings.saveLabel}
          </button>
        </>
      }
    >
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.subjectCodeLabel}
        </label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.courseTitleLabel}
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="personal_slot_title_input"
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.startTimeLabel}
          </label>
          <input
            type="text"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.endTimeLabel}
          </label>
          <input
            type="text"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.dayOfWeekLabel}
        </label>
        <input
          type="text"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.hallOrZoomLabel}
        </label>
        <input
          type="text"
          value={hall}
          onChange={(e) => setHall(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.lecturerLabel}
        </label>
        <input
          type="text"
          value={lecturer}
          onChange={(e) => setLecturer(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
    </Modal>
  );
};
