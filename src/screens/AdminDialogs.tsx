import React, { useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { SafeImage } from '../components/CommonComponents';
import { Modal } from '../components/Modal';
import { VoiceRecorderWidget } from '../components/VoiceAudioComponents';
import { useFia } from '../store/FiaContext';
import { resizeImageFileToDataUrl } from '../utils/imageUtils';
import {
  ACADEMIC_TRACKS,
  type AcademicTrackId,
  type BaithulMaalTransaction,
  type BatchPoll,
  DEPARTMENTS,
  type DepartmentId,
  ELECTION_POSITIONS,
  type ElectionCandidate,
  type ElectionCommitteeMember,
  type ElectionPositionId,
  type PinnedAlert,
  type PollOption,
  type SharedNote,
  type StudentDirectoryEntry,
  type StudentDue,
  type TimetableEntry,
  type TrackLead,
  type TrackUpdate,
  getTrackById,
} from '../types/models';

const inputCls =
  'w-full rounded-xl border border-[#E5E0D5] bg-white px-3 py-2 text-sm text-[#111827] focus:border-[#064E3B] focus:outline-none disabled:bg-[#F3F1EC] disabled:text-[#6B7280]';
const labelCls = 'mb-1 block text-xs font-semibold text-[#111827]';

export const AdminAlertDialog: React.FC<{
  initial: PinnedAlert | null;
  onClose: () => void;
  onSave: (alert: Omit<PinnedAlert, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [titleTa, setTitleTa] = useState(initial?.titleTa ?? '');
  const [titleEn, setTitleEn] = useState(initial?.titleEn ?? '');
  const [msgTa, setMsgTa] = useState(initial?.messageTa ?? '');
  const [msgEn, setMsgEn] = useState(initial?.messageEn ?? '');
  const [imageDataUrl, setImageDataUrl] = useState(initial?.imageDataUrl ?? '');
  const [audioDataUrl, setAudioDataUrl] = useState(initial?.audioDataUrl ?? '');
  const [audioDurationSec, setAudioDurationSec] = useState<number>(
    initial?.audioDurationSec ?? 0
  );
  const [isUrgent, setIsUrgent] = useState(initial?.isUrgent ?? true);

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 900);
      setImageDataUrl(dataUrl);
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = () => {
    const hasAudio = Boolean(audioDataUrl.trim());
    const finalTitleTa =
      titleTa.trim() || titleEn.trim() || (hasAudio ? 'அட்மின் குரல் அறிவிப்பு' : '');
    const finalTitleEn =
      titleEn.trim() || titleTa.trim() || (hasAudio ? 'Admin Voice Announcement' : '');
    if (!finalTitleTa && !finalTitleEn) return;

    const finalMsgTa =
      msgTa.trim() ||
      msgEn.trim() ||
      (hasAudio ? 'கீழே உள்ள குரல் பதிவைக் கேளுங்கள்.' : finalTitleTa);
    const finalMsgEn =
      msgEn.trim() ||
      msgTa.trim() ||
      (hasAudio ? 'Listen to the voice announcement below.' : finalTitleEn);

    onSave({
      id: initial?.id,
      titleTa: finalTitleTa,
      titleEn: finalTitleEn,
      messageTa: finalMsgTa,
      messageEn: finalMsgEn,
      imageDataUrl: imageDataUrl.trim() || undefined,
      audioDataUrl: audioDataUrl.trim() || undefined,
      audioDurationSec: hasAudio ? audioDurationSec : undefined,
      isUrgent,
      timestampLabel: initial?.timestampLabel ?? 'Just now',
      createdAtMillis: initial?.createdAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.addAlertTitle}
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
            data-testid="save_alert_dialog_btn"
            className="rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
          >
            {strings.saveLabel}
          </button>
        </>
      }
    >
      <div>
        <label className={labelCls}>{strings.alertTitleTaLabel}</label>
        <input
          type="text"
          value={titleTa}
          onChange={(e) => setTitleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertTitleEnLabel}</label>
        <input
          type="text"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertBodyTaLabel}</label>
        <textarea
          rows={2}
          value={msgTa}
          onChange={(e) => setMsgTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertBodyEnLabel}</label>
        <textarea
          rows={2}
          value={msgEn}
          onChange={(e) => setMsgEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertPhotoLabel}</label>
        <div className="space-y-2 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-3">
          {imageDataUrl.trim() && (
            <SafeImage
              src={imageDataUrl}
              alt="Announcement preview"
              className="h-36 w-full rounded-lg border border-[#E5E0D5] object-cover"
            />
          )}
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#064E3B] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#047857]">
              <Upload className="h-3.5 w-3.5" />
              <span>{strings.uploadImageButton}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                data-testid="admin_alert_photo_input"
                className="hidden"
              />
            </label>
            {imageDataUrl.trim() && (
              <button
                type="button"
                onClick={() => setImageDataUrl('')}
                className="rounded-lg border border-[#FCA5A5] bg-[#FEE2E2] px-3 py-1.5 text-xs font-bold text-[#B91C1C]"
              >
                {strings.removePhotoButton}
              </button>
            )}
          </div>
          <input
            type="text"
            value={imageDataUrl}
            onChange={(e) => setImageDataUrl(e.target.value)}
            placeholder={strings.imageUrlPlaceholder}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>{strings.voiceAnnouncementLabel}</label>
        <VoiceRecorderWidget
          audioDataUrl={audioDataUrl}
          audioDurationSec={audioDurationSec}
          onChange={(nextUrl, nextSec) => {
            setAudioDataUrl(nextUrl);
            setAudioDurationSec(nextSec);
          }}
        />
      </div>
      <label className="flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
        <input
          type="checkbox"
          checked={isUrgent}
          onChange={(e) => setIsUrgent(e.target.checked)}
          className="h-4 w-4 accent-[#064E3B]"
        />
        <span>{strings.markUrgentLabel}</span>
      </label>
    </Modal>
  );
};

export const AdminTimetableDialog: React.FC<{
  initial: TimetableEntry | null;
  onClose: () => void;
  onSave: (entry: Omit<TimetableEntry, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [code, setCode] = useState(initial?.subjectCode ?? 'ISC 22083');
  const [titleTa, setTitleTa] = useState(initial?.subjectTitleTa ?? '');
  const [titleEn, setTitleEn] = useState(initial?.subjectTitleEn ?? '');
  const [start, setStart] = useState(initial?.startTime ?? '02:00 PM');
  const [end, setEnd] = useState(initial?.endTime ?? '04:00 PM');
  const [lecturer, setLecturer] = useState(
    initial?.lecturer ?? 'Dr. M.I.M. Jazeel'
  );
  const [hall, setHall] = useState(
    initial?.hallOrZoom ?? 'FIA Lecture Hall 01'
  );
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_GENERAL'
  );

  const handleSave = () => {
    if (!titleTa.trim() && !titleEn.trim()) return;
    onSave({
      id: initial?.id,
      dayOfWeek: initial?.dayOfWeek ?? 'Today',
      startTime: start.trim(),
      endTime: end.trim(),
      subjectCode: code.trim().toUpperCase(),
      subjectTitleTa: titleTa.trim() || titleEn.trim(),
      subjectTitleEn: titleEn.trim() || titleTa.trim(),
      lecturer: lecturer.trim(),
      hallOrZoom: hall.trim(),
      trackId,
      isPersonal: false,
      ownerRegNo: '',
    });
  };

  return (
    <Modal
      title={strings.addOfficialClassTitle}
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
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div>
        <label className={labelCls}>{strings.subjectCodeLabel}</label>
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertTitleTaLabel}</label>
        <input
          type="text"
          value={titleTa}
          onChange={(e) => setTitleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertTitleEnLabel}</label>
        <input
          type="text"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>{strings.startTimeLabel}</label>
          <input
            type="text"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>{strings.endTimeLabel}</label>
          <input
            type="text"
            value={end}
            onChange={(e) => setEnd(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>{strings.lecturerLabel}</label>
        <input
          type="text"
          value={lecturer}
          onChange={(e) => setLecturer(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.hallOrZoomLabel}</label>
        <input
          type="text"
          value={hall}
          onChange={(e) => setHall(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminLeadDialog: React.FC<{
  initial: TrackLead | null;
  onClose: () => void;
  onSave: (lead: Omit<TrackLead, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_GENERAL'
  );
  const [name, setName] = useState(initial?.name ?? '');
  const [regNo, setRegNo] = useState(initial?.regNo ?? 'SEU/IS/22/IC/');
  const [roleTa, setRoleTa] = useState(
    initial?.roleTa ?? 'பிரிவு ஒருங்கிணைப்பாளர்'
  );
  const [roleEn, setRoleEn] = useState(initial?.roleEn ?? 'Track Coordinator');
  const [phone, setPhone] = useState(initial?.phone ?? '077 ');

  const handleSave = () => {
    if (!name.trim() || !regNo.trim()) return;
    const cleanReg = regNo.trim().toUpperCase();
    onSave({
      id: initial?.id,
      trackId,
      name: name.trim(),
      regNo: cleanReg,
      roleTa: roleTa.trim(),
      roleEn: roleEn.trim(),
      phone: phone.trim(),
      email: `${cleanReg.toLowerCase().replace(/\//g, '.')}@seu.ac.lk`,
    });
  };

  return (
    <Modal
      title={strings.manageLeadsTitle}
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
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div>
        <label className={labelCls}>{strings.leadNameLabel}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.authorRegNoLabel}</label>
        <input
          type="text"
          value={regNo}
          onChange={(e) => setRegNo(e.target.value.toUpperCase())}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.roleTitleTaLabel}</label>
        <input
          type="text"
          value={roleTa}
          onChange={(e) => setRoleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.roleTitleEnLabel}</label>
        <input
          type="text"
          value={roleEn}
          onChange={(e) => setRoleEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.phoneLabel}</label>
        <input
          type="text"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminTrackUpdateDialog: React.FC<{
  initial: TrackUpdate | null;
  onClose: () => void;
  onSave: (update: Omit<TrackUpdate, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_SPEC_1'
  );
  const [leadName, setLeadName] = useState(initial?.authorLeadName ?? '');
  const [titleTa, setTitleTa] = useState(initial?.titleTa ?? '');
  const [titleEn, setTitleEn] = useState(initial?.titleEn ?? '');
  const [bodyTa, setBodyTa] = useState(initial?.bodyTa ?? '');
  const [bodyEn, setBodyEn] = useState(initial?.bodyEn ?? '');
  const [important, setImportant] = useState(initial?.isImportant ?? true);

  const handleSave = () => {
    if (!titleTa.trim() && !titleEn.trim()) return;
    onSave({
      id: initial?.id,
      trackId,
      titleTa: titleTa.trim() || titleEn.trim(),
      titleEn: titleEn.trim() || titleTa.trim(),
      bodyTa: bodyTa.trim() || bodyEn.trim(),
      bodyEn: bodyEn.trim() || bodyTa.trim(),
      authorLeadName: leadName.trim() || 'Track Lead',
      dateLabel: initial?.dateLabel ?? 'Just now',
      isImportant: important,
      createdAtMillis: initial?.createdAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.postLeadUpdateTitle}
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
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div>
        <label className={labelCls}>{strings.leadNameLabel}</label>
        <input
          type="text"
          value={leadName}
          onChange={(e) => setLeadName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertTitleTaLabel}</label>
        <input
          type="text"
          value={titleTa}
          onChange={(e) => setTitleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertTitleEnLabel}</label>
        <input
          type="text"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertBodyTaLabel}</label>
        <textarea
          rows={2}
          value={bodyTa}
          onChange={(e) => setBodyTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.alertBodyEnLabel}</label>
        <textarea
          rows={2}
          value={bodyEn}
          onChange={(e) => setBodyEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <label className="flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
        <input
          type="checkbox"
          checked={important}
          onChange={(e) => setImportant(e.target.checked)}
          className="h-4 w-4 accent-[#064E3B]"
        />
        <span>{strings.markUrgentLabel}</span>
      </label>
    </Modal>
  );
};

export const AdminNoteDialog: React.FC<{
  initial: SharedNote | null;
  onClose: () => void;
  onSave: (note: Omit<SharedNote, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [title, setTitle] = useState(initial?.title ?? '');
  const [subjectCode, setSubjectCode] = useState(
    initial?.subjectCode ?? 'IBM 22013'
  );
  const [subjectName, setSubjectName] = useState(initial?.subjectName ?? '');
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_GENERAL'
  );
  const [noteType, setNoteType] = useState(
    initial?.noteType ?? 'PDF • Google Drive'
  );
  const [content, setContent] = useState(initial?.linkOrContent ?? '');
  const [authorName, setAuthorName] = useState(initial?.authorName ?? 'Admin');
  const [authorReg, setAuthorReg] = useState(
    initial?.authorRegNo ?? 'SEU/IS/22/IC/000'
  );

  const handleSave = () => {
    if (!title.trim() || !subjectName.trim()) return;
    onSave({
      id: initial?.id,
      title: title.trim(),
      subjectName: subjectName.trim(),
      subjectCode: subjectCode.trim().toUpperCase(),
      trackId,
      noteType: noteType.trim(),
      linkOrContent: content.trim(),
      authorName: authorName.trim(),
      authorRegNo: authorReg.trim().toUpperCase(),
      dateLabel: initial?.dateLabel ?? 'Edited',
      createdAtMillis: initial?.createdAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.manageNotesTitle}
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
        <label className={labelCls}>{strings.noteTitleLabel}</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="grid grid-cols-5 gap-2.5">
        <div className="col-span-2">
          <label className={labelCls}>Code</label>
          <input
            type="text"
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            className={inputCls}
          />
        </div>
        <div className="col-span-3">
          <label className={labelCls}>{strings.noteSubjectLabel}</label>
          <input
            type="text"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div>
        <label className={labelCls}>{strings.noteTypeLabel}</label>
        <input
          type="text"
          value={noteType}
          onChange={(e) => setNoteType(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.noteLinkOrDetailsLabel}</label>
        <textarea
          rows={2}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>{strings.authorNameLabel}</label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>{strings.authorRegNoLabel}</label>
          <input
            type="text"
            value={authorReg}
            onChange={(e) => setAuthorReg(e.target.value.toUpperCase())}
            className={inputCls}
          />
        </div>
      </div>
    </Modal>
  );
};

export const AdminTransactionDialog: React.FC<{
  initial: BaithulMaalTransaction | null;
  onClose: () => void;
  onSave: (tx: Omit<BaithulMaalTransaction, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [titleTa, setTitleTa] = useState(initial?.titleTa ?? '');
  const [titleEn, setTitleEn] = useState(initial?.titleEn ?? '');
  const [amount, setAmount] = useState(
    initial ? Math.round(initial.amountLkr).toString() : ''
  );
  const [isIncome, setIsIncome] = useState(initial?.isIncome ?? true);
  const [category, setCategory] = useState(initial?.category ?? 'Batch Dues');

  const handleSave = () => {
    const amt = Number.parseFloat(amount) || 0;
    if (amt <= 0 || (!titleTa.trim() && !titleEn.trim())) return;
    onSave({
      id: initial?.id,
      titleTa: titleTa.trim() || titleEn.trim(),
      titleEn: titleEn.trim() || titleTa.trim(),
      amountLkr: amt,
      isIncome,
      category: category.trim() || 'General',
      dateLabel: initial?.dateLabel ?? 'Today',
      recordedBy: initial?.recordedBy ?? 'Admin / Treasurer',
      createdAtMillis: initial?.createdAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.addTransactionTitle}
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
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setIsIncome(true)}
          className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
            isIncome
              ? 'border-[#064E3B] bg-[#064E3B] text-white'
              : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
          }`}
        >
          {strings.incomeOption}
        </button>
        <button
          type="button"
          onClick={() => setIsIncome(false)}
          className={`flex-1 rounded-xl border py-2 text-xs font-bold ${
            !isIncome
              ? 'border-[#064E3B] bg-[#064E3B] text-white'
              : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
          }`}
        >
          {strings.expenseOption}
        </button>
      </div>
      <div>
        <label className={labelCls}>{strings.txTitleTaLabel}</label>
        <input
          type="text"
          value={titleTa}
          onChange={(e) => setTitleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.txTitleEnLabel}</label>
        <input
          type="text"
          value={titleEn}
          onChange={(e) => setTitleEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.amountLkrLabel}</label>
        <input
          type="text"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/[^0-9.]/g, ''))}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>Category</label>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminStudentDueDialog: React.FC<{
  initial: StudentDue | null;
  onClose: () => void;
  onSave: (due: StudentDue) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [regNo, setRegNo] = useState(initial?.regNo ?? 'SEU/IS/22/IC/');
  const [name, setName] = useState(initial?.studentName ?? '');
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_GENERAL'
  );
  const [totalFee, setTotalFee] = useState(
    initial ? Math.round(initial.totalFeeLkr).toString() : '3000'
  );
  const [paid, setPaid] = useState(
    initial ? Math.round(initial.paidLkr).toString() : '0'
  );
  const [remarksTa, setRemarksTa] = useState(initial?.remarksTa ?? '');
  const [remarksEn, setRemarksEn] = useState(initial?.remarksEn ?? '');

  const handleSave = () => {
    const tot = Number.parseFloat(totalFee) || 3000;
    const pd = Math.min(tot, Math.max(0, Number.parseFloat(paid) || 0));
    if (!regNo.trim() || !name.trim()) return;
    onSave({
      regNo: regNo.trim().toUpperCase(),
      studentName: name.trim(),
      trackId,
      totalFeeLkr: tot,
      paidLkr: pd,
      lastPaidDate: 'Today',
      remarksTa:
        remarksTa.trim() ||
        (tot - pd <= 0 ? 'முழுமையாகச் செலுத்தப்பட்டது' : 'நிலுவை உள்ளது'),
      remarksEn:
        remarksEn.trim() ||
        (tot - pd <= 0 ? 'All dues cleared' : 'Balance pending'),
    });
  };

  return (
    <Modal
      title={strings.updateStudentDueTitle}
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
        <label className={labelCls}>{strings.authorRegNoLabel}</label>
        <input
          type="text"
          disabled={initial !== null}
          value={regNo}
          onChange={(e) => setRegNo(e.target.value.toUpperCase())}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.authorNameLabel}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>{strings.totalFeeLabel}</label>
          <input
            type="text"
            inputMode="numeric"
            value={totalFee}
            onChange={(e) => setTotalFee(e.target.value.replace(/\D/g, ''))}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>{strings.paidAmountLabel}</label>
          <input
            type="text"
            inputMode="numeric"
            value={paid}
            onChange={(e) => setPaid(e.target.value.replace(/\D/g, ''))}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>{strings.remarksTaLabel}</label>
        <input
          type="text"
          value={remarksTa}
          onChange={(e) => setRemarksTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.remarksEnLabel}</label>
        <input
          type="text"
          value={remarksEn}
          onChange={(e) => setRemarksEn(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminCandidateDialog: React.FC<{
  initial: ElectionCandidate | null;
  onClose: () => void;
  onSave: (candidate: Omit<ElectionCandidate, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [name, setName] = useState(initial?.name ?? '');
  const [regNo, setRegNo] = useState(initial?.regNo ?? 'SEU/IS/22/IC/');
  const [positionId, setPositionId] = useState<ElectionPositionId>(
    (ELECTION_POSITIONS.find((p) => p.id === initial?.positionId)?.id ??
      'PRESIDENT') as ElectionPositionId
  );
  const [deptId, setDeptId] = useState<DepartmentId>(
    (DEPARTMENTS.find((d) => d.id === initial?.departmentId)?.id ??
      'ISLAMIC_STUDIES') as DepartmentId
  );
  const [manifestoTa, setManifestoTa] = useState(initial?.manifestoTa ?? '');
  const [manifestoEn, setManifestoEn] = useState(initial?.manifestoEn ?? '');
  const [avatarKey, setAvatarKey] = useState(initial?.avatarKey ?? 'male_1');
  const [votes, setVotes] = useState((initial?.voteCount ?? 0).toString());

  const resolvedPreviewSrc =
    avatarKey.startsWith('data:') ||
    avatarKey.startsWith('http') ||
    avatarKey.startsWith('/')
      ? avatarKey
      : avatarKey === 'female_1'
        ? '/images/img_candidate_female_1.jpg'
        : avatarKey === 'male_2'
          ? '/images/img_candidate_male_2.jpg'
          : '/images/img_candidate_male_1.jpg';

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 320);
      setAvatarKey(dataUrl);
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = () => {
    if (!name.trim() || !regNo.trim()) return;
    onSave({
      id: initial?.id,
      name: name.trim(),
      regNo: regNo.trim().toUpperCase(),
      positionId,
      departmentId: deptId,
      manifestoTa: manifestoTa.trim() || manifestoEn.trim(),
      manifestoEn: manifestoEn.trim() || manifestoTa.trim(),
      avatarKey: avatarKey.trim() || 'male_1',
      voteCount: Number.parseInt(votes, 10) || 0,
    });
  };

  return (
    <Modal
      title={strings.manageCandidatesTitle}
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
        <label className={labelCls}>{strings.authorNameLabel}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.authorRegNoLabel}</label>
        <input
          type="text"
          value={regNo}
          onChange={(e) => setRegNo(e.target.value.toUpperCase())}
          className={inputCls}
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ELECTION_POSITIONS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPositionId(p.id)}
            className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
              positionId === p.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {p.nameEn}
          </button>
        ))}
      </div>
      <div className="flex gap-2">
        {DEPARTMENTS.map((d) => (
          <button
            key={d.id}
            type="button"
            onClick={() => setDeptId(d.id)}
            className={`rounded-lg border px-3 py-1 text-xs font-semibold ${
              deptId === d.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {d.shortCode}
          </button>
        ))}
      </div>
      <div>
        <label className={labelCls}>{strings.manifestoTaLabel}</label>
        <textarea
          rows={2}
          value={manifestoTa}
          onChange={(e) => setManifestoTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.manifestoEnLabel}</label>
        <textarea
          rows={2}
          value={manifestoEn}
          onChange={(e) => setManifestoEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.candidatePhotoLabel}</label>
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-3">
          <SafeImage
            src={resolvedPreviewSrc}
            alt={name || 'Candidate'}
            className="h-12 w-12 shrink-0 rounded-full border-2 border-[#F59E0B] object-cover"
          />
          <div className="flex flex-wrap items-center gap-1.5 flex-1">
            {[
              { id: 'male_1', label: 'Avatar 1' },
              { id: 'male_2', label: 'Avatar 2' },
              { id: 'female_1', label: 'Avatar 3' },
            ].map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setAvatarKey(preset.id)}
                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                  avatarKey === preset.id
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#4B5563]'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#F59E0B]/60 bg-[#FEF3C7] px-2.5 py-1 text-xs font-bold text-[#B45309] hover:bg-[#FDE68A]">
              <Upload className="h-3.5 w-3.5" />
              <span>{strings.uploadImageButton}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>
      <div>
        <label className={labelCls}>{strings.votesLabel}</label>
        <input
          type="text"
          inputMode="numeric"
          value={votes}
          onChange={(e) => setVotes(e.target.value.replace(/\D/g, ''))}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminStudentAccountDialog: React.FC<{
  initial: StudentDirectoryEntry | null;
  onClose: () => void;
  onSave: (student: StudentDirectoryEntry) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [regNo, setRegNo] = useState(initial?.regNo ?? 'SEU/IS/22/IC/');
  const [name, setName] = useState(initial?.name ?? '');
  const [trackId, setTrackId] = useState<AcademicTrackId>(
    initial ? getTrackById(initial.trackId).id : 'IS_GENERAL'
  );
  const [hometown, setHometown] = useState(initial?.hometown ?? '');
  const [phone, setPhone] = useState(initial?.phone ?? '');
  const [email, setEmail] = useState(initial?.email ?? '');
  const [roleTa, setRoleTa] = useState(initial?.roleBadgeTa ?? 'மாணவர்');
  const [roleEn, setRoleEn] = useState(initial?.roleBadgeEn ?? 'Student');
  const [pinCode, setPinCode] = useState(initial?.pinCode ?? '1234');
  const [photoDataUrl, setPhotoDataUrl] = useState(initial?.photoDataUrl ?? '');

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 400);
      setPhotoDataUrl(dataUrl);
    } catch {
      // Ignore invalid image file
    } finally {
      e.target.value = '';
    }
  };

  const handleSave = () => {
    if (!regNo.trim() || !name.trim()) return;
    onSave({
      regNo: regNo.trim().toUpperCase(),
      name: name.trim(),
      trackId,
      hometown: hometown.trim() || 'Oluvil',
      phone: phone.trim() || '077 000 0000',
      email: email.trim().toLowerCase() || undefined,
      roleBadgeTa: roleTa.trim() || 'மாணவர்',
      roleBadgeEn: roleEn.trim() || 'Student',
      pinCode: pinCode.trim() || '1234',
      ownerUid: initial?.ownerUid,
      ...(initial?.photoDataUrl !== undefined || photoDataUrl
        ? { photoDataUrl }
        : {}),
    });
  };

  return (
    <Modal
      title={strings.manageStudentsTitle}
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
      <div className="flex items-center gap-3 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-3">
        {photoDataUrl ? (
          <SafeImage
            src={photoDataUrl}
            alt={name || regNo}
            className="h-12 w-12 shrink-0 rounded-xl object-cover ring-1 ring-[#E9B44C]"
          />
        ) : (
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#064E3B] text-xs font-bold text-[#FDE68A]">
            {(name || 'ST').slice(0, 2).toUpperCase()}
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="text-xs font-semibold text-[#111827]">
            {strings.optionalProfilePhotoLabel}
          </div>
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#064E3B]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#064E3B] hover:bg-[#ECFDF5]">
              <Upload className="h-3.5 w-3.5" />
              <span>
                {photoDataUrl
                  ? strings.changeProfilePhotoBtn
                  : strings.uploadProfilePhotoBtn}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
              />
            </label>
            {photoDataUrl && (
              <button
                type="button"
                onClick={() => setPhotoDataUrl('')}
                className="inline-flex items-center gap-1 rounded-lg border border-[#B91C1C]/30 bg-white px-2.5 py-1 text-xs font-semibold text-[#B91C1C] hover:bg-[#FEE2E2]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>{strings.removeProfilePhotoBtn}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div>
        <label className={labelCls}>{strings.authorRegNoLabel}</label>
        <input
          type="text"
          disabled={initial !== null}
          value={regNo}
          onChange={(e) => setRegNo(e.target.value.toUpperCase())}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.authorNameLabel}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTrackId(t.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              trackId === t.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {t.code}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>{strings.hometownLabel}</label>
          <input
            type="text"
            value={hometown}
            onChange={(e) => setHometown(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>{strings.phoneLabel}</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>{strings.roleTitleTaLabel}</label>
          <input
            type="text"
            value={roleTa}
            onChange={(e) => setRoleTa(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>{strings.roleTitleEnLabel}</label>
          <input
            type="text"
            value={roleEn}
            onChange={(e) => setRoleEn(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>{strings.emailLabel}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="student@gmail.com"
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.studentPinLabel}</label>
        <input
          type="text"
          inputMode="numeric"
          value={pinCode}
          onChange={(e) => setPinCode(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminCommitteeMemberDialog: React.FC<{
  initial: ElectionCommitteeMember | null;
  directory: StudentDirectoryEntry[];
  onClose: () => void;
  onSave: (member: ElectionCommitteeMember) => void;
}> = ({ initial, directory, onClose, onSave }) => {
  const { strings } = useFia();
  const [regNo, setRegNo] = useState(initial?.regNo ?? 'SEU/IS/22/IC/');
  const [name, setName] = useState(initial?.name ?? '');
  const [roleTa, setRoleTa] = useState(
    initial?.roleTa ?? 'தேர்தல் கண்காணிப்பாளர்'
  );
  const [roleEn, setRoleEn] = useState(
    initial?.roleEn ?? 'Election Observer'
  );

  const handleSave = () => {
    if (!regNo.trim() || !name.trim()) return;
    onSave({
      regNo: regNo.trim().toUpperCase(),
      name: name.trim(),
      roleTa: roleTa.trim() || 'தேர்தல் குழு உறுப்பினர்',
      roleEn: roleEn.trim() || 'Committee Member',
      appointedAtMillis: initial?.appointedAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.appointCommitteeMemberTitle}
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
      {initial === null && directory.length > 0 && (
        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
          {directory.map((student) => (
            <button
              key={student.regNo}
              type="button"
              onClick={() => {
                setRegNo(student.regNo);
                setName(student.name);
              }}
              className={`rounded-lg border px-2 py-1 font-mono text-[11px] font-semibold ${
                regNo.toUpperCase() === student.regNo.toUpperCase()
                  ? 'border-[#064E3B] bg-[#064E3B] text-white'
                  : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
              }`}
            >
              {student.regNo.slice(-6)} • {student.name.split(' ')[0]}
            </button>
          ))}
        </div>
      )}
      <div>
        <label className={labelCls}>{strings.authorRegNoLabel}</label>
        <input
          type="text"
          disabled={initial !== null}
          value={regNo}
          onChange={(e) => setRegNo(e.target.value.toUpperCase())}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.authorNameLabel}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.roleTitleTaLabel}</label>
        <input
          type="text"
          value={roleTa}
          onChange={(e) => setRoleTa(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.roleTitleEnLabel}</label>
        <input
          type="text"
          value={roleEn}
          onChange={(e) => setRoleEn(e.target.value)}
          className={inputCls}
        />
      </div>
    </Modal>
  );
};

export const AdminReleaseTimeDialog: React.FC<{
  currentReleaseMillis: number;
  onClose: () => void;
  onSave: (millis: number) => void;
}> = ({ currentReleaseMillis, onClose, onSave }) => {
  const { strings } = useFia();
  const seedDate = new Date(
    currentReleaseMillis > 0 ? currentReleaseMillis : Date.now() + 2 * 60 * 60 * 1000
  );
  const pad = (n: number) => String(n).padStart(2, '0');
  const [dateStr, setDateStr] = useState(
    `${seedDate.getFullYear()}-${pad(seedDate.getMonth() + 1)}-${pad(seedDate.getDate())}`
  );
  const [timeStr, setTimeStr] = useState(
    `${pad(seedDate.getHours())}:${pad(seedDate.getMinutes())}`
  );
  const [hasError, setHasError] = useState(false);

  const handleSave = () => {
    const matchDate = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
    const matchTime = /^(\d{2}):(\d{2})$/.exec(timeStr.trim());
    if (!matchDate || !matchTime) {
      setHasError(true);
      return;
    }
    const yr = Number(matchDate[1]);
    const mo = Number(matchDate[2]) - 1;
    const dy = Number(matchDate[3]);
    const hr = Number(matchTime[1]);
    const mn = Number(matchTime[2]);
    const parsed = new Date(yr, mo, dy, hr, mn, 0, 0);
    if (
      Number.isNaN(parsed.getTime()) ||
      parsed.getFullYear() !== yr ||
      parsed.getMonth() !== mo ||
      parsed.getDate() !== dy ||
      hr > 23 ||
      mn > 59
    ) {
      setHasError(true);
      return;
    }
    onSave(parsed.getTime());
  };

  return (
    <Modal
      title={strings.customReleaseDialogTitle}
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
        <label className={labelCls}>{strings.dateYmdLabel}</label>
        <input
          type="text"
          value={dateStr}
          onChange={(e) => {
            setDateStr(e.target.value);
            setHasError(false);
          }}
          placeholder="YYYY-MM-DD"
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.timeHmLabel}</label>
        <input
          type="text"
          value={timeStr}
          onChange={(e) => {
            setTimeStr(e.target.value);
            setHasError(false);
          }}
          placeholder="HH:mm"
          className={inputCls}
        />
      </div>
      {hasError && (
        <div className="text-xs font-medium text-[#B91C1C]">
          {strings.invalidDateTimeError}
        </div>
      )}
    </Modal>
  );
};

export const AdminPollDialog: React.FC<{
  initial: BatchPoll | null;
  onClose: () => void;
  onSave: (poll: Omit<BatchPoll, 'id'> & { id?: number }) => void;
}> = ({ initial, onClose, onSave }) => {
  const { strings } = useFia();
  const [questionTa, setQuestionTa] = useState(initial?.questionTa ?? '');
  const [questionEn, setQuestionEn] = useState(initial?.questionEn ?? '');
  const [isOpen, setIsOpen] = useState(initial?.isOpen ?? true);
  const [options, setOptions] = useState<PollOption[]>(
    initial?.options?.length
      ? initial.options
      : [
          { id: 'opt_1', textTa: '', textEn: '' },
          { id: 'opt_2', textTa: '', textEn: '' },
        ]
  );

  const handleOptionChange = (
    idx: number,
    field: 'textTa' | 'textEn',
    value: string
  ) => {
    setOptions((prev) =>
      prev.map((opt, i) => (i === idx ? { ...opt, [field]: value } : opt))
    );
  };

  const handleAddOption = () => {
    if (options.length >= 6) return;
    setOptions((prev) => [
      ...prev,
      { id: `opt_${Date.now()}_${prev.length + 1}`, textTa: '', textEn: '' },
    ]);
  };

  const handleRemoveOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = () => {
    if (!questionTa.trim() && !questionEn.trim()) return;
    const cleanedOptions = options
      .map((opt, idx) => {
        const ta = opt.textTa.trim();
        const en = opt.textEn.trim();
        return {
          id: opt.id.trim() || `opt_${idx + 1}`,
          textTa: ta || en,
          textEn: en || ta,
        };
      })
      .filter((opt) => opt.textTa.length > 0 && opt.textEn.length > 0)
      .slice(0, 6);

    if (cleanedOptions.length < 2) return;

    onSave({
      id: initial?.id,
      questionTa: questionTa.trim() || questionEn.trim(),
      questionEn: questionEn.trim() || questionTa.trim(),
      options: cleanedOptions,
      isOpen,
      createdAtMillis: initial?.createdAtMillis ?? Date.now(),
    });
  };

  return (
    <Modal
      title={strings.addPollTitle}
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
            data-testid="save_poll_dialog_btn"
            className="rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
          >
            {strings.saveLabel}
          </button>
        </>
      }
    >
      <div>
        <label className={labelCls}>{strings.pollQuestionEnLabel}</label>
        <input
          type="text"
          value={questionEn}
          onChange={(e) => setQuestionEn(e.target.value)}
          className={inputCls}
        />
      </div>
      <div>
        <label className={labelCls}>{strings.pollQuestionTaLabel}</label>
        <input
          type="text"
          value={questionTa}
          onChange={(e) => setQuestionTa(e.target.value)}
          className={inputCls}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label className="text-xs font-semibold text-[#111827]">
            {strings.pollOptionsLabel} ({options.length}/6)
          </label>
          {options.length < 6 && (
            <button
              type="button"
              onClick={handleAddOption}
              className="inline-flex items-center gap-1 rounded-lg bg-[#FEF3C7] px-2.5 py-1 text-[11px] font-bold text-[#B45309] hover:bg-[#FDE68A]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{strings.addPollOptionBtn}</span>
            </button>
          )}
        </div>

        <div className="space-y-2">
          {options.map((opt, idx) => (
            <div
              key={opt.id}
              className="flex items-start gap-2 rounded-xl border border-[#E5E0D5] bg-[#FAF9F6] p-2.5"
            >
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={opt.textEn}
                  onChange={(e) => handleOptionChange(idx, 'textEn', e.target.value)}
                  placeholder={`Option ${idx + 1} (English)`}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={opt.textTa}
                  onChange={(e) => handleOptionChange(idx, 'textTa', e.target.value)}
                  placeholder={`தேர்வு ${idx + 1} (தமிழ்)`}
                  className={inputCls}
                />
              </div>
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveOption(idx)}
                  aria-label="Remove option"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[#B91C1C] hover:bg-[#FEE2E2]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <label className="flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
        <input
          type="checkbox"
          checked={isOpen}
          onChange={(e) => setIsOpen(e.target.checked)}
          className="h-4 w-4 accent-[#064E3B]"
        />
        <span>{strings.pollStatusToggleLabel}</span>
      </label>
    </Modal>
  );
};
