import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Loader2,
  Mic,
  MicOff,
  Send,
  TerminalSquare,
  Upload,
  X,
} from 'lucide-react';
import { SafeImage } from './CommonComponents';
import { VoiceAudioPlayer, VoiceRecorderWidget } from './VoiceAudioComponents';
import { useFia } from '../store/FiaContext';
import {
  ACADEMIC_TRACKS,
  type AcademicTrackId,
  getTrackById,
} from '../types/models';
import { analyzeCommandForStaticHost } from '../utils/adminCommandParser';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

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

const SECTION_CHOICES: Array<{
  id: CommandTargetSection;
  labelEn: string;
  labelTa: string;
}> = [
  {
    id: 'ANNOUNCEMENT',
    labelEn: 'Pinned Announcements (Home)',
    labelTa: 'முக்கிய அறிவிப்புகள் (முகப்பு)',
  },
  {
    id: 'POLL',
    labelEn: 'Batch Polls (Home)',
    labelTa: 'மாணவர் வாக்கெடுப்பு (Polls)',
  },
  {
    id: 'TIMETABLE',
    labelEn: 'Official Timetable (Today)',
    labelTa: 'பீட நேர அட்டவணை (Timetable)',
  },
  {
    id: 'TRACK_UPDATE',
    labelEn: 'Track Updates (Leads Hub)',
    labelTa: 'பிரிவு அறிவிப்புகள் (Leads Hub)',
  },
  {
    id: 'NOTE',
    labelEn: 'Notes Hub (Study Materials)',
    labelTa: 'நோட்ஸ் தளம் (Notes Hub)',
  },
  {
    id: 'BAITHUL_MAAL',
    labelEn: 'Baithul Maal Ledger',
    labelTa: 'பைத்துல் மால் நிதியப் பதிவேடு',
  },
  {
    id: 'BRANDING',
    labelEn: 'Portal Title & Banner',
    labelTa: 'தளத் தலைப்பு & பேனர்',
  },
];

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
  const [voiceDataUrl, setVoiceDataUrl] = useState('');
  const [voiceDurationSec, setVoiceDurationSec] = useState(0);
  const [showVoicePanel, setShowVoicePanel] = useState(false);
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const speechSupported =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
        .SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
          .webkitSpeechRecognition
    );

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleToggleDictation = () => {
    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setErrorMsg(strings.voiceMicPermissionError);
      return;
    }

    try {
      const recognition = new SpeechCtor();
      recognition.lang = language === 'ta' ? 'ta-LK' : 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;

      const baseText = commandInput.trim();
      recognition.onresult = (event) => {
        let spoken = '';
        for (let i = 0; i < event.results.length; i += 1) {
          spoken += `${event.results[i][0]?.transcript ?? ''} `;
        }
        const combined = baseText
          ? `${baseText} ${spoken.trim()}`
          : spoken.trim();
        setCommandInput(combined);
      };
      recognition.onerror = () => {
        setIsDictating(false);
      };
      recognition.onend = () => {
        setIsDictating(false);
      };

      recognitionRef.current = recognition;
      setErrorMsg(null);
      setIsDictating(true);
      recognition.start();
    } catch {
      setIsDictating(false);
      setErrorMsg(strings.voiceMicPermissionError);
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = commandInput.trim();
    const hasVoice = Boolean(voiceDataUrl.trim());
    if ((trimmed.length < 3 && !hasVoice) || isAnalyzing) return;

    if (isDictating) {
      recognitionRef.current?.stop();
      setIsDictating(false);
    }

    setIsAnalyzing(true);
    setErrorMsg(null);
    setPlan(null);

    try {
      if (trimmed.length < 3 && hasVoice) {
        setPlan({
          targetSection: 'ANNOUNCEMENT',
          targetLabelEn: 'Pinned Announcements (Home)',
          targetLabelTa: 'முக்கிய அறிவிப்புகள் (முகப்பு)',
          actionSummaryEn:
            'Publish an Admin voice announcement directly in the Home Pink Alert & Urgent Updates banner.',
          actionSummaryTa:
            'முகப்பு Pink Alert & Urgent Updates பகுதியில் அட்மின் குரல் அறிவிப்பாகப் பதிவிடப்படும்.',
          reasoningEn:
            'Voice recording attached without text instructions — ready to publish as a voice notice.',
          reasoningTa:
            'குரல் பதிவு இணைக்கப்பட்டுள்ளதால் நேரடி குரல் அறிவிப்பாகத் தயாரிக்கப்பட்டுள்ளது.',
          titleEn: 'Admin Voice Announcement',
          titleTa: 'அட்மின் குரல் அறிவிப்பு',
          bodyEn: 'Listen to the important voice message from Admin below.',
          bodyTa: 'அட்மின் வெளியிட்ட முக்கிய குரல் செய்தியைக் கீழே கேளுங்கள்.',
          isUrgent: true,
          trackId: 'IS_GENERAL',
          subjectCode: '',
          subjectName: '',
          startTime: '',
          endTime: '',
          lecturer: '',
          hallOrZoom: '',
          noteType: 'PDF',
          amountLkr: 0,
          category: 'Batch Fund',
          pollOptions: [],
        });
        return;
      }

      const apiBase = import.meta.env.VITE_AI_API_URL?.trim();
      const endpoint = apiBase
        ? `${apiBase.replace(/\/$/, '')}/api/admin-command`
        : '/api/admin-command';

      let nextPlan: AdminCommandPlan | null = null;

      // On file:// / Capacitor / GitHub Pages static hosts, try server endpoint only over http(s)
      if (window.location.protocol.startsWith('http')) {
        try {
          const response = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ command: trimmed, language }),
          });
          const contentType = response.headers.get('content-type') || '';

          if (contentType.includes('application/json')) {
            const payload = (await response.json()) as {
              plan?: AdminCommandPlan;
              error?: string;
            };
            if (!response.ok || !payload.plan) {
              throw new Error(payload.error || strings.commandErrorGeneric);
            }
            nextPlan = payload.plan;
          }
          // Non-JSON / 404 HTML response means static hosting (e.g. GitHub Pages) -> seamless local mode below
        } catch (err) {
          // Propagate real server/API errors when JSON endpoint existed; otherwise fall through on static host network/404
          const msg = err instanceof Error ? err.message : '';
          if (
            msg &&
            !msg.includes('Failed to fetch') &&
            !msg.includes('NetworkError') &&
            !msg.includes('Load failed')
          ) {
            throw err;
          }
        }
      }

      if (!nextPlan) {
        nextPlan = await analyzeCommandForStaticHost(trimmed);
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

  const handleSectionChange = (section: CommandTargetSection) => {
    const meta = SECTION_CHOICES.find((c) => c.id === section);
    setPlan((prev) =>
      prev
        ? {
            ...prev,
            targetSection: section,
            targetLabelEn: meta?.labelEn ?? section,
            targetLabelTa: meta?.labelTa ?? section,
            pollOptions:
              section === 'POLL' && prev.pollOptions.length < 2
                ? [
                    { id: `opt_${Date.now()}_1`, textEn: 'Yes', textTa: 'ஆம்' },
                    { id: `opt_${Date.now()}_2`, textEn: 'No', textTa: 'இல்லை' },
                  ]
                : prev.pollOptions,
          }
        : prev
    );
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
          audioDataUrl: voiceDataUrl.trim() || undefined,
          audioDurationSec: voiceDataUrl.trim() ? voiceDurationSec : undefined,
          isUrgent: plan.isUrgent,
          timestampLabel: 'Just now',
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'POLL': {
        const opts = plan.pollOptions
          .map((o, idx) => ({
            id: o.id || `opt_${idx + 1}`,
            textEn: o.textEn.trim() || o.textTa.trim(),
            textTa: o.textTa.trim() || o.textEn.trim(),
          }))
          .filter((o) => o.textEn && o.textTa)
          .slice(0, 6);

        const finalOpts =
          opts.length >= 2
            ? opts
            : [
                { id: 'opt_1', textEn: 'Yes', textTa: 'ஆம்' },
                { id: 'opt_2', textEn: 'No', textTa: 'இல்லை' },
              ];
        savePoll({
          questionEn: plan.titleEn || plan.titleTa || 'Batch Poll',
          questionTa: plan.titleTa || plan.titleEn || 'மாணவர் வாக்கெடுப்பு',
          options: finalOpts,
          isOpen: true,
          createdAtMillis: Date.now(),
        });
        break;
      }

      case 'TIMETABLE': {
        saveTimetableSlot({
          dayOfWeek: 'Today',
          startTime: plan.startTime || '09:00 AM',
          endTime: plan.endTime || '11:00 AM',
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
    setVoiceDataUrl('');
    setVoiceDurationSec(0);
    setShowVoicePanel(false);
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
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleDictation}
                data-testid="admin_command_dictate_btn"
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                  isDictating
                    ? 'border-[#BE123C] bg-[#BE123C] text-white'
                    : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#0B253A] hover:bg-[#F3F1EC]'
                }`}
              >
                {isDictating ? (
                  <MicOff className="h-3.5 w-3.5" />
                ) : (
                  <Mic className="h-3.5 w-3.5 text-[#BE123C]" />
                )}
                <span>
                  {isDictating
                    ? strings.voiceDictateListeningBtn
                    : strings.voiceDictateStartBtn}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowVoicePanel((prev) => !prev)}
              data-testid="admin_command_voice_toggle_btn"
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                showVoicePanel || voiceDataUrl
                  ? 'border-[#BE123C]/40 bg-[#FFF1F2] text-[#BE123C]'
                  : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563] hover:bg-[#F3F1EC]'
              }`}
            >
              <Mic className="h-3.5 w-3.5 text-[#BE123C]" />
              <span>{strings.voiceRecordStartBtn}</span>
            </button>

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
            disabled={
              isAnalyzing ||
              (commandInput.trim().length < 3 && !voiceDataUrl.trim())
            }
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

      {(showVoicePanel || voiceDataUrl) && (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[#0B253A]">
            {strings.voiceAnnouncementLabel}
          </div>
          <VoiceRecorderWidget
            audioDataUrl={voiceDataUrl}
            audioDurationSec={voiceDurationSec}
            onChange={(nextUrl, nextSec) => {
              setVoiceDataUrl(nextUrl);
              setVoiceDurationSec(nextSec);
            }}
          />
        </div>
      )}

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
            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-1.5">
              <label className="block font-semibold text-[#6B7280]">
                {strings.commandWhereLabel}
              </label>
              <select
                value={plan.targetSection}
                onChange={(e) =>
                  handleSectionChange(e.target.value as CommandTargetSection)
                }
                className="w-full rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-2.5 py-1.5 text-xs font-bold text-[#064E3B] focus:border-[#064E3B] focus:outline-none"
              >
                {SECTION_CHOICES.map((choice) => (
                  <option key={choice.id} value={choice.id}>
                    {language === 'ta' ? choice.labelTa : choice.labelEn}
                  </option>
                ))}
              </select>

              {(plan.targetSection === 'TIMETABLE' ||
                plan.targetSection === 'TRACK_UPDATE' ||
                plan.targetSection === 'NOTE') && (
                <select
                  value={getTrackById(plan.trackId).id}
                  onChange={(e) =>
                    setPlan((prev) =>
                      prev ? { ...prev, trackId: e.target.value } : prev
                    )
                  }
                  className="w-full rounded-lg border border-[#E5E0D5] bg-white px-2.5 py-1 text-[11px] font-mono font-semibold text-[#B45309] focus:border-[#064E3B] focus:outline-none"
                >
                  {ACADEMIC_TRACKS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.code} · {language === 'ta' ? t.nameTa : t.nameEn}
                    </option>
                  ))}
                </select>
              )}

              {(plan.targetSection === 'ANNOUNCEMENT' ||
                plan.targetSection === 'TRACK_UPDATE') && (
                <label className="flex items-center gap-2 pt-1 text-[11px] font-semibold text-[#111827] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plan.isUrgent}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev ? { ...prev, isUrgent: e.target.checked } : prev
                      )
                    }
                    className="h-3.5 w-3.5 accent-[#064E3B]"
                  />
                  <span>{strings.markUrgentLabel}</span>
                </label>
              )}
            </div>

            <div className="rounded-xl border border-[#E5E0D5] bg-white p-3 space-y-1">
              <div className="font-semibold text-[#6B7280]">
                {strings.commandHowLabel}
              </div>
              <div className="font-medium text-[#111827] leading-relaxed">
                {language === 'ta' ? plan.actionSummaryTa : plan.actionSummaryEn}
              </div>
              {(plan.reasoningTa || plan.reasoningEn) && (
                <div className="pt-1 text-[11px] text-[#4B5563]">
                  {language === 'ta' ? plan.reasoningTa : plan.reasoningEn}
                </div>
              )}
            </div>
          </div>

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
              {(plan.bodyEn ||
                plan.targetSection === 'ANNOUNCEMENT' ||
                plan.targetSection === 'TRACK_UPDATE' ||
                plan.targetSection === 'NOTE' ||
                plan.targetSection === 'BRANDING') && (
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
                <div className="grid grid-cols-2 gap-1.5 pt-1">
                  <input
                    type="text"
                    value={plan.subjectCode}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev
                          ? { ...prev, subjectCode: e.target.value.toUpperCase() }
                          : prev
                      )
                    }
                    placeholder="IBM 22013"
                    className="rounded-lg border border-[#E5E0D5] px-2 py-1 font-mono text-[11px]"
                  />
                  <input
                    type="text"
                    value={plan.hallOrZoom}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev ? { ...prev, hallOrZoom: e.target.value } : prev
                      )
                    }
                    placeholder="Hall 01"
                    className="rounded-lg border border-[#E5E0D5] px-2 py-1 text-[11px]"
                  />
                  <input
                    type="text"
                    value={plan.startTime}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev ? { ...prev, startTime: e.target.value } : prev
                      )
                    }
                    placeholder="09:00 AM"
                    className="rounded-lg border border-[#E5E0D5] px-2 py-1 font-mono text-[11px]"
                  />
                  <input
                    type="text"
                    value={plan.endTime}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev ? { ...prev, endTime: e.target.value } : prev
                      )
                    }
                    placeholder="11:00 AM"
                    className="rounded-lg border border-[#E5E0D5] px-2 py-1 font-mono text-[11px]"
                  />
                </div>
              )}
              {plan.targetSection === 'BAITHUL_MAAL' && (
                <div className="flex items-center gap-2 pt-1">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={plan.amountLkr.toString()}
                    onChange={(e) =>
                      setPlan((prev) =>
                        prev
                          ? {
                              ...prev,
                              amountLkr:
                                Number.parseInt(
                                  e.target.value.replace(/\D/g, ''),
                                  10
                                ) || 0,
                            }
                          : prev
                      )
                    }
                    className="w-28 rounded-lg border border-[#E5E0D5] px-2 py-1 font-mono text-[11px] font-bold"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPlan((prev) =>
                        prev ? { ...prev, isUrgent: !prev.isUrgent } : prev
                      )
                    }
                    className="rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-bold text-[#064E3B]"
                  >
                    {plan.isUrgent ? 'Income (+)' : 'Expense (-)'}
                  </button>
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
              {(plan.bodyTa ||
                plan.targetSection === 'ANNOUNCEMENT' ||
                plan.targetSection === 'TRACK_UPDATE' ||
                plan.targetSection === 'BRANDING') && (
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
                <div className="space-y-1.5 pt-1">
                  {plan.pollOptions.map((opt, idx) => (
                    <div key={opt.id} className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={opt.textEn}
                        onChange={(e) =>
                          setPlan((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  pollOptions: prev.pollOptions.map((o, i) =>
                                    i === idx ? { ...o, textEn: e.target.value } : o
                                  ),
                                }
                              : prev
                          )
                        }
                        placeholder={`Option ${idx + 1} (EN)`}
                        className="rounded-lg border border-[#E5E0D5] px-2 py-1 text-[11px]"
                      />
                      <input
                        type="text"
                        value={opt.textTa}
                        onChange={(e) =>
                          setPlan((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  pollOptions: prev.pollOptions.map((o, i) =>
                                    i === idx ? { ...o, textTa: e.target.value } : o
                                  ),
                                }
                              : prev
                          )
                        }
                        placeholder={`தேர்வு ${idx + 1} (TA)`}
                        className="rounded-lg border border-[#E5E0D5] px-2 py-1 text-[11px]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {plan.targetSection === 'ANNOUNCEMENT' && voiceDataUrl && (
            <VoiceAudioPlayer
              src={voiceDataUrl}
              durationSec={voiceDurationSec}
              variant="admin"
            />
          )}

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
