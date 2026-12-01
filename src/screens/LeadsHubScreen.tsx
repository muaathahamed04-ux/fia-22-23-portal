import React, { useMemo, useState } from 'react';
import { BadgeCheck, Lightbulb } from 'lucide-react';
import { SafeImage, TrackBadge } from '../components/CommonComponents';
import { useFia } from '../store/FiaContext';
import {
  type AcademicTrackId,
  DEGREE_TYPES,
  DEPARTMENTS,
  type DegreeTypeId,
  type DepartmentId,
  getDegreeTypeTitle,
  getDepartmentTitle,
  getTrackById,
  getTrackTitle,
  getTracksForDepartmentAndDegree,
} from '../types/models';

export const LeadsHubScreen: React.FC = () => {
  const {
    language,
    strings,
    selectedDepartment,
    selectedDegreeType,
    selectedTrackId,
    leads,
    directory,
    trackUpdates,
    selectTrack,
  } = useFia();

  const [localDept, setLocalDept] = useState<DepartmentId>(
    selectedDepartment ?? 'ISLAMIC_STUDIES'
  );
  const [localDegree, setLocalDegree] = useState<DegreeTypeId>(
    selectedDegreeType ?? 'GENERAL'
  );
  const [localTrackId, setLocalTrackId] = useState<AcademicTrackId>(() => {
    if (selectedTrackId) {
      const tr = getTrackById(selectedTrackId);
      if (
        tr.department === (selectedDepartment ?? 'ISLAMIC_STUDIES') &&
        tr.degreeType === (selectedDegreeType ?? 'GENERAL')
      ) {
        return tr.id;
      }
    }
    return getTracksForDepartmentAndDegree(
      selectedDepartment ?? 'ISLAMIC_STUDIES',
      selectedDegreeType ?? 'GENERAL'
    )[0].id;
  });

  const activeTrack = getTrackById(localTrackId);

  const trackLeads = useMemo(
    () => leads.filter((l) => l.trackId === activeTrack.id),
    [leads, activeTrack.id]
  );

  const updates = useMemo(
    () => trackUpdates.filter((u) => u.trackId === activeTrack.id),
    [trackUpdates, activeTrack.id]
  );

  const handleSelectDept = (dept: DepartmentId) => {
    setLocalDept(dept);
    const next = getTracksForDepartmentAndDegree(dept, localDegree)[0];
    setLocalTrackId(next.id);
    selectTrack(next.id);
  };

  const handleSelectDegree = (degree: DegreeTypeId) => {
    setLocalDegree(degree);
    const next = getTracksForDepartmentAndDegree(localDept, degree)[0];
    setLocalTrackId(next.id);
    selectTrack(next.id);
  };

  const handleSelectSpecialTrack = (trackId: AcademicTrackId) => {
    setLocalTrackId(trackId);
    selectTrack(trackId);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1
          className="text-2xl font-bold text-[#111827]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {strings.leadsHubTitle}
        </h1>
        <p className="text-sm text-[#4B5563]">{strings.leadsHubSubtitle}</p>
      </div>

      {/* Selector Card */}
      <div className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs space-y-3.5">
        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#064E3B]">
            {strings.departmentLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {DEPARTMENTS.map((dept) => (
              <button
                key={dept.id}
                type="button"
                onClick={() => handleSelectDept(dept.id)}
                data-testid={`leads_dept_${dept.shortCode.toLowerCase()}`}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  localDept === dept.id
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563] hover:bg-[#F3F1EC]'
                }`}
              >
                {getDepartmentTitle(dept.id, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-bold text-[#064E3B]">
            {strings.degreeTypeLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {DEGREE_TYPES.map((deg) => (
              <button
                key={deg.id}
                type="button"
                onClick={() => handleSelectDegree(deg.id)}
                data-testid={`leads_degree_${deg.id.toLowerCase()}`}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  localDegree === deg.id
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563] hover:bg-[#F3F1EC]'
                }`}
              >
                {getDegreeTypeTitle(deg.id, language)}
              </button>
            ))}
          </div>
        </div>

        {localDegree === 'SPECIAL' && (
          <div className="space-y-2 pt-1">
            <div className="text-xs font-bold text-[#B45309]">
              {strings.specialTrackLabel}
            </div>
            <div className="grid grid-cols-1 gap-2">
              {getTracksForDepartmentAndDegree(localDept, 'SPECIAL').map((tr) => {
                const isSelected = activeTrack.id === tr.id;
                return (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => handleSelectSpecialTrack(tr.id)}
                    data-testid={`leads_track_${tr.code.toLowerCase()}`}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      isSelected
                        ? 'border-[#D97706] bg-[#FEF3C7]'
                        : 'border-transparent bg-[#F3F1EC] hover:bg-[#EDEAE2]'
                    }`}
                  >
                    <span
                      className={`text-sm ${
                        isSelected
                          ? 'font-bold text-[#B45309]'
                          : 'font-medium text-[#111827]'
                      }`}
                    >
                      {getTrackTitle(tr, language)}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] font-semibold text-[#047857]">
                      {strings.threeLeadsBadge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Appointed 3 Leads */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#111827]">
            {strings.appointedLeadsTitle}
          </h2>
          <TrackBadge track={activeTrack} language={language} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {trackLeads.map((lead) => {
            const initials =
              lead.name.split('.').pop()?.trim().slice(0, 2).toUpperCase() || 'LD';
            const studentProfile = directory.find(
              (d) => d.regNo.toUpperCase() === lead.regNo.toUpperCase()
            );
            return (
              <div
                key={lead.id}
                className="flex items-center gap-3 rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs"
              >
                {studentProfile?.photoDataUrl?.trim() ? (
                  <SafeImage
                    src={studentProfile.photoDataUrl}
                    alt={lead.name}
                    fallbackText={initials}
                    className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-[#E9B44C]/70"
                  />
                ) : (
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#064E3B] text-sm font-bold text-[#FDE68A]">
                    {initials}
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold text-[#111827]">
                      {lead.name}
                    </span>
                    <BadgeCheck className="h-4 w-4 shrink-0 text-[#D97706]" />
                  </div>
                  <div className="text-xs font-semibold text-[#047857]">
                    {language === 'ta' ? lead.roleTa : lead.roleEn}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 font-mono text-[11px] text-[#4B5563]">
                    <span>{lead.regNo}</span>
                    <span>•</span>
                    <span>{lead.phone}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Key Updates & Track Guidelines */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <Lightbulb className="h-5 w-5 text-[#D97706]" />
          <h2 className="text-base font-bold text-[#111827]">
            {strings.leadUpdatesTitle}
          </h2>
        </div>

        {updates.length === 0 ? (
          <div className="rounded-2xl border border-[#E5E0D5] bg-[#F3F1EC] p-5 text-sm text-[#4B5563]">
            {strings.noUpdatesForTrack}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {updates.map((upd) => (
              <div
                key={upd.id}
                className={`rounded-2xl border p-4 space-y-2 ${
                  upd.isImportant
                    ? 'border-[#F59E0B]/60 bg-[#FFFBEB]'
                    : 'border-[#E5E0D5] bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10.5px] font-bold ${
                      upd.isImportant
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#D1FAE5] text-[#064E3B]'
                    }`}
                  >
                    {upd.dateLabel}
                  </span>
                  <span className="text-xs text-[#4B5563]">
                    {strings.postedByLabel}: {upd.authorLeadName}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#111827]">
                  {language === 'ta' ? upd.titleTa : upd.titleEn}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563]">
                  {language === 'ta' ? upd.bodyTa : upd.bodyEn}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
