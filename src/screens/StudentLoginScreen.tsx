import React, { useState } from 'react';
import { IdCard, KeyRound, Lock, Mail, Shield, ShieldCheck, User } from 'lucide-react';
import { LanguageTogglePill, SafeImage } from '../components/CommonComponents';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { useFia } from '../store/FiaContext';
import { ACADEMIC_TRACKS, type AcademicTrackId } from '../types/models';

export const StudentLoginScreen: React.FC = () => {
  const {
    language,
    strings,
    portalSettings,
    toggleLanguage,
    loginStudent,
    registerStudent,
    openSecondary,
  } = useFia();

  const [modeTab, setModeTab] = useState<'signin' | 'signup'>('signin');
  const [regNo, setRegNo] = useState('SEU/IS/22/001');
  const [pin, setPin] = useState('1234');
  const [fullName, setFullName] = useState('');
  const [hometown, setHometown] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedTrackId, setSelectedTrackId] = useState<AcademicTrackId>('IS_GENERAL');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const demoAccounts = [
    { reg: 'SEU/IS/22/001', name: 'Aslam' },
    { reg: 'SEU/IS/22/012', name: 'Muaath' },
    { reg: 'SEU/AL/22/001', name: 'Rizan' },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res =
      modeTab === 'signin'
        ? loginStudent(regNo, pin)
        : registerStudent(regNo, fullName, selectedTrackId, hometown, phone, pin, email);

    if (res.status === 'SUCCESS') {
      setErrorMsg(null);
    } else if (res.status === 'INVALID_REG_FORMAT') {
      setErrorMsg(strings.invalidRegFormatError);
    } else if (res.status === 'WRONG_PIN') {
      setErrorMsg(strings.wrongStudentPinError);
    } else {
      setErrorMsg(strings.notRegisteredError);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] flex flex-col">
      {/* Luxury Emerald Hero Banner */}
      <div className="relative h-60 w-full overflow-hidden">
        <SafeImage
          src={portalSettings.heroImageDataUrl}
          alt={
            language === 'ta'
              ? portalSettings.universityNameTa
              : portalSettings.universityNameEn
          }
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#022C22]/90 via-[#064E3B]/88 to-[#022C22]/96">
          <div className="mx-auto flex h-full max-w-4xl flex-col justify-between px-4 py-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LanguageTogglePill language={language} onToggle={toggleLanguage} />
                <PWAInstallButton />
              </div>
              <button
                type="button"
                onClick={() => openSecondary('ADMIN_PANEL')}
                data-testid="login_admin_btn"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-3.5 py-2 text-xs font-semibold text-[#FDE68A] border border-[#F59E0B]/40 hover:bg-[#065F46] transition-colors whitespace-nowrap shrink-0"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>{strings.adminShort}</span>
              </button>
            </div>

            <div className="flex items-center gap-3.5">
              <SafeImage
                src={portalSettings.logoDataUrl}
                alt={portalSettings.brandWordmark}
                className="h-14 w-14 shrink-0 rounded-full border-2 border-[#F59E0B] object-cover"
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#FDE68A]">
                  {language === 'ta'
                    ? portalSettings.universityNameTa
                    : portalSettings.universityNameEn}
                </p>
                <h1
                  className="text-lg sm:text-xl font-bold text-white leading-snug"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {language === 'ta'
                    ? portalSettings.facultyNameTa
                    : portalSettings.facultyNameEn}
                </h1>
                <p className="font-mono text-[11px] text-[#D1FAE5]">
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
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#F59E0B]/50 bg-white p-5 sm:p-6 shadow-md space-y-4"
        >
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
              }}
              className={`rounded-lg py-2 text-xs sm:text-sm font-semibold transition-colors ${
                modeTab === 'signup'
                  ? 'bg-[#064E3B] text-white shadow-xs'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {strings.studentSignUpTab}
            </button>
          </div>

          {/* Reg No Input */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111827]">
              {strings.authorRegNoLabel}
            </label>
            <div className="relative">
              <IdCard className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
              <input
                type="text"
                value={regNo}
                onChange={(e) => {
                  setRegNo(e.target.value.toUpperCase());
                  setErrorMsg(null);
                }}
                placeholder="SEU/IS/22/001"
                data-testid="login_regno_input"
                className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 font-mono text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          {/* Registration extra fields */}
          {modeTab === 'signup' && (
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#111827]">
                  {strings.authorNameLabel}
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>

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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    {strings.hometownLabel}
                  </label>
                  <input
                    type="text"
                    value={hometown}
                    onChange={(e) => setHometown(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#111827]">
                    {strings.phoneLabel}
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                  />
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
                    className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {/* PIN Input */}
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#111827]">
              {strings.studentPinLabel}
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
              <input
                type="password"
                inputMode="numeric"
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setErrorMsg(null);
                }}
                data-testid="login_pin_input"
                className="w-full rounded-xl border border-[#E5E0D5] bg-white py-2.5 pl-10 pr-3 font-mono text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            data-testid="student_login_submit_btn"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#064E3B] py-3 text-sm font-bold text-white hover:bg-[#047857] transition-colors"
          >
            <Lock className="h-4 w-4" />
            <span>
              {modeTab === 'signin'
                ? strings.studentLoginButton
                : strings.createAccountButton}
            </span>
          </button>

          {modeTab === 'signin' && (
            <div className="border-t border-[#EDEAE2] pt-3 space-y-2">
              <p className="text-[11px] font-medium text-[#6B7280]">
                {strings.demoAccountsHint}
              </p>
              <div className="flex flex-wrap gap-2">
                {demoAccounts.map((d) => (
                  <button
                    key={d.reg}
                    type="button"
                    onClick={() => {
                      setRegNo(d.reg);
                      setPin('1234');
                      setErrorMsg(null);
                    }}
                    className="rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-2.5 py-1.5 font-mono text-[11px] font-semibold text-[#111827] hover:bg-[#ECFDF5] hover:border-[#047857] transition-colors"
                  >
                    {d.name} ({d.reg})
                  </button>
                ))}
              </div>
            </div>
          )}
        </form>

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
