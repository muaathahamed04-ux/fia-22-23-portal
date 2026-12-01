import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Clock,
  IdCard,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  UserPlus,
} from 'lucide-react';
import { LanguageTogglePill, SafeImage } from '../components/CommonComponents';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useFia } from '../store/FiaContext';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';
import { resolveHeroBackdrop, resolvePortalCrest } from '../utils/portalMedia';
import {
  ACADEMIC_TRACKS,
  type AcademicTrackId,
  detectDepartmentFromRegNo,
} from '../types/models';

export const StudentLoginScreen: React.FC = () => {
  const {
    language,
    strings,
    portalSettings,
    authUser,
    isAuthReady,
    isGoogleAdmin,
    matchedStudentProfile,
    pendingEnrollments,
    toggleLanguage,
    signInWithGoogle,
    signOutGoogle,
    loginStudent,
    registerStudent,
    openSecondary,
  } = useFia();

  const [modeTab, setModeTab] = useState<'signin' | 'signup'>('signin');
  const [regNo, setRegNo] = useState('');
  const [pin, setPin] = useState('');
  const [fullName, setFullName] = useState('');
  const [hometown, setHometown] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedTrackId, setSelectedTrackId] =
    useState<AcademicTrackId>('IS_GENERAL');
  const [profilePhotoDataUrl, setProfilePhotoDataUrl] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRegNo, setSubmittedRegNo] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const handleEnrollPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsBusy(true);
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 400);
      setProfilePhotoDataUrl(dataUrl);
      setErrorMsg(null);
    } catch {
      setErrorMsg(strings.profilePhotoErrorToast);
    } finally {
      setIsBusy(false);
      e.target.value = '';
    }
  };

  const myLatestEnrollment = pendingEnrollments.find(
    (e) => authUser && e.applicantUid === authUser.uid
  );

  // Pre-fill Google email/name and auto-select Enroll for brand-new Google users
  useEffect(() => {
    if (authUser?.email && !email) {
      setEmail(authUser.email);
    }
    if (authUser?.displayName && !fullName) {
      setFullName(authUser.displayName);
    }
  }, [authUser, email, fullName]);

  useEffect(() => {
    if (!authUser) return;
    if (matchedStudentProfile) {
      if (!regNo) setRegNo(matchedStudentProfile.regNo);
      setModeTab('signin');
    } else if (!myLatestEnrollment && !submittedRegNo) {
      setModeTab('signup');
    }
  }, [authUser, matchedStudentProfile, myLatestEnrollment, submittedRegNo, regNo]);

  const handleGoogleSignIn = async () => {
    setIsBusy(true);
    setErrorMsg(null);
    await signInWithGoogle();
    setIsBusy(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedRegNo(null);
    setIsBusy(true);

    try {
      const res =
        modeTab === 'signin'
          ? await loginStudent(regNo, pin)
          : await registerStudent(
              regNo,
              fullName,
              selectedTrackId,
              hometown,
              phone,
              pin,
              email,
              profilePhotoDataUrl
            );

      if (res.status === 'SUCCESS') {
        setErrorMsg(null);
      } else if (res.status === 'ENROLLMENT_SUBMITTED') {
        setErrorMsg(null);
        setSubmittedRegNo(res.regNo);
        setFullName('');
        setHometown('');
        setPhone('');
        setPin('');
        setProfilePhotoDataUrl('');
        setModeTab('signin');
      } else if (res.status === 'AUTH_REQUIRED') {
        setErrorMsg(strings.googleAuthRequiredError);
      } else if (res.status === 'PENDING_APPROVAL') {
        setErrorMsg(strings.pendingApprovalError);
      } else if (res.status === 'REJECTED') {
        setErrorMsg(strings.rejectedEnrollmentError);
      } else if (res.status === 'ALREADY_ENROLLED') {
        setErrorMsg(strings.alreadyEnrolledError);
      } else if (res.status === 'OWNED_BY_OTHER_ACCOUNT') {
        setErrorMsg(strings.notRegisteredError);
      } else if (res.status === 'MISSING_FIELDS') {
        setErrorMsg(strings.missingEnrollFieldsError);
      } else if (res.status === 'INVALID_REG_FORMAT') {
        setErrorMsg(strings.invalidRegFormatError);
      } else if (res.status === 'WRONG_PIN') {
        setErrorMsg(strings.wrongStudentPinError);
      } else {
        setErrorMsg(strings.notRegisteredError);
      }
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F6F2] flex flex-col">
      {/* Royal Sapphire Architectural Hero Banner */}
      <div className="relative h-64 w-full overflow-hidden bg-[#061524]">
        <SafeImage
          src={resolveHeroBackdrop(portalSettings.heroImageDataUrl)}
          alt={
            language === 'ta'
              ? portalSettings.universityNameTa
              : portalSettings.universityNameEn
          }
          className="h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#061524]/88 via-[#092035]/78 to-[#061524]/95">
          <div className="mx-auto flex h-full max-w-4xl flex-col justify-between px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LanguageTogglePill
                  language={language}
                  onToggle={toggleLanguage}
                />
                <PWAInstallButton />
              </div>
              {isGoogleAdmin && (
                <button
                  type="button"
                  onClick={() => openSecondary('ADMIN_PANEL')}
                  data-testid="login_admin_btn"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C59] px-3.5 py-2 text-xs font-semibold text-[#FDE68A] border border-[#E9B44C]/45 hover:bg-[#164E63] transition-colors whitespace-nowrap shrink-0"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>{strings.adminShort}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-4">
              <SafeImage
                src={resolvePortalCrest(portalSettings.logoDataUrl)}
                alt={portalSettings.brandWordmark}
                className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 rounded-full ring-2 ring-[#E9B44C]/85 ring-offset-2 ring-offset-[#071929] object-cover shadow-lg"
              />
              <div className="min-w-0 space-y-0.5">
                <p className="truncate text-xs font-semibold text-[#F6D78E]">
                  {language === 'ta'
                    ? portalSettings.universityNameTa
                    : portalSettings.universityNameEn}
                </p>
                <h1
                  className="text-lg sm:text-2xl font-bold text-white leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {language === 'ta'
                    ? portalSettings.facultyNameTa
                    : portalSettings.facultyNameEn}
                </h1>
                <p className="font-mono text-[11px] text-[#FDE68A]/90">
                  {language === 'ta'
                    ? portalSettings.batchBadgeTa
                    : portalSettings.batchBadgeEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Auth Card */}
      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-6 sm:px-6 space-y-4">
        {submittedRegNo && (
          <div
            data-testid="enrollment_submitted_banner"
            className="rounded-2xl border border-[#047857]/40 bg-[#ECFDF5] p-4 shadow-xs flex items-start gap-3"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-[#047857] mt-0.5" />
            <div className="space-y-1">
              <div className="text-sm font-bold text-[#064E3B]">
                {strings.enrollmentSubmittedTitle} ({submittedRegNo})
              </div>
              <p className="text-xs leading-relaxed text-[#065F46]">
                {strings.enrollmentSubmittedMessage}
              </p>
            </div>
          </div>
        )}

        {!isAuthReady ? (
          <div className="rounded-2xl border border-[#E5E0D5] bg-white p-8 text-center text-sm text-[#4B5563]">
            Loading FIA 22/23 Portal...
          </div>
        ) : !authUser ? (
          <div className="rounded-2xl border border-[#F59E0B]/50 bg-white p-6 shadow-md space-y-4 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#ECFDF5] text-[#047857]">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div className="space-y-1.5">
              <h2
                className="text-xl font-bold text-[#064E3B]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {strings.googleSignInTitle}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#4B5563]">
                {strings.googleSignInSubtitle}
              </p>
            </div>

            <button
              type="button"
              disabled={isBusy}
              onClick={handleGoogleSignIn}
              data-testid="google_signin_btn"
              className="flex w-full items-center justify-center gap-2.5 rounded-xl bg-[#064E3B] py-3 text-sm font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors"
            >
              <Mail className="h-4 w-4 text-[#FDE68A]" />
              <span>{strings.googleSignInButton}</span>
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-[#F59E0B]/50 bg-white p-5 sm:p-6 shadow-md space-y-4"
          >
            {/* Verified Google Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2">
              <div className="min-w-0 text-xs text-[#064E3B]">
                <span className="font-semibold">{strings.googleSignedInAsLabel} </span>
                <span className="font-mono font-bold truncate">{authUser.email}</span>
              </div>
              <button
                type="button"
                onClick={signOutGoogle}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#064E3B] border border-[#047857]/30 hover:bg-[#D1FAE5]/40 shrink-0"
              >
                <LogOut className="h-3 w-3" />
                <span>{strings.switchGoogleAccountButton}</span>
              </button>
            </div>

            {/* Live Pending/Rejected Enrollment Banner */}
            {myLatestEnrollment && (
              <div
                className={`rounded-xl border p-3 text-xs leading-relaxed ${
                  myLatestEnrollment.status === 'REJECTED'
                    ? 'border-[#FCA5A5] bg-[#FEE2E2] text-[#B91C1C]'
                    : 'border-[#F59E0B]/50 bg-[#FFFBEB] text-[#92400E]'
                }`}
              >
                <span className="font-mono font-bold">{myLatestEnrollment.regNo}: </span>
                {myLatestEnrollment.status === 'REJECTED'
                  ? strings.rejectedEnrollmentError
                  : strings.pendingApprovalError}
              </div>
            )}

            {/* Auto-matched Approved Student Hint */}
            {matchedStudentProfile && modeTab === 'signin' && (
              <div className="rounded-xl border border-[#047857]/30 bg-[#ECFDF5] px-3 py-2 text-xs text-[#065F46]">
                {strings.autoMatchedProfileHint} ({matchedStudentProfile.name})
              </div>
            )}

            <div>
              <h2
                className="text-xl font-bold text-[#064E3B]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {strings.studentSignInTitle}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[#4B5563]">
                {strings.studentSignInSubtitle}
              </p>
            </div>

            {/* Segmented Tabs */}
            <div className="grid grid-cols-2 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-1">
              <button
                type="button"
                onClick={() => {
                  setModeTab('signin');
                  setErrorMsg(null);
                }}
                data-testid="auth_tab_signin"
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  modeTab === 'signin'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {strings.studentSignInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setModeTab('signup');
                  setErrorMsg(null);
                  setSubmittedRegNo(null);
                }}
                data-testid="auth_tab_enroll"
                className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  modeTab === 'signup'
                    ? 'bg-[#064E3B] text-white shadow-xs'
                    : 'text-[#4B5563] hover:text-[#111827]'
                }`}
              >
                {strings.studentSignUpTab}
              </button>
            </div>

            {modeTab === 'signup' && (
              <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B]/50 bg-[#FFFBEB] p-3">
                <Clock className="h-4 w-4 shrink-0 text-[#D97706] mt-0.5" />
                <p className="text-xs leading-relaxed text-[#92400E]">
                  {strings.enrollInfoNotice}
                </p>
              </div>
            )}

            {/* Enrollment Onboarding Fields (Optional Photo, Name, Contact Number, Registration Number, City) */}
            {modeTab === 'signup' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-3">
                  {profilePhotoDataUrl ? (
                    <SafeImage
                      src={profilePhotoDataUrl}
                      alt={fullName || 'Student'}
                      className="h-14 w-14 shrink-0 rounded-2xl object-cover ring-2 ring-[#E9B44C]/80"
                    />
                  ) : (
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#E9F5F0] text-[#064E3B] border border-[#064E3B]/15">
                      <Camera className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="text-xs font-semibold text-[#111827]">
                      {strings.optionalProfilePhotoLabel}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#064E3B]/30 bg-white px-3 py-1.5 text-xs font-bold text-[#064E3B] hover:bg-[#ECFDF5] transition-colors">
                        <Upload className="h-3.5 w-3.5" />
                        <span>
                          {profilePhotoDataUrl
                            ? strings.changeProfilePhotoBtn
                            : strings.uploadProfilePhotoBtn}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          disabled={isBusy}
                          onChange={handleEnrollPhotoUpload}
                          data-testid="enroll_profile_photo_input"
                          className="hidden"
                        />
                      </label>
                      {profilePhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setProfilePhotoDataUrl('')}
                          className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#B91C1C]/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>{strings.removeProfilePhotoBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    {strings.authorNameLabel} *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder="M.F.M. Aslam"
                      data-testid="enroll_name_input"
                      className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#111827]">
                      {strings.phoneLabel} *
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder="077 123 4567"
                      data-testid="enroll_phone_input"
                      className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 font-mono text-sm tabular-nums text-[#111827] focus:border-[#064E3B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#111827]">
                      {strings.hometownLabel} *
                    </label>
                    <input
                      type="text"
                      value={hometown}
                      onChange={(e) => {
                        setHometown(e.target.value);
                        setErrorMsg(null);
                      }}
                      placeholder="Sammanthurai"
                      data-testid="enroll_hometown_input"
                      className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Registration Number Input */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                {strings.authorRegNoLabel} *
              </label>
              <div className="relative">
                <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
                <input
                  type="text"
                  value={regNo}
                  onChange={(e) => {
                    const next = e.target.value.toUpperCase();
                    setRegNo(next);
                    setErrorMsg(null);
                    const detectedDept = detectDepartmentFromRegNo(next);
                    if (detectedDept === 'ISLAMIC_STUDIES' && selectedTrackId.startsWith('AL_')) {
                      setSelectedTrackId('IS_GENERAL');
                    } else if (
                      detectedDept === 'ARABIC_LANGUAGE' &&
                      selectedTrackId.startsWith('IS_')
                    ) {
                      setSelectedTrackId('AL_GENERAL');
                    }
                  }}
                  placeholder="SEU/IS/22/IC/000 or SEU/IS/22/AL/000"
                  data-testid="login_regno_input"
                  className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 font-mono text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[11px] font-mono text-[#6B7280]">
                IC = Islamic Studies (SEU/IS/22/IC/000) · AL = Arabic Language (SEU/IS/22/AL/000)
              </p>
            </div>

            {modeTab === 'signup' && (
              <div className="space-y-3">
                <div>
                  <div className="mb-1.5 text-xs font-semibold text-[#064E3B]">
                    {strings.selectedTrackLabel}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ACADEMIC_TRACKS.map((track) => (
                      <button
                        key={track.id}
                        type="button"
                        onClick={() => setSelectedTrackId(track.id)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-semibold transition-colors ${
                          selectedTrackId === track.id
                            ? 'border-[#064E3B] bg-[#064E3B] text-white'
                            : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
                        }`}
                      >
                        {track.code}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    {strings.emailLabel}
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@gmail.com"
                      data-testid="enroll_email_input"
                      className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 4-Digit PIN Input */}
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#111827]">
                {strings.studentPinLabel} *
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={pin}
                  onChange={(e) => {
                    setPin(e.target.value.replace(/\D/g, '').slice(0, 4));
                    setErrorMsg(null);
                  }}
                  placeholder="••••"
                  data-testid="login_pin_input"
                  className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 font-mono text-sm tracking-[0.25em] tabular-nums text-[#111827] focus:border-[#064E3B] focus:outline-none"
                />
              </div>
            </div>

            {errorMsg && (
              <div
                data-testid="login_error_box"
                className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isBusy}
              data-testid="student_login_submit_btn"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] py-3 text-sm font-bold text-white hover:bg-[#047857] disabled:opacity-60 transition-colors"
            >
              {modeTab === 'signin' ? (
                <Lock className="h-4 w-4" />
              ) : (
                <UserPlus className="h-4 w-4" />
              )}
              <span>
                {modeTab === 'signin'
                  ? strings.studentLoginButton
                  : strings.createAccountButton}
              </span>
            </button>
          </form>
        )}

        {/* Privacy Protection Callout */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#D1FAE5] bg-[#ECFDF5] p-4">
          <Shield className="h-5 w-5 shrink-0 text-[#047857]" />
          <p className="text-xs leading-relaxed text-[#064E3B]">
            {strings.privateAccountNotice}
          </p>
        </div>
      </main>
    </div>
  );
};
