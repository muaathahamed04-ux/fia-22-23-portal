import React, { useMemo, useState } from 'react';
import {
  Calculator,
  CalendarOff,
  CheckSquare,
  Clock,
  Contact,
  GraduationCap,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  ShieldCheck,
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
    portalSettings,
    currentStudent,
    selectedDepartment,
    selectedDegreeType,
    selectedTrackId,
    alerts,
    officialTimetable,
    myPersonalTimetable,
    selectDepartment,
    selectDegreeType,
    selectTrack,
    saveTimetableSlot,
    deleteTimetableSlot,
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
    <div className="space-y-6">
      {/* 1. Executive Hero Card */}
      <section className="relative h-48 sm:h-52 w-full overflow-hidden rounded-2xl shadow-sm">
        <SafeImage
          src={portalSettings.heroImageDataUrl}
          alt={
            language === 'ta'
              ? portalSettings.universityNameTa
              : portalSettings.universityNameEn
          }
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#022C22]/95 via-[#064E3B]/82 to-[#064E3B]/45 p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center rounded-full border border-[#F59E0B]/70 bg-[#F59E0B]/20 px-3 py-1 text-xs font-bold text-[#FDE68A]">
              {currentStudent
                ? `${currentStudent.name} • ${currentStudent.regNo}`
                : language === 'ta'
                  ? portalSettings.batchBadgeTa
                  : portalSettings.batchBadgeEn}
            </span>
          </div>

          <div className="space-y-1 max-w-2xl">
            <p className="text-xs font-semibold text-[#FDE68A] truncate">
              {language === 'ta'
                ? portalSettings.universityNameTa
                : portalSettings.universityNameEn}
            </p>
            <h1
              className="text-xl sm:text-2xl font-bold text-white leading-snug"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {language === 'ta'
                ? portalSettings.facultyNameTa
                : portalSettings.facultyNameEn}
            </h1>
          </div>

          <div className="flex items-center gap-2 text-xs text-white/90">
            <GraduationCap className="h-4 w-4 shrink-0 text-[#F59E0B]" />
            <span className="truncate">
              {strings.selectedTrackLabel}: {activeTrackLabel}
            </span>
          </div>
        </div>
      </section>

      {/* 2. Executive Quick Services Strip */}
      <section className="space-y-2.5">
        <h2 className="text-sm font-semibold text-[#111827]">
          {strings.quickServicesTitle}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <QuickServiceTile
            title={strings.gpaCalculatorShort}
            icon={Calculator}
            accentClass="bg-[#047857]/12 text-[#047857]"
            testId="quick_gpa_btn"
            onClick={() => openSecondary('UTILITIES')}
          />
          <QuickServiceTile
            title={strings.attendanceShort}
            icon={CheckSquare}
            accentClass="bg-[#D97706]/12 text-[#D97706]"
            testId="quick_attendance_btn"
            onClick={() => openSecondary('UTILITIES')}
          />
          <QuickServiceTile
            title={strings.directoryShort}
            icon={Contact}
            accentClass="bg-[#065F46]/12 text-[#065F46]"
            testId="quick_directory_btn"
            onClick={() => openSecondary('UTILITIES')}
          />
          <QuickServiceTile
            title={strings.adminShort}
            icon={ShieldCheck}
            accentClass="bg-[#B45309]/12 text-[#B45309]"
            testId="quick_admin_btn"
            onClick={() => openSecondary('ADMIN_PANEL')}
          />
        </div>
      </section>

      {/* 3. Pinned Alerts & Urgent Updates */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Megaphone className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-base font-bold text-[#111827]">
            {strings.pinnedAlertsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alerts.map((alert) => {
            const isUrgent = alert.isUrgent;
            return (
              <div
                key={alert.id}
                className={`rounded-2xl border p-4 shadow-xs space-y-2 ${
                  isUrgent
                    ? 'border-[#F59E0B]/65 bg-[#022C22] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#111827]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      isUrgent
                        ? 'bg-[#F59E0B] text-[#022C22]'
                        : 'bg-[#D1FAE5] text-[#064E3B]'
                    }`}
                  >
                    {isUrgent ? strings.urgentTag : strings.noticeTag}
                  </span>
                  <span
                    className={`font-mono text-[11px] ${
                      isUrgent ? 'text-[#FDE68A]' : 'text-[#6B7280]'
                    }`}
                  >
                    {alert.timestampLabel}
                  </span>
                </div>
                <h3 className="text-sm font-bold leading-snug">
                  {language === 'ta' ? alert.titleTa : alert.titleEn}
                </h3>
                <p
                  className={`text-xs leading-relaxed ${
                    isUrgent ? 'text-white/88' : 'text-[#4B5563]'
                  }`}
                >
                  {language === 'ta' ? alert.messageTa : alert.messageEn}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Department & Track Filter */}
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

      {/* 5. Today's Smart Timetable */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#047857]" />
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
            {displayedSlots.map((entry) => {
              const track = getTrackById(entry.trackId);
              const isZoom = entry.hallOrZoom.toLowerCase().includes('zoom');
              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs"
                >
                  {/* Time Accent Column */}
                  <div
                    className={`shrink-0 rounded-xl border px-2.5 py-2 text-center font-mono text-[11px] tabular-nums ${
                      entry.isPersonal
                        ? 'border-[#F59E0B]/50 bg-[#FEF3C7] text-[#B45309]'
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
                        <span className="rounded-full bg-[#FEF3C7] px-2 py-0.5 font-mono text-[10.5px] font-semibold text-[#B45309]">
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
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#047857] hover:bg-[#ECFDF5] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTimetableSlot(entry.id)}
                            aria-label={strings.deleteSlot}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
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

const QuickServiceTile: React.FC<{
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  testId: string;
  onClick: () => void;
}> = ({ title, icon: Icon, accentClass, testId, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    data-testid={testId}
    className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E5E0D5] bg-white px-3 py-3.5 shadow-xs hover:border-[#047857]/40 hover:bg-[#FAF9F6] transition-colors"
  >
    <span
      className={`inline-flex h-9 w-9 items-center justify-center rounded-full ${accentClass}`}
    >
      <Icon className="h-5 w-5" />
    </span>
    <span className="truncate max-w-full text-xs font-semibold text-[#111827]">
      {title}
    </span>
  </button>
);

const TimetableSlotDialog: React.FC<{
  initial: TimetableEntry | null;
  defaultTrackId: AcademicTrackId;
  onClose: () => void;
  onSave: (entry: Omit<TimetableEntry, 'id'> & { id?: number }) => void;
}> = ({ initial, defaultTrackId, onClose, onSave }) => {
  const { language, strings } = useFia();
  const [code, setCode] = useState(initial?.subjectCode ?? 'STUDY-01');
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
          {strings.subjectNameLabel}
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
