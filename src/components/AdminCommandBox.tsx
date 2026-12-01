import React, { useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Send,
  TerminalSquare,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from './CommonComponents';
import { useFia } from '../store/FiaContext';
import {
  type AcademicTrackId,
  getTrackById,
} from '../types/models';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';

export type CommandTargetSection =
  | 'ANNOUNCEMENT'
  | 'POLL'
  | 'TIMETABLE'
  | 'TRACK_UPDATE'
  | 'NOTE'
  | 'BAITHUL_MAAL'
  | 'BRANDING';

export interface AdminCommandPlan {
  targetSection: CommandTargetSection;
  targetLabelEn: string;
  targetLabelTa: string;
  actionSummaryEn: string;
  actionSummaryTa: string;
  reasoningEn: string;
  reasoningTa: string;
  titleEn: string;
  titleTa: string;
  bodyEn: string;
  bodyTa: string;
  isUrgent: boolean;
  trackId: string;
  subjectCode: string;
  subjectName: string;
  startTime: string;
  endTime: string;
  lecturer: string;
  hallOrZoom: string;
  noteType: string;
  amountLkr: number;
  category: string;
  pollOptions: Array<{ id: string; textEn: string; textTa: string }>;
}

const EXAMPLE_COMMANDS = [
  {
    labelTa: 'அவசர அறிவிப்பு',
    labelEn: 'Urgent Notice',
    text: 'நாளை காலை 9 மணிக்கு நடைபெற இருந்த IBM 22013 Islamic Banking வகுப்பு Lecture Hall 03 இற்கு மாற்றப்பட்டுள்ளது என அவசர அறிவிப்பு போடு.',
  },
  {
    labelTa: 'வாக்கெடுப்பு (Poll)',
    labelEn: 'Batch Poll',
    text: 'Batch Iftar நிகழ்வு எந்த நாளில் வைக்கலாம் என Friday, Saturday, Sunday ஆகிய 3 தெரிவுகளுடன் மாணவர்களுக்கு Poll போடு.',
  },
  {
    labelTa: 'நேர அட்டவணை',
    labelEn: 'Timetable Slot',
    text: 'இன்று பிற்பகல் 2.00 PM முதல் 4.00 PM வரை ISC 22083 Contemporary Islamic Issues வகுப்பு Dr. M.I.M. Jazeel Hall 01-இல் நடைபெறும் என Timetable சேர்.',
  },
];

export const AdminCommandBox: React.FC = () => {
  const {
    language,
    strings,
    currentStudent,
    portalSettings,
    saveAlert,
    savePoll,
    saveTimetableSlot,
    saveTrackUpdate,
    saveSharedNote,
    saveTransaction,
    savePortalSettings,
    showFeedback,
  } = useFia();

  const [commandInput, setCommandInput] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [plan, setPlan] = useState<AdminCommandPlan | null>(null);
  const [attachmentDataUrl, setAttachmentDataUrl] = useState('');

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = commandInput.trim();
    if (trimmed.length < 3 || isAnalyzing) return;

    setIsAnalyzing(true);
    setErrorMsg(null);
    setPlan(null);

    const callEndpoint = async (url: string) => {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: trimmed, language }),
      });
      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`STATIC_HOST_${response.status}`);
      }
      const payload = (await response.json()) as {
        plan?: AdminCommandPlan;
        error?: string;
      };
      if (!response.ok || !payload.plan) {
        throw new Error(payload.error || strings.commandErrorGeneric);
      }
      return payload.plan;
    };

    try {
      let nextPlan: AdminCommandPlan;
      try {
        nextPlan = await callEndpoint('/api/admin-command');
      } catch (localErr) {
        const msg = localErr instanceof Error ? localErr.message : '';
        const isStaticMissingRoute =
          msg.startsWith('STATIC_HOST_') || msg.includes('Failed to fetch');
        if (!isStaticMissingRoute) {
          throw localErr;
        }
        const remoteUrl =
          import.meta.env.VITE_AI_API_URL ||
          'https://ais-pre-ptnddxhsierizivfk5jwuq-514725183523.asia-northeast1.run.app/api/admin-command';
        try {
          nextPlan = await callEndpoint(remoteUrl);
        } catch {
          throw new Error(
            language === 'ta'
              ? 'இந்த GitHub Pages இணைப்பில் AI server நேரடியாக இல்லை. AI Command Box பயன்படுத்த AI Studio App URL-ஐத் திறக்கவும் அல்லது AI Studio-வில் "Share App" இயக்கியுள்ளதா எனப் பார்க்கவும்.'
              : 'AI server route is not hosted on static GitHub Pages. Open the Shared App URL directly or ensure the AI Studio App is shared/deployed.'
          );
        }
      }

      setPlan(nextPlan);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : strings.commandErrorGeneric
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 900);
      setAttachmentDataUrl(dataUrl);
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const handleApproveAndApply = () => {
    if (!plan) return;
    const validTrack: AcademicTrackId = getTrackById(plan.trackId).id;

    switch (plan.targetSection) {
      case 'ANNOUNCEMENT': {
        saveAlert({
          titleEn: plan.titleEn || plan.titleTa || 'Batch Notice',
          titleTa: plan.titleTa || plan.titleEn || 'அறிவிப்பு',
          messageEn: plan.bodyEn || plan.bodyTa || '',
          messageTa: plan.bodyTa || plan.bodyEn || '',
          imageDataUrl: attachmentDataUrl.trim() || undefined,
          isUrgent: plan.isUrgent,
          timestampLabel: 'Just now',
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'POLL': {
        const opts =
          plan.pollOptions.length >= 2
            ? plan.pollOptions.slice(0, 6)
            : [
                { id: 'opt_1', textEn: 'Yes', textTa: 'ஆம்' },
                { id: 'opt_2', textEn: 'No', textTa: 'இல்லை' },
              ];
        savePoll({
          questionEn: plan.titleEn || plan.titleTa || 'Batch Poll',
          questionTa: plan.titleTa || plan.titleEn || 'மாணவர் வாக்கெடுப்பு',
          options: opts,
          isOpen: true,
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'TIMETABLE': {
        saveTimetableSlot({
          dayOfWeek: 'Today',
          startTime: plan.startTime || '08:30 AM',
          endTime: plan.endTime || '10:30 AM',
          subjectCode: plan.subjectCode || 'IBM 22013',
          subjectTitleEn: plan.titleEn || plan.subjectName || 'Lecture Session',
          subjectTitleTa: plan.titleTa || plan.titleEn || 'விரிவுரை',
          lecturer: plan.lecturer || 'FIA Lecturer',
          hallOrZoom: plan.hallOrZoom || 'FIA Lecture Hall 01',
          trackId: validTrack,
          isPersonal: false,
          ownerRegNo: '',
        });
        break;
      }

      case 'TRACK_UPDATE': {
        saveTrackUpdate({
          trackId: validTrack,
          titleEn: plan.titleEn || plan.titleTa || 'Track Update',
          titleTa: plan.titleTa || plan.titleEn || 'பிரிவு அறிவிப்பு',
          bodyEn: plan.bodyEn || plan.bodyTa || '',
          bodyTa: plan.bodyTa || plan.bodyEn || '',
          authorLeadName: plan.lecturer || currentStudent?.name || 'Admin',
          dateLabel: 'Just now',
          isImportant: plan.isUrgent,
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'NOTE': {
        saveSharedNote({
          title: plan.titleEn || plan.titleTa || 'Study Material',
          subjectCode: plan.subjectCode || 'IBM 22013',
          subjectName: plan.subjectName || plan.titleEn || 'Course Material',
          trackId: validTrack,
          noteType: plan.noteType || 'PDF • Study Note',
          linkOrContent: plan.bodyEn || plan.bodyTa || '',
          authorName: plan.lecturer || currentStudent?.name || 'Admin',
          authorRegNo: currentStudent?.regNo || 'SEU/IS/22/IC/000',
          dateLabel: 'Just now',
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'BAITHUL_MAAL': {
        saveTransaction({
          titleEn: plan.titleEn || plan.titleTa || 'Batch Transaction',
          titleTa: plan.titleTa || plan.titleEn || 'நிதியப் பதிவு',
          amountLkr: plan.amountLkr > 0 ? plan.amountLkr : 1000,
          isIncome: plan.isUrgent,
          category: plan.category || 'Batch Fund',
          dateLabel: 'Today',
          recordedBy: currentStudent?.name || 'Admin',
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'BRANDING': {
        savePortalSettings({
          ...portalSettings,
          batchBadgeEn: plan.titleEn || portalSettings.batchBadgeEn,
          batchBadgeTa: plan.titleTa || portalSettings.batchBadgeTa,
          facultyNameEn: plan.bodyEn || portalSettings.facultyNameEn,
          facultyNameTa: plan.bodyTa || portalSettings.facultyNameTa,
        });
        break;
      }
    }

    setPlan(null);
    setCommandInput('');
    setAttachmentDataUrl('');
    showFeedback(strings.commandApprovedToast);
  };

  return (
    <section
      data-testid="admin_command_box"
      className="rounded-2xl border border-[#F59E0B]/45 bg-white p-4 sm:p-5 shadow-xs space-y-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#022C22] text-[#FDE68A]">
            <TerminalSquare className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-[#064E3B]">
              {strings.commandBoxTitle}
            </h2>
            <p className="text-xs leading-relaxed text-[#4B5563]">
              {strings.commandBoxSubtitle}
            </p>
          </div>
        </div>
      </div>

      {/* Quick Example Prompts */}
      <div className="flex flex-wrap gap-1.5">
        {EXAMPLE_COMMANDS.map((ex) => (
          <button
            key={ex.labelEn}
            type="button"
            onClick={() => {
              setCommandInput(ex.text);
              setErrorMsg(null);
            }}
            className="whitespace-nowrap shrink-0 rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-2.5 py-1.5 text-[11px] font-semibold text-[#064E3B] hover:border-[#047857] hover:bg-[#ECFDF5] transition-colors"
          >
            {language === 'ta' ? ex.labelTa : ex.labelEn}
          </button>
        ))}
      </div>

      {/* Command Input Form */}
      <form onSubmit={handleAnalyze} className="space-y-3">
        <textarea
          rows={3}
          value={commandInput}
          onChange={(e) => {
            setCommandInput(e.target.value);
            if (errorMsg) setErrorMsg(null);
          }}
          placeholder={strings.commandBoxPlaceholder}
          data-testid="admin_command_input"
          className="w-full rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-3 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#064E3B] focus:bg-white focus:outline-none"
        />

        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] px-3 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F3F1EC] transition-colors">
              <Upload className="h-3.5 w-3.5 text-[#064E3B]" />
              <span>{strings.commandPhotoOptionalLabel}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {attachmentDataUrl && (
              <button
                type="button"
                onClick={() => setAttachmentDataUrl('')}
                className="inline-flex items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-2.5 py-1.5 text-xs font-semibold text-[#B91C1C]"
              >
                <X className="h-3.5 w-3.5" />
                <span>{strings.removePhotoButton}</span>
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isAnalyzing || commandInput.trim().length < 3}
            data-testid="admin_command_analyze_btn"
            className="inline-flex items-center gap-2 rounded-xl bg-[#064E3B] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#047857] disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
          >
            {isAnalyzing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4 text-[#FDE68A]" />
            )}
            <span>
              {isAnalyzing
                ? strings.commandBoxAnalyzingBtn
                : strings.commandBoxAnalyzeBtn}
            </span>
          </button>
        </div>
      </form>

      {attachmentDataUrl && (
        <div className="rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-2">
          <SafeImage
            src={attachmentDataUrl}
            alt="Command attachment preview"
            className="h-32 w-full rounded-lg object-cover"
          />
        </div>
      )}

      {errorMsg && (
        <div
          data-testid="admin_command_error"
          className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
        >
          {errorMsg}
        </div>
      )}

      {/* Mandatory Admin Approval Preview Card */}
      {plan && (
        <div
          data-testid="admin_command_preview_card"
          className="rounded-2xl border border-[#064E3B]/35 bg-[#ECFDF5]/60 p-4 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#064E3B]/15 pb-3">
            <h3 className="text-sm font-bold text-[#064E3B]">
              {strings.commandPreviewTitle}
            </h3>
            <span className="font-mono text-xs font-bold text-[#B45309]">
              {language === 'ta' ? plan.targetLabelTa : plan.targetLabelEn}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-1">
              <div className="font-semibold text-[#6B7280]">
                {strings.commandWhereLabel}
              </div>
              <div className="font-bold text-[#064E3B]">
                {plan.targetLabelTa} · {plan.targetLabelEn}
              </div>
              {plan.trackId && (
                <div className="font-mono text-[11px] text-[#B45309]">
                  Track: {getTrackById(plan.trackId).code}
                  {plan.subjectCode ? ` · ${plan.subjectCode}` : ''}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-1">
              <div className="font-semibold text-[#6B7280]">
                {strings.commandHowLabel}
              </div>
              <div className="font-medium text-[#111827] leading-relaxed">
                {language === 'ta' ? plan.actionSummaryTa : plan.actionSummaryEn}
              </div>
            </div>
          </div>

          {(plan.reasoningTa || plan.reasoningEn) && (
            <div className="rounded-xl border border-[#E5E0D5] bg-white/90 px-3 py-2 text-xs text-[#4B5563]">
              <span className="font-semibold text-[#111827]">
                {strings.commandReasoningLabel}:{' '}
              </span>
              {language === 'ta' ? plan.reasoningTa : plan.reasoningEn}
            </div>
          )}

          {/* Editable Easy English & Tamil Draft Preview */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#064E3B]">
                {strings.commandEasyEnglishLabel}
              </div>
              <input
                type="text"
                value={plan.titleEn}
                onChange={(e) =>
                  setPlan((prev) =>
                    prev ? { ...prev, titleEn: e.target.value } : prev
                  )
                }
                className="w-full rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs font-bold text-[#111827] focus:border-[#064E3B] focus:outline-none"
              />
              {(plan.bodyEn || plan.targetSection === 'ANNOUNCEMENT' || plan.targetSection === 'TRACK_UPDATE' || plan.targetSection === 'NOTE') && (
                <textarea
                  rows={2}
                  value={plan.bodyEn}
                  onChange={(e) =>
                    setPlan((prev) =>
                      prev ? { ...prev, bodyEn: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs text-[#4B5563] focus:border-[#064E3B] focus:outline-none"
                />
              )}
              {plan.targetSection === 'TIMETABLE' && (
                <div className="font-mono text-[11px] text-[#4B5563]">
                  {plan.startTime} – {plan.endTime} · {plan.lecturer} · {plan.hallOrZoom}
                </div>
              )}
              {plan.targetSection === 'BAITHUL_MAAL' && (
                <div className="font-mono text-[11px] font-bold text-[#064E3B]">
                  {plan.isUrgent ? 'Income (+)' : 'Expense (-)'} · LKR {plan.amountLkr.toLocaleString()} · {plan.category}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-2">
              <div className="text-[11px] font-bold text-[#B45309]">
                {strings.commandTamilLabel}
              </div>
              <input
                type="text"
                value={plan.titleTa}
                onChange={(e) =>
                  setPlan((prev) =>
                    prev ? { ...prev, titleTa: e.target.value } : prev
                  )
                }
                className="w-full rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs font-bold text-[#111827] focus:border-[#064E3B] focus:outline-none"
              />
              {(plan.bodyTa || plan.targetSection === 'ANNOUNCEMENT' || plan.targetSection === 'TRACK_UPDATE') && (
                <textarea
                  rows={2}
                  value={plan.bodyTa}
                  onChange={(e) =>
                    setPlan((prev) =>
                      prev ? { ...prev, bodyTa: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#E5E0D5] px-2.5 py-1.5 text-xs text-[#4B5563] focus:border-[#064E3B] focus:outline-none"
                />
              )}
              {plan.targetSection === 'POLL' && plan.pollOptions.length > 0 && (
                <div className="space-y-1 pt-1">
                  {plan.pollOptions.map((opt, idx) => (
                    <div
                      key={opt.id}
                      className="rounded-lg bg-[#FAF9F6] px-2.5 py-1 text-[11px] text-[#111827]"
                    >
                      {idx + 1}. {opt.textEn} / {opt.textTa}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => setPlan(null)}
              data-testid="admin_command_cancel_btn"
              className="rounded-xl border border-[#E5E0D5] bg-white px-4 py-2 text-xs font-semibold text-[#4B5563] hover:bg-[#F3F1EC] transition-colors"
            >
              {strings.commandCancelBtn}
            </button>
            <button
              type="button"
              onClick={handleApproveAndApply}
              data-testid="admin_command_approve_btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857] transition-colors"
            >
              <CheckCircle2 className="h-4 w-4 text-[#FDE68A]" />
              <span>{strings.commandApproveBtn}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
