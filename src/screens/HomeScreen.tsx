import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BarChart3,
  BookOpen,
  Calculator,
  CalendarOff,
  Camera,
  CheckCircle2,
  ChevronDown,
  Clock,
  Expand,
  GraduationCap,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  SlidersHorizontal,
  Trash2,
  Upload,
  User,
  Users,
  Video,
  Vote,
  Wallet,
} from 'lucide-react';
import {
  DepartmentTrackFilterCard,
  SafeImage,
  TrackBadge,
  getAllTracksCount,
} from '../components/CommonComponents';
import { Modal } from '../components/Modal';
import { VoiceAudioPlayer } from '../components/VoiceAudioComponents';
import { useFia } from '../store/FiaContext';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';
import { resolveHeroBackdrop, resolvePortalCrest } from '../utils/portalMedia';
import {
  type AcademicTrackId,
  type TimetableEntry,
  formatLkr,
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
    sharedNotes,
    leads,
    currentBalanceLkr,
    isVotingOpen,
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
    updateMyProfilePhoto,
    showFeedback,
    selectTab,
    openSecondary,
  } = useFia();

  const [timetableTab, setTimetableTab] = useState<'official' | 'personal'>('official');
  const [showTrackFilter, setShowTrackFilter] = useState(false);
  const [showSlotDialog, setShowSlotDialog] = useState(false);
  const [editingSlot, setEditingSlot] = useState<TimetableEntry | null>(null);
  const [showProfilePhotoModal, setShowProfilePhotoModal] = useState(false);
  const [isUpdatingProfilePhoto, setIsUpdatingProfilePhoto] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    title: string;
  } | null>(null);

  const handleProfilePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUpdatingProfilePhoto(true);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 400);
      const ok = await updateMyProfilePhoto(dataUrl);
      if (ok) setShowProfilePhotoModal(false);
    } catch {
      showFeedback(strings.profilePhotoErrorToast);
    } finally {
      setIsUpdatingProfilePhoto(false);
      e.target.value = '';
    }
  };

  const handleProfilePhotoRemove = async () => {
    setIsUpdatingProfilePhoto(true);
    try {
      const ok = await updateMyProfilePhoto('');
      if (ok) setShowProfilePhotoModal(false);
    } finally {
      setIsUpdatingProfilePhoto(false);
    }
  };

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

  const myTrackMeta = currentStudent ? getTrackById(currentStudent.trackId) : null;

  const handleApplyMyTrack = () => {
    if (!myTrackMeta) {
      selectDepartment(null);
      return;
    }
    selectDepartment(myTrackMeta.department);
    selectDegreeType(myTrackMeta.degreeType);
    if (myTrackMeta.degreeType === 'SPECIAL') {
      selectTrack(myTrackMeta.id);
    } else {
      selectTrack(myTrackMeta.id);
    }
  };

  const handleOpenTrackSwitch = () => {
    setShowTrackFilter(true);
    const el = document.getElementById('home-timetable-section');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const studentInitials = useMemo(() => {
    const raw = (currentStudent?.name || portalSettings.brandWordmark || 'FIA').trim();
    const parts = raw.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
    }
    return raw.slice(0, 2).toUpperCase();
  }, [currentStudent?.name, portalSettings.brandWordmark]);

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* 1. VERY TOP: Bespoke Royal Architectural Showcase & Frosted Sapphire Student Identity Banner */}
      <section
        data-testid="home_hero_banner"
        className="relative overflow-hidden rounded-[28px] border border-[#E9B44C]/35 bg-[#061524] shadow-[0_24px_56px_-22px_rgba(6,21,36,0.58)]"
      >
        <SafeImage
          src={resolveHeroBackdrop(portalSettings.heroImageDataUrl)}
          alt={
            language === 'ta'
              ? portalSettings.universityNameTa
              : portalSettings.universityNameEn
          }
          className="absolute inset-0 h-full w-full object-cover opacity-75 sm:opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#061524]/95 via-[#092035]/80 to-[#0B253A]/52" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061524]/90 via-transparent to-[#061524]/35 pointer-events-none" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(233,180,76,0.18),transparent_52%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 sm:inset-3.5 rounded-[20px] border border-[#E9B44C]/28"
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-12 items-center gap-5 lg:gap-7 p-5 sm:p-7 lg:p-8">
          {/* Left Institutional Prestige */}
          <div className="lg:col-span-7 min-w-0 space-y-4">
            <div className="flex items-start gap-3.5 sm:gap-4">
              <SafeImage
                src={resolvePortalCrest(portalSettings.logoDataUrl)}
                alt={portalSettings.brandWordmark}
                fallbackText="FIA"
                className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full ring-2 ring-[#E9B44C]/85 ring-offset-2 ring-offset-[#071929] object-cover shadow-lg"
              />
              <div className="min-w-0 space-y-1.5 pt-0.5">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-semibold tracking-wide text-[#F6D78E]">
                  <span>
                    {language === 'ta'
                      ? portalSettings.universityNameTa
                      : portalSettings.universityNameEn}
                  </span>
                  <span aria-hidden="true" className="text-[#E9B44C]/70">
                    ·
                  </span>
                  <span>
                    {language === 'ta'
                      ? portalSettings.batchBadgeTa
                      : portalSettings.batchBadgeEn}
                  </span>
                </div>

                <h1
                  className="text-xl sm:text-[26px] lg:text-[30px] font-bold text-white leading-[1.18] tracking-tight text-balance max-w-2xl"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {language === 'ta'
                    ? portalSettings.facultyNameTa
                    : portalSettings.facultyNameEn}
                </h1>
              </div>
            </div>

            <div className="h-px w-full max-w-lg bg-gradient-to-r from-[#E9B44C]/75 via-[#E9B44C]/25 to-transparent" />
          </div>

          {/* Right Integrated Frosted-Sapphire Student Identity Glass Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/18 bg-[#071929]/72 backdrop-blur-xl p-4 sm:p-5 shadow-[0_14px_34px_-12px_rgba(0,0,0,0.48)] space-y-3.5">
              <div className="text-[11px] font-semibold tracking-wide text-[#F3D58D]/90">
                {strings.homeStudentIdentityKicker}
              </div>

              <div className="flex items-center gap-3.5 min-w-0">
                {currentStudent ? (
                  <button
                    type="button"
                    onClick={() => setShowProfilePhotoModal(true)}
                    data-testid="student_profile_photo_btn"
                    aria-label={strings.profilePhotoModalTitle}
                    className="group relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl focus-visible:outline-2 focus-visible:outline-[#FDE68A]"
                  >
                    {currentStudent.photoDataUrl?.trim() ? (
                      <SafeImage
                        src={currentStudent.photoDataUrl}
                        alt={currentStudent.name}
                        fallbackText={studentInitials}
                        className="h-13 w-13 rounded-2xl object-cover ring-2 ring-[#E9B44C]/85 shadow-sm transition-transform group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="flex h-13 w-13 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#E9B44C] to-[#C88A1E] text-sm font-extrabold tracking-wide text-[#071929] shadow-sm transition-transform group-hover:scale-[1.03]">
                        {studentInitials}
                      </div>
                    )}
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full border border-[#E9B44C]/85 bg-[#071929] text-[#FDE68A] shadow-xs">
                      <Camera className="h-2.5 w-2.5" />
                    </span>
                  </button>
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FDE68A] via-[#E9B44C] to-[#C88A1E] text-sm font-extrabold tracking-wide text-[#071929] shadow-sm">
                    {studentInitials}
                  </div>
                )}
                <div className="min-w-0 space-y-0.5">
                  <div className="truncate text-base sm:text-lg font-bold text-white leading-snug">
                    {currentStudent ? currentStudent.name : portalSettings.brandWordmark}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-2 text-xs font-mono tabular-nums text-[#FDE68A] font-semibold">
                    <span>{currentStudent ? currentStudent.regNo : 'FIA 22/23'}</span>
                    {currentStudent?.hometown && (
                      <>
                        <span aria-hidden="true" className="text-white/40">
                          ·
                        </span>
                        <span className="font-sans font-medium text-white/80">
                          {currentStudent.hometown}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/12 pt-3">
                <div className="flex items-center gap-2 text-xs text-white/85 min-w-0">
                  <GraduationCap className="h-4 w-4 shrink-0 text-[#E9B44C]" />
                  <span className="truncate max-w-[200px] sm:max-w-[230px] font-semibold text-white">
                    {activeTrackLabel}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleOpenTrackSwitch}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#F3D58D] via-[#E9B44C] to-[#D4972A] px-3.5 py-1.5 text-xs font-bold text-[#071929] shadow-xs hover:brightness-105 transition-all whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  <span>{strings.homeSwitchTrackBtn}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SECOND SECTION: Pink Alert & Urgent Updates — Couture Frosted Rose-Quartz Glass & Admin Voice */}
      <section
        data-testid="home_announcements_section"
        className="relative overflow-hidden rounded-[26px] border border-[#F43F5E]/22 bg-gradient-to-br from-[#FFF6F8]/95 via-[#FFF0F4]/88 to-[#FCE7F3]/92 backdrop-blur-2xl shadow-[0_20px_50px_-24px_rgba(159,18,57,0.26)]"
      >
        {/* Soft ambient light orbs behind frosted rose-quartz glass */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -left-16 h-48 w-48 rounded-full bg-[#FB7185]/22 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-20 -right-12 h-56 w-56 rounded-full bg-[#F472B6]/20 blur-3xl"
        />

        <div className="relative p-4 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 border-b border-[#F43F5E]/15 pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#BE123C]/20 bg-white/85 text-[#BE123C] shadow-xs backdrop-blur-md">
                <Megaphone className="h-4.5 w-4.5" />
              </div>
              <h2
                className="truncate text-base sm:text-lg font-bold text-[#881337]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {strings.pinnedAlertsTitle}
              </h2>
            </div>
            <span className="font-mono text-xs font-bold text-[#BE123C] tabular-nums">
              {alerts.length}
            </span>
          </div>

          {alerts.length === 0 ? (
            <div className="rounded-2xl border border-[#F43F5E]/15 bg-white/70 px-4 py-3 text-xs sm:text-sm text-[#881337]/80 backdrop-blur-md">
              {language === 'ta'
                ? 'தற்போது புதிய அவசர அறிவிப்புகள் எதுவும் இல்லை.'
                : 'No urgent updates right now.'}
            </div>
          ) : (
            <div
              className={`grid gap-4 ${
                alerts.length === 1 ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2'
              }`}
            >
              {alerts.map((alert) => {
                const isUrgent = alert.isUrgent;
                const titleText = language === 'ta' ? alert.titleTa : alert.titleEn;
                return (
                  <article
                    key={alert.id}
                    className={`overflow-hidden rounded-2xl border flex flex-col transition-all duration-200 ${
                      isUrgent
                        ? 'border-white/25 bg-gradient-to-br from-[#9F1239] via-[#881337] to-[#6B0F2B] text-white backdrop-blur-md shadow-[0_14px_30px_-14px_rgba(136,19,55,0.52)]'
                        : 'border-[#FDA4AF]/35 bg-white/85 text-[#111827] backdrop-blur-md shadow-[0_8px_22px_-14px_rgba(159,18,57,0.16)]'
                    }`}
                  >
                    {alert.imageDataUrl && (
                      <div className="relative group">
                        <SafeImage
                          src={alert.imageDataUrl}
                          alt={titleText}
                          className="h-48 sm:h-52 w-full object-cover border-b border-black/10"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              src: alert.imageDataUrl!,
                              title: titleText,
                            })
                          }
                          aria-label={strings.homeViewPhotoLabel}
                          className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-[#071929]/82 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md hover:bg-[#071929] transition-colors"
                        >
                          <Expand className="h-3.5 w-3.5 text-[#FDE68A]" />
                          <span>{strings.homeViewPhotoLabel}</span>
                        </button>
                      </div>
                    )}

                    <div className="p-4 sm:p-5 space-y-3 flex-1 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div
                          className={`flex items-center gap-2 text-xs font-semibold ${
                            isUrgent ? 'text-[#FDE68A]' : 'text-[#BE123C]'
                          }`}
                        >
                          <span>{isUrgent ? strings.urgentTag : strings.noticeTag}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-mono tabular-nums font-normal ${
                              isUrgent ? 'text-white/80' : 'text-[#6B7280]'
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
                          className={`text-xs sm:text-[13.5px] leading-relaxed whitespace-pre-line ${
                            isUrgent ? 'text-white/90' : 'text-[#4B5563]'
                          }`}
                        >
                          {language === 'ta' ? alert.messageTa : alert.messageEn}
                        </p>
                      </div>

                      {alert.audioDataUrl && (
                        <VoiceAudioPlayer
                          src={alert.audioDataUrl}
                          durationSec={alert.audioDurationSec}
                          variant={isUrgent ? 'urgent' : 'notice'}
                        />
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. EASY STUDENT LAUNCHPAD: 4 Colorful 1-Tap Tiles */}
      <section className="space-y-3" aria-label={strings.homeQuickHubTitle}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {/* Tile 1: GPA Calculator (Burnished Saffron Gold) */}
          <button
            type="button"
            onClick={() => openSecondary('UTILITIES')}
            data-testid="quick_gpa_btn"
            className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E0D5] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#C88A1E]/55 hover:shadow-[0_10px_28px_-14px_rgba(11,37,58,0.16)] min-h-[112px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF8E7] text-[#B45309]">
                <Calculator className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] group-hover:text-[#B45309] transition-colors" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-medium text-[#6B7280] truncate">
                {strings.gpaCalculatorShort}
              </div>
              <div className="text-lg font-bold text-[#111827] font-mono tabular-nums">
                {calculatedGpa.toFixed(2)}{' '}
                <span className="text-xs font-semibold text-[#B45309]">
                  · {totalGpaCredits} Cr
                </span>
              </div>
            </div>
          </button>

          {/* Tile 2: Batch Notes (Royal Indigo) */}
          <button
            type="button"
            onClick={() => selectTab('NOTES')}
            data-testid="quick_notes_btn"
            className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E0D5] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#4338CA]/50 hover:shadow-[0_10px_28px_-14px_rgba(11,37,58,0.16)] min-h-[112px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EEF2FF] text-[#4338CA]">
                <BookOpen className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] group-hover:text-[#4338CA] transition-colors" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-medium text-[#6B7280] truncate">
                {strings.navNotes} · {strings.homeNotesCardDesc}
              </div>
              <div className="text-lg font-bold text-[#111827] font-mono tabular-nums">
                {sharedNotes.length}{' '}
                <span className="font-sans text-xs font-semibold text-[#4338CA]">
                  {strings.navNotes}
                </span>
              </div>
            </div>
          </button>

          {/* Tile 3: Track Leads & Updates (Persian Teal) */}
          <button
            type="button"
            onClick={() => selectTab('LEADS')}
            data-testid="quick_leads_btn"
            className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E0D5] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E7490]/50 hover:shadow-[0_10px_28px_-14px_rgba(11,37,58,0.16)] min-h-[112px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ECFEFF] text-[#0E7490]">
                <Users className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] group-hover:text-[#0E7490] transition-colors" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-medium text-[#6B7280] truncate">
                {strings.navLeads} · {strings.homeLeadsCardDesc}
              </div>
              <div className="text-lg font-bold text-[#111827] font-mono tabular-nums">
                {leads.length}{' '}
                <span className="font-sans text-xs font-semibold text-[#0E7490]">
                  {strings.navLeads}
                </span>
              </div>
            </div>
          </button>

          {/* Tile 4: Baithul Maal Fund (Deep Berry Plum) */}
          <button
            type="button"
            onClick={() => selectTab('BAITHUL_MAAL')}
            data-testid="quick_fund_btn"
            className="group flex flex-col justify-between gap-3 rounded-2xl border border-[#E4E0D5] bg-white p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#9D174D]/50 hover:shadow-[0_10px_28px_-14px_rgba(11,37,58,0.16)] min-h-[112px]"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FDF2F8] text-[#9D174D]">
                <Wallet className="h-5 w-5" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-[#9CA3AF] group-hover:text-[#9D174D] transition-colors" />
            </div>
            <div className="space-y-0.5 min-w-0">
              <div className="text-xs font-medium text-[#6B7280] truncate">
                {strings.navBaithulMaal} · {strings.homeFundCardDesc}
              </div>
              <div className="truncate text-base sm:text-lg font-bold text-[#111827] font-mono tabular-nums">
                {formatLkr(currentBalanceLkr)}
              </div>
            </div>
          </button>
        </div>

        {/* Slim Live Election Quick-Jump Strip when voting is open */}
        {isVotingOpen && (
          <button
            type="button"
            onClick={() => selectTab('ELECTION')}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#0E7490]/25 bg-gradient-to-r from-[#ECFEFF] via-white to-[#FFF8E7] px-4 py-3 text-left transition-colors hover:border-[#0E7490]/55"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#0E7490] text-white">
                <Vote className="h-4 w-4" />
              </div>
              <span className="truncate text-xs sm:text-sm font-semibold text-[#0B253A]">
                {strings.homeElectionLiveNotice}
              </span>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#0E7490]" />
          </button>
        )}
      </section>

      {/* 4. Batch Polls (Persian Teal & Royal Indigo Progress Bars) */}
      {polls.length > 0 && (
        <section className="space-y-3.5" data-testid="home_polls_section">
          <div className="flex items-center justify-between gap-3 border-b border-[#E4E0D5] pb-2.5">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#0E7490]" />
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
                  className="rounded-2xl border border-[#E4E0D5] bg-white p-4 sm:p-5 space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-bold ${
                        poll.isOpen ? 'text-[#0E7490]' : 'text-[#9F1239]'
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
                          className={`relative w-full min-h-[44px] overflow-hidden rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                            isChosen
                              ? 'border-[#0E7490] bg-[#ECFEFF]'
                              : canVote
                                ? 'border-[#E4E0D5] bg-[#F7F6F2] hover:border-[#0E7490]'
                                : 'border-[#E4E0D5] bg-[#F7F6F2]/75 cursor-default'
                          }`}
                        >
                          <div
                            className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                              isChosen ? 'bg-[#0E7490]/18' : 'bg-[#0B253A]/8'
                            }`}
                            style={{ width: `${pct}%` }}
                          />
                          <div className="relative flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111827]">
                              {isChosen && (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#0E7490]" />
                              )}
                              <span>{language === 'ta' ? opt.textTa : opt.textEn}</span>
                            </span>
                            <span className="shrink-0 font-mono text-[11px] font-bold tabular-nums text-[#0B253A]">
                              {pct}% ({optCount})
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {myVote && (
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0E7490]">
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

      {/* 5. Today's Smart Timetable + Clean On-Demand Track Filter */}
      <section id="home-timetable-section" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E4E0D5] pb-2.5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#0E7490]" />
            <h2 className="text-base font-bold text-[#111827]">
              {strings.todaysTimetableTitle}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {timetableTab === 'official' && (
              <>
                {myTrackMeta && (
                  <button
                    type="button"
                    onClick={handleApplyMyTrack}
                    className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                      selectedTrackId === myTrackMeta.id
                        ? 'border-[#0E7490] bg-[#0E7490] text-white'
                        : 'border-[#E4E0D5] bg-white text-[#111827] hover:bg-[#ECFEFF]'
                    }`}
                  >
                    {strings.homeMyTrackBtn} ({myTrackMeta.code})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    selectDepartment(null);
                    selectDegreeType(null);
                    selectTrack(null);
                  }}
                  className={`min-h-[36px] rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    selectedDepartment === null &&
                    selectedDegreeType === null &&
                    selectedTrackId === null
                      ? 'border-[#0B253A] bg-[#0B253A] text-white'
                      : 'border-[#E4E0D5] bg-white text-[#4B5563] hover:bg-[#EFECE4]'
                  }`}
                >
                  {strings.allLabel}
                </button>

                <button
                  type="button"
                  onClick={() => setShowTrackFilter((prev) => !prev)}
                  aria-expanded={showTrackFilter}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E4E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B253A] hover:bg-[#F7F6F2] transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5 text-[#0E7490]" />
                  <span>{strings.homeFilterTracksBtn}</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 transition-transform ${
                      showTrackFilter ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </>
            )}

            {timetableTab === 'personal' && (
              <button
                type="button"
                onClick={() => {
                  setEditingSlot(null);
                  setShowSlotDialog(true);
                }}
                data-testid="add_personal_slot_btn"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#FFF8E7] border border-[#E9B44C]/50 px-3.5 py-1.5 text-xs font-bold text-[#B45309] hover:bg-[#FEF3C7] transition-colors whitespace-nowrap shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>{strings.addPersonalSlot}</span>
              </button>
            )}
          </div>
        </div>

        {/* Collapsible Department & Track Filter Card (opens smoothly when student wants to browse tracks) */}
        {showTrackFilter && timetableTab === 'official' && (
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
        )}

        {/* Segmented Official / Personal Toggle */}
        <div className="grid grid-cols-2 rounded-xl border border-[#E4E0D5] bg-white p-1">
          <button
            type="button"
            onClick={() => setTimetableTab('official')}
            data-testid="tab_official_timetable"
            className={`min-h-[40px] rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
              timetableTab === 'official'
                ? 'bg-[#0B253A] text-white'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {strings.batchOfficialTab}
          </button>
          <button
            type="button"
            onClick={() => setTimetableTab('personal')}
            data-testid="tab_personal_timetable"
            className={`min-h-[40px] rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
              timetableTab === 'personal'
                ? 'bg-[#0B253A] text-white'
                : 'text-[#4B5563] hover:text-[#111827]'
            }`}
          >
            {strings.myPersonalTab}
          </button>
        </div>

        {/* Timetable Cards */}
        {displayedSlots.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E4E0D5] bg-white p-8 text-center">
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
              const isZoom =
                entry.hallOrZoom.toLowerCase().includes('zoom') ||
                entry.hallOrZoom.toLowerCase().includes('http');
              const isLink = /^https?:\/\//i.test(entry.hallOrZoom.trim());

              return (
                <div
                  key={entry.id}
                  className="flex items-start gap-3.5 rounded-2xl border border-[#E4E0D5] bg-white p-4 transition-colors hover:border-[#0E7490]/35"
                >
                  <div
                    className={`shrink-0 rounded-xl border px-3 py-2 text-center font-mono text-[11px] tabular-nums ${
                      entry.isPersonal
                        ? 'border-[#E9B44C]/45 bg-[#FFF8E7] text-[#B45309]'
                        : 'border-[#A5F3FC] bg-[#ECFEFF] text-[#0E7490]'
                    }`}
                  >
                    <div className="font-bold">{entry.startTime}</div>
                    <div className="text-[#9CA3AF]">—</div>
                    <div className="text-[#374151]">{entry.endTime}</div>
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
                      {isLink ? (
                        <a
                          href={entry.hallOrZoom.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-w-0 items-center gap-1.5 text-xs font-semibold text-[#0E7490] hover:underline"
                        >
                          <Video className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate">{entry.hallOrZoom}</span>
                        </a>
                      ) : (
                        <div className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-[#0E7490]">
                          {isZoom ? (
                            <Video className="h-3.5 w-3.5 shrink-0" />
                          ) : (
                            <MapPin className="h-3.5 w-3.5 shrink-0" />
                          )}
                          <span className="truncate">{entry.hallOrZoom}</span>
                        </div>
                      )}

                      {timetableTab === 'personal' && (
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlot(entry);
                              setShowSlotDialog(true);
                            }}
                            aria-label={strings.editSlot}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#0E7490] hover:bg-[#ECFEFF] transition-colors"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTimetableSlot(entry.id)}
                            aria-label={strings.deleteSlot}
                            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#9F1239] hover:bg-[#FFF1F2] transition-colors"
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

      {showProfilePhotoModal && currentStudent && (
        <Modal
          title={strings.profilePhotoModalTitle}
          onClose={() => {
            if (!isUpdatingProfilePhoto) setShowProfilePhotoModal(false);
          }}
          footer={
            <button
              type="button"
              disabled={isUpdatingProfilePhoto}
              onClick={() => setShowProfilePhotoModal(false)}
              className="rounded-xl bg-[#0B253A] px-5 py-2 text-xs font-bold text-white hover:bg-[#123C59] disabled:opacity-60"
            >
              {strings.closeLabel}
            </button>
          }
        >
          <div className="flex flex-col items-center gap-4 py-2 text-center">
            {currentStudent.photoDataUrl?.trim() ? (
              <SafeImage
                src={currentStudent.photoDataUrl}
                alt={currentStudent.name}
                fallbackText={studentInitials}
                className="h-28 w-28 rounded-3xl object-cover ring-2 ring-[#E9B44C]/85 shadow-md"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-3xl bg-gradient-to-br from-[#FDE68A] via-[#E9B44C] to-[#C88A1E] text-2xl font-extrabold text-[#071929] shadow-md">
                {studentInitials}
              </div>
            )}

            <div className="space-y-0.5">
              <div className="text-base font-bold text-[#111827]">
                {currentStudent.name}
              </div>
              <div className="font-mono text-xs font-semibold text-[#0E7490] tabular-nums">
                {currentStudent.regNo}
              </div>
              <p className="pt-1 text-xs text-[#6B7280] max-w-xs">
                {strings.profilePhotoHint}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <label
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl bg-[#0B253A] px-4 py-2.5 text-xs font-bold text-[#FDE68A] hover:bg-[#123C59] transition-colors ${
                  isUpdatingProfilePhoto ? 'pointer-events-none opacity-60' : ''
                }`}
              >
                <Upload className="h-4 w-4" />
                <span>
                  {currentStudent.photoDataUrl?.trim()
                    ? strings.changeProfilePhotoBtn
                    : strings.uploadProfilePhotoBtn}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={isUpdatingProfilePhoto}
                  onChange={handleProfilePhotoUpload}
                  data-testid="profile_photo_file_input"
                  className="hidden"
                />
              </label>

              {currentStudent.photoDataUrl?.trim() && (
                <button
                  type="button"
                  disabled={isUpdatingProfilePhoto}
                  onClick={handleProfilePhotoRemove}
                  data-testid="remove_profile_photo_btn"
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#BE123C]/35 bg-[#FFF1F2] px-4 py-2.5 text-xs font-bold text-[#9F1239] hover:bg-[#FFE4E6] disabled:opacity-60 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                  <span>{strings.removeProfilePhotoBtn}</span>
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}

      {lightboxImage && (
        <Modal
          title={lightboxImage.title}
          onClose={() => setLightboxImage(null)}
          footer={
            <button
              type="button"
              onClick={() => setLightboxImage(null)}
              className="rounded-xl bg-[#0B253A] px-5 py-2 text-xs font-bold text-white hover:bg-[#123C59]"
            >
              {strings.closeLabel}
            </button>
          }
        >
          <SafeImage
            src={lightboxImage.src}
            alt={lightboxImage.title}
            className="max-h-[70vh] w-full rounded-xl object-contain bg-[#F7F6F2]"
          />
        </Modal>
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
            className="rounded-xl px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#EFECE4]"
          >
            {strings.cancelLabel}
          </button>
          <button
            type="button"
            onClick={handleSave}
            data-testid="save_personal_slot_btn"
            className="rounded-xl bg-[#0B253A] px-5 py-2 text-xs font-bold text-white hover:bg-[#123C59]"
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
          className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
          className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
            className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
            className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
          className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
          className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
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
          className="w-full rounded-xl border border-[#E4E0D5] px-3 py-2 text-sm focus:border-[#0B253A] focus:outline-none"
        />
      </div>
    </Modal>
  );
};
