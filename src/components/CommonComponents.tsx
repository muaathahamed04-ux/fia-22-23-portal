import React, { useEffect, useState } from 'react';
import {
  Calculator,
  FileText,
  Home,
  LogOut,
  ShieldCheck,
  SlidersHorizontal,
  Users,
  Vote,
  Wallet,
} from 'lucide-react';
import type { AppStrings } from '../i18n/appStrings';
import { resolvePortalCrest } from '../utils/portalMedia';
import { PWAInstallButton } from './PWAInstallButton';
import {
  ACADEMIC_TRACKS,
  type AcademicTrackId,
  type AcademicTrackMeta,
  type AppLanguage,
  type DegreeTypeId,
  DEGREE_TYPES,
  type DepartmentId,
  DEPARTMENTS,
  type MainTab,
  type PortalSettings,
  getDegreeTypeTitle,
  getDepartmentTitle,
  getTrackTitle,
  getTracksForDepartmentAndDegree,
} from '../types/models';

export const SafeImage: React.FC<{
  src: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}> = ({ src, alt, className = '', fallbackText }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#071929] to-[#123C59] text-[#FDE68A] font-semibold ${className}`}
        aria-label={alt}
      >
        <span className="text-xs tracking-wide">{fallbackText ?? 'FIA'}</span>
      </div>
    );
  }

  const resolvedSrc = src.startsWith('/')
    ? `${import.meta.env.BASE_URL}${src.slice(1)}`
    : src;

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};

export const LanguageTogglePill: React.FC<{
  language: AppLanguage;
  onToggle: () => void;
}> = ({ language, onToggle }) => {
  const tamilSelected = language === 'ta';
  return (
    <button
      type="button"
      onClick={onToggle}
      data-testid="language_toggle_button"
      aria-label="Toggle language"
      className="inline-flex h-9 shrink-0 items-center rounded-full border border-[#E9B44C]/55 bg-[#123C59] p-1 transition-colors hover:border-[#E9B44C] focus-visible:outline-2 focus-visible:outline-[#E9B44C]"
    >
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors ${
          tamilSelected
            ? 'bg-[#E9B44C] text-[#081C2E]'
            : 'text-white/85 hover:text-white'
        }`}
      >
        தமிழ்
      </span>
      <span
        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap transition-colors ${
          !tamilSelected
            ? 'bg-[#E9B44C] text-[#081C2E]'
            : 'text-white/85 hover:text-white'
        }`}
      >
        EN
      </span>
    </button>
  );
};

export const FiaTopHeader: React.FC<{
  language: AppLanguage;
  strings: AppStrings;
  portalSettings: PortalSettings;
  loggedInRegNo: string | null;
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  onToggleLanguage: () => void;
  onOpenUtilities: () => void;
  onOpenAdmin: () => void;
  onLogoutStudent: () => void;
  isGoogleAdmin: boolean;
  isAdminUnlocked: boolean;
}> = ({
  language,
  strings,
  portalSettings,
  loggedInRegNo,
  activeTab,
  onSelectTab,
  onToggleLanguage,
  onOpenUtilities,
  onOpenAdmin,
  onLogoutStudent,
  isGoogleAdmin,
  isAdminUnlocked,
}) => {
  const navItems: Array<{ id: MainTab; label: string }> = [
    { id: 'HOME', label: strings.navHome },
    { id: 'LEADS', label: strings.navLeads },
    { id: 'NOTES', label: strings.navNotes },
    { id: 'BAITHUL_MAAL', label: strings.navBaithulMaal },
    { id: 'ELECTION', label: strings.navElection },
  ];

  return (
    <header className="sticky top-0 z-30 w-full border-b border-white/10 bg-[#0B253A]/95 text-white backdrop-blur-md shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
        {/* Zone 1: Brand Emblem & Wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('HOME')}
          className="flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-2 focus-visible:outline-[#E9B44C] rounded-lg"
        >
          <SafeImage
            src={resolvePortalCrest(portalSettings.logoDataUrl)}
            alt={portalSettings.brandWordmark}
            fallbackText="FIA"
            className="h-9 w-9 shrink-0 rounded-full border-[1.5px] border-[#E9B44C] object-cover"
          />
          <div className="min-w-0">
            <div
              className="truncate text-base font-bold text-white leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {portalSettings.brandWordmark}
            </div>
            <div className="truncate font-mono text-[11px] text-[#FDE68A]">
              {loggedInRegNo ??
                (language === 'ta'
                  ? portalSettings.facultyNameTa
                  : portalSettings.facultyNameEn)}
            </div>
          </div>
        </button>

        {/* Zone 2: Desktop Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-1 lg:gap-2"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#123C59] text-[#FDE68A] border border-[#E9B44C]/45'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Install App, Language & Utility / Admin / Logout Actions */}
        <div className="flex shrink-0 items-center gap-1.5">
          <PWAInstallButton />
          <LanguageTogglePill language={language} onToggle={onToggleLanguage} />

          <button
            type="button"
            onClick={onOpenUtilities}
            title={strings.gpaCalculatorShort}
            aria-label={strings.gpaCalculatorShort}
            data-testid="header_utilities_button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#FDE68A] hover:bg-white/10 transition-colors"
          >
            <Calculator className="h-5 w-5" />
          </button>

          {isGoogleAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              title={strings.adminTitle}
              aria-label={strings.adminTitle}
              data-testid="header_admin_button"
              className={`inline-flex h-10 w-10 items-center justify-center rounded-lg hover:bg-white/10 transition-colors ${
                isAdminUnlocked ? 'text-[#E9B44C]' : 'text-white/85'
              }`}
            >
              <ShieldCheck className="h-5 w-5" />
            </button>
          )}

          {loggedInRegNo && (
            <button
              type="button"
              onClick={onLogoutStudent}
              title={strings.signOutLabel}
              aria-label={strings.signOutLabel}
              data-testid="header_logout_button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-white/85 hover:bg-white/10 transition-colors"
            >
              <LogOut className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};

export const FiaBottomBar: React.FC<{
  activeTab: MainTab;
  strings: AppStrings;
  onSelectTab: (tab: MainTab) => void;
}> = ({ activeTab, strings, onSelectTab }) => {
  const items: Array<{
    tab: MainTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { tab: 'HOME', label: strings.navHome, icon: Home },
    { tab: 'LEADS', label: strings.navLeads, icon: Users },
    { tab: 'NOTES', label: strings.navNotes, icon: FileText },
    { tab: 'BAITHUL_MAAL', label: strings.navBaithulMaal, icon: Wallet },
    { tab: 'ELECTION', label: strings.navElection, icon: Vote },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#E4E0D5] bg-white/95 backdrop-blur-md md:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5">
        {items.map(({ tab, label, icon: Icon }) => {
          const selected = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => onSelectTab(tab)}
              data-testid={`nav_tab_${tab.toLowerCase()}`}
              className="flex min-h-[56px] flex-col items-center justify-center gap-1 py-1.5 px-1 transition-colors"
            >
              <span
                className={`inline-flex items-center justify-center rounded-xl px-3 py-1 transition-colors ${
                  selected ? 'bg-[#0B253A] text-[#FDE68A]' : 'text-[#4B5563]'
                }`}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span
                className={`max-w-full truncate text-[10.5px] font-semibold ${
                  selected ? 'text-[#0B253A]' : 'text-[#4B5563]'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const TrackBadge: React.FC<{
  track: AcademicTrackMeta;
  language: AppLanguage;
}> = ({ track, language }) => {
  const isSpecial = track.degreeType === 'SPECIAL';
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap font-mono text-[11px] font-bold ${
        isSpecial ? 'text-[#B45309]' : 'text-[#0E7490]'
      }`}
    >
      {track.code} · {getDegreeTypeTitle(track.degreeType, language)}
    </span>
  );
};

export const DepartmentTrackFilterCard: React.FC<{
  language: AppLanguage;
  strings: AppStrings;
  selectedDepartment: DepartmentId | null;
  selectedDegreeType: DegreeTypeId | null;
  selectedTrackId: AcademicTrackId | null;
  allowAll?: boolean;
  onSelectDepartment: (dept: DepartmentId | null) => void;
  onSelectDegreeType: (deg: DegreeTypeId | null) => void;
  onSelectTrack: (trackId: AcademicTrackId | null) => void;
}> = ({
  language,
  strings,
  selectedDepartment,
  selectedDegreeType,
  selectedTrackId,
  allowAll = true,
  onSelectDepartment,
  onSelectDegreeType,
  onSelectTrack,
}) => {
  const activeDept: DepartmentId = selectedDepartment ?? 'ISLAMIC_STUDIES';
  const specialTracks = getTracksForDepartmentAndDegree(activeDept, 'SPECIAL');

  return (
    <div className="rounded-2xl border border-[#E4E0D5] bg-white p-4 space-y-3">
      <div className="flex items-center gap-2">
        <SlidersHorizontal className="h-4 w-4 text-[#0E7490]" />
        <h3 className="text-sm font-semibold text-[#111827]">
          {strings.changeTrackFilter}
        </h3>
      </div>

      {/* Department Row */}
      <div className="flex flex-wrap gap-2">
        {allowAll && (
          <button
            type="button"
            onClick={() => onSelectDepartment(null)}
            data-testid="filter_dept_all"
            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedDepartment === null
                ? 'border-[#0B253A] bg-[#0B253A] text-white'
                : 'border-[#E4E0D5] bg-[#F7F6F2] text-[#4B5563] hover:bg-[#EFECE4]'
            }`}
          >
            {strings.allLabel}
          </button>
        )}
        {DEPARTMENTS.map((dept) => {
          const active = selectedDepartment === dept.id;
          return (
            <button
              key={dept.id}
              type="button"
              onClick={() => onSelectDepartment(dept.id)}
              data-testid={`filter_dept_${dept.shortCode.toLowerCase()}`}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#0B253A] bg-[#0B253A] text-white'
                  : 'border-[#E4E0D5] bg-[#F7F6F2] text-[#4B5563] hover:bg-[#EFECE4]'
              }`}
            >
              {getDepartmentTitle(dept.id, language)}
            </button>
          );
        })}
      </div>

      {/* Degree Type Row */}
      <div className="flex flex-wrap gap-2">
        {allowAll && (
          <button
            type="button"
            onClick={() => onSelectDegreeType(null)}
            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedDegreeType === null
                ? 'border-[#0E7490] bg-[#0E7490] text-white'
                : 'border-[#E4E0D5] bg-[#F7F6F2] text-[#4B5563] hover:bg-[#EFECE4]'
            }`}
          >
            {strings.degreeTypeLabel}: {strings.allLabel}
          </button>
        )}
        {DEGREE_TYPES.map((degree) => {
          const active = selectedDegreeType === degree.id;
          return (
            <button
              key={degree.id}
              type="button"
              onClick={() => onSelectDegreeType(degree.id)}
              data-testid={`filter_degree_${degree.id.toLowerCase()}`}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'border-[#0E7490] bg-[#0E7490] text-white'
                  : 'border-[#E4E0D5] bg-[#F7F6F2] text-[#4B5563] hover:bg-[#EFECE4]'
              }`}
            >
              {getDegreeTypeTitle(degree.id, language)}
            </button>
          );
        })}
      </div>

      {/* Special Tracks Row */}
      {(selectedDegreeType === 'SPECIAL' ||
        (!allowAll && selectedDegreeType === null)) && (
        <div className="space-y-1.5 pt-1">
          <div className="text-xs font-semibold text-[#B45309]">
            {strings.specialTrackLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            {specialTracks.map((track) => {
              const active = selectedTrackId === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onSelectTrack(track.id)}
                  data-testid={`filter_track_${track.code.toLowerCase()}`}
                  className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-[#C88A1E] bg-[#C88A1E] text-white'
                      : 'border-[#E4E0D5] bg-[#F7F6F2] text-[#4B5563] hover:bg-[#FFF8E7]'
                  }`}
                >
                  {getTrackTitle(track, language)}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export function getAllTracksCount(): number {
  return ACADEMIC_TRACKS.length;
}
