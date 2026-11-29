import React, { useMemo, useState } from 'react';
import { ArrowLeft, Plus, Search, Trash2 } from 'lucide-react';
import { TrackBadge } from '../components/CommonComponents';
import { Modal } from '../components/Modal';
import { useFia } from '../store/FiaContext';
import { getTrackById } from '../types/models';

const GRADES = ['A+', 'A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'C-', 'D+', 'D', 'E'];

export const UtilitiesScreen: React.FC = () => {
  const {
    language,
    strings,
    calculatedGpa,
    totalGpaCredits,
    myGpaCourses,
    myAttendanceCourses,
    directory,
    closeSecondary,
    addGpaCourse,
    updateGpaCourseGrade,
    deleteGpaCourse,
    recordAttendance,
  } = useFia();

  const [activeTab, setActiveTab] = useState<'gpa' | 'attendance' | 'directory'>('gpa');
  const [showAddGpaDialog, setShowAddGpaDialog] = useState(false);
  const [directoryQuery, setDirectoryQuery] = useState('');

  const filteredDirectory = useMemo(() => {
    const q = directoryQuery.trim().toLowerCase();
    if (!q) return directory;
    return directory.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.regNo.toLowerCase().includes(q) ||
        s.hometown.toLowerCase().includes(q)
    );
  }, [directory, directoryQuery]);

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      {/* Sub-screen Top Bar */}
      <header className="sticky top-0 z-30 bg-[#064E3B] text-white shadow-sm">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <button
            type="button"
            onClick={closeSecondary}
            data-testid="utilities_back_btn"
            aria-label={strings.closeLabel}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl hover:bg-white/10 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-bold">{strings.utilitiesTitle}</h1>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-5 sm:px-6 space-y-5">
        {/* Segmented Tabs */}
        <div className="grid grid-cols-3 rounded-xl border border-[#E5E0D5] bg-white p-1">
          {(
            [
              ['gpa', strings.gpaCalculatorShort],
              ['attendance', strings.attendanceShort],
              ['directory', strings.directoryShort],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`rounded-lg py-2 px-2 text-xs sm:text-sm font-semibold truncate transition-colors ${
                activeTab === id
                  ? 'bg-[#064E3B] text-white'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab 0: GPA Calculator */}
        {activeTab === 'gpa' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-br from-[#022C22] to-[#065F46] p-5 text-white">
              <div>
                <div className="text-xs text-[#FDE68A]">{strings.currentGpaLabel}</div>
                <div
                  data-testid="calculated_gpa_value"
                  className="font-mono text-3xl font-bold tabular-nums"
                >
                  {calculatedGpa.toFixed(2)}
                </div>
                <div className="font-mono text-xs text-[#D1FAE5]">
                  {strings.totalCreditsLabel}: {totalGpaCredits}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAddGpaDialog(true)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-4 py-2.5 text-xs font-bold text-[#022C22] hover:bg-[#FDE68A] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>{strings.addCourseButton}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {myGpaCourses.map((course) => (
                <div
                  key={course.id}
                  className="rounded-2xl border border-[#E5E0D5] bg-white p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-mono text-[11px] font-semibold text-[#B45309]">
                        {course.courseCode} • {course.credits} {strings.creditsLabel}
                      </div>
                      <div className="text-sm font-bold text-[#111827]">
                        {course.courseTitle}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteGpaCourse(course.id)}
                      aria-label={strings.deleteSlot}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {GRADES.map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => updateGpaCourseGrade(course, g)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                          course.gradeLetter === g
                            ? 'border-[#064E3B] bg-[#064E3B] text-white'
                            : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563] hover:bg-[#F3F1EC]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tab 1: Attendance Tracker */}
        {activeTab === 'attendance' && (
          <div className="space-y-4">
            <div>
              <h2 className="text-base font-bold text-[#111827]">
                {strings.attendanceTitle}
              </h2>
              <p className="text-xs text-[#4B5563]">{strings.attendanceSubtitle}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {myAttendanceCourses.map((course) => {
                const pct =
                  course.totalClasses === 0
                    ? 0
                    : Math.round((course.attendedClasses * 100) / course.totalClasses);
                const eligible = pct >= 80;
                return (
                  <div
                    key={course.id}
                    className={`rounded-2xl border bg-white p-4 space-y-3 ${
                      eligible ? 'border-[#D1FAE5]' : 'border-[#F59E0B]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-mono text-[11px] font-semibold text-[#B45309]">
                          {course.courseCode}
                        </div>
                        <div className="text-sm font-bold text-[#111827]">
                          {language === 'ta'
                            ? course.courseTitleTa
                            : course.courseTitleEn}
                        </div>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-bold tabular-nums ${
                          eligible
                            ? 'bg-[#DCFCE7] text-[#15803D]'
                            : 'bg-[#FEF3C7] text-[#B45309]'
                        }`}
                      >
                        {pct}% •{' '}
                        {eligible ? strings.eligibleLabel : strings.belowTargetLabel}
                      </span>
                    </div>

                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#F3F1EC]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          eligible ? 'bg-[#047857]' : 'bg-[#D97706]'
                        }`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#111827]">
                        {course.attendedClasses} / {course.totalClasses}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => recordAttendance(course, false)}
                          className="rounded-xl border border-[#B91C1C]/35 px-3 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                        >
                          {strings.missedButton}
                        </button>
                        <button
                          type="button"
                          onClick={() => recordAttendance(course, true)}
                          className="rounded-xl bg-[#064E3B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#047857] transition-colors"
                        >
                          {strings.attendedButton}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Batch Directory */}
        {activeTab === 'directory' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4B5563]" />
              <input
                type="text"
                value={directoryQuery}
                onChange={(e) => setDirectoryQuery(e.target.value)}
                placeholder={strings.searchDirectoryHint}
                className="w-full rounded-2xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-4 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredDirectory.map((student) => {
                const track = getTrackById(student.trackId);
                const initials =
                  student.name.split('.').pop()?.trim().slice(0, 2).toUpperCase() ||
                  'ST';
                return (
                  <div
                    key={student.regNo}
                    className="flex items-center gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-3.5"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D1FAE5] text-xs font-bold text-[#064E3B]">
                      {initials}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="truncate text-sm font-bold text-[#111827]">
                        {student.name}
                      </div>
                      <div className="truncate font-mono text-xs text-[#4B5563]">
                        {student.regNo} • {student.hometown} • {student.phone}
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <TrackBadge track={track} language={language} />
                        <span className="rounded-full bg-[#FFFBEB] px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-[#B45309]">
                          {language === 'ta'
                            ? student.roleBadgeTa
                            : student.roleBadgeEn}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </main>

      {showAddGpaDialog && (
        <AddGpaCourseDialog
          onClose={() => setShowAddGpaDialog(false)}
          onSave={(code, title, credits, grade) => {
            addGpaCourse(code, title, credits, grade);
            setShowAddGpaDialog(false);
          }}
        />
      )}
    </div>
  );
};

const AddGpaCourseDialog: React.FC<{
  onClose: () => void;
  onSave: (code: string, title: string, credits: number, grade: string) => void;
}> = ({ onClose, onSave }) => {
  const { strings } = useFia();
  const [code, setCode] = useState('ISC 22073');
  const [title, setTitle] = useState('');
  const [credits, setCredits] = useState('3');
  const [grade, setGrade] = useState('A');

  const handleSave = () => {
    if (!title.trim()) return;
    onSave(
      code.trim() || 'ISC 22073',
      title.trim(),
      Number.parseInt(credits, 10) || 3,
      grade.trim() || 'A'
    );
  };

  return (
    <Modal
      title={strings.addCourseButton}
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
          {strings.courseNameHint}
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.creditsLabel}
          </label>
          <input
            type="text"
            inputMode="numeric"
            value={credits}
            onChange={(e) => setCredits(e.target.value.replace(/\D/g, ''))}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 font-mono text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.gradeLabel}
          </label>
          <input
            type="text"
            value={grade}
            onChange={(e) => setGrade(e.target.value.toUpperCase())}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 font-mono text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
      </div>
    </Modal>
  );
};
