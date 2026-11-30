import React, { useMemo, useState } from 'react';
import { BookOpen, Plus, Search, X } from 'lucide-react';
import { TrackBadge } from '../components/CommonComponents';
import { Modal } from '../components/Modal';
import { useFia } from '../store/FiaContext';
import {
  ACADEMIC_TRACKS,
  type AcademicTrackId,
  DEPARTMENTS,
  type DepartmentId,
  type SharedNote,
  getDepartmentTitle,
  getTrackById,
} from '../types/models';

export const NotesHubScreen: React.FC = () => {
  const { language, strings, sharedNotes, currentStudent, loggedInRegNo, shareNote } =
    useFia();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterDept, setFilterDept] = useState<DepartmentId | null>(null);
  const [filterTrackId, setFilterTrackId] = useState<AcademicTrackId | null>(null);
  const [showShareDialog, setShowShareDialog] = useState(false);
  const [selectedNote, setSelectedNote] = useState<SharedNote | null>(null);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sharedNotes.filter((note) => {
      const track = getTrackById(note.trackId);
      const deptOk = filterDept === null || track.department === filterDept;
      const trackOk = filterTrackId === null || track.id === filterTrackId;
      const queryOk =
        !q ||
        note.title.toLowerCase().includes(q) ||
        note.subjectName.toLowerCase().includes(q) ||
        note.subjectCode.toLowerCase().includes(q) ||
        note.authorName.toLowerCase().includes(q);
      return deptOk && trackOk && queryOk;
    });
  }, [sharedNotes, searchQuery, filterDept, filterTrackId]);

  const tracksToShow = useMemo(
    () =>
      filterDept === null
        ? ACADEMIC_TRACKS
        : ACADEMIC_TRACKS.filter((t) => t.department === filterDept),
    [filterDept]
  );

  return (
    <div className="space-y-5">
      {/* Header + Share Note Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <h1
            className="text-2xl font-bold text-[#111827]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {strings.notesHubTitle}
          </h1>
          <p className="text-sm text-[#4B5563]">{strings.notesHubSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowShareDialog(true)}
          data-testid="open_share_note_btn"
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#D97706] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#B45309] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>{strings.shareNoteButton}</span>
        </button>
      </div>

      {/* Search Box */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#047857]" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={strings.searchNotesHint}
          data-testid="notes_search_input"
          className="w-full rounded-2xl border border-[#E5E0D5] bg-white py-3 pl-10 pr-10 text-sm text-[#111827] placeholder:text-[#6B7280] focus:border-[#064E3B] focus:outline-none"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label={strings.closeLabel}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#6B7280] hover:bg-[#F3F1EC]"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Department & Track Chips */}
      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setFilterDept(null);
              setFilterTrackId(null);
            }}
            className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
              filterDept === null && filterTrackId === null
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-white text-[#4B5563] hover:bg-[#F3F1EC]'
            }`}
          >
            {strings.allLabel}
          </button>
          {DEPARTMENTS.map((dept) => (
            <button
              key={dept.id}
              type="button"
              onClick={() => {
                setFilterDept(dept.id);
                setFilterTrackId(null);
              }}
              className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                filterDept === dept.id && filterTrackId === null
                  ? 'border-[#064E3B] bg-[#064E3B] text-white'
                  : 'border-[#E5E0D5] bg-white text-[#4B5563] hover:bg-[#F3F1EC]'
              }`}
            >
              {getDepartmentTitle(dept.id, language)}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {tracksToShow.map((track) => {
            const active = filterTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() =>
                  setFilterTrackId(active ? null : track.id)
                }
                className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                  active
                    ? 'border-[#064E3B] bg-[#064E3B] text-white'
                    : 'border-[#E5E0D5] bg-white text-[#4B5563] hover:bg-[#F3F1EC]'
                }`}
              >
                {track.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Notes Grid / List */}
      {filteredNotes.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-[#E5E0D5] bg-[#F3F1EC] p-8 text-center">
          <BookOpen className="h-9 w-9 text-[#6B7280]" />
          <p className="text-sm text-[#4B5563]">{strings.noNotesFound}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredNotes.map((note) => {
            const track = getTrackById(note.trackId);
            return (
              <button
                key={note.id}
                type="button"
                onClick={() => setSelectedNote(note)}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E0D5] bg-white p-4 text-left shadow-xs hover:border-[#047857]/50 transition-colors space-y-3"
              >
                <div className="w-full space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate rounded-lg bg-[#064E3B] px-2.5 py-1 font-mono text-[10.5px] font-bold text-[#FDE68A]">
                      {note.subjectCode} • {note.subjectName}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#F3F1EC] px-2.5 py-0.5 font-mono text-[10.5px] text-[#4B5563]">
                      {note.noteType}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#111827] leading-snug">
                    {note.title}
                  </h3>

                  <p className="line-clamp-2 text-xs text-[#4B5563]">
                    {note.linkOrContent}
                  </p>
                </div>

                <div className="w-full border-t border-[#EDEAE2] pt-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-[#047857]">
                      {strings.sharedByPrefix} {note.authorName}
                    </div>
                    <div className="truncate font-mono text-[10.5px] text-[#6B7280]">
                      {note.authorRegNo} • {note.dateLabel}
                    </div>
                  </div>
                  <TrackBadge track={track} language={language} />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {showShareDialog && (
        <ShareNoteDialog
          defaultAuthorName={currentStudent?.name ?? ''}
          defaultAuthorRegNo={loggedInRegNo ?? 'SEU/IS/22/IC/000'}
          onClose={() => setShowShareDialog(false)}
          onSubmit={(payload) => {
            shareNote(payload);
            setShowShareDialog(false);
          }}
        />
      )}

      {selectedNote && (
        <Modal
          title={selectedNote.title}
          onClose={() => setSelectedNote(null)}
          footer={
            <button
              type="button"
              onClick={() => setSelectedNote(null)}
              className="rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
            >
              {strings.closeLabel}
            </button>
          }
        >
          <TrackBadge track={getTrackById(selectedNote.trackId)} language={language} />
          <div className="text-xs font-semibold text-[#047857]">
            {selectedNote.subjectCode} • {selectedNote.subjectName} (
            {selectedNote.noteType})
          </div>
          <div className="rounded-xl bg-[#F3F1EC] p-3.5 text-sm text-[#111827] whitespace-pre-wrap break-words">
            {selectedNote.linkOrContent}
          </div>
          <div className="text-xs text-[#4B5563]">
            {strings.sharedByPrefix} {selectedNote.authorName} (
            {selectedNote.authorRegNo}) • {selectedNote.dateLabel}
          </div>
        </Modal>
      )}
    </div>
  );
};

const ShareNoteDialog: React.FC<{
  defaultAuthorName: string;
  defaultAuthorRegNo: string;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    subjectName: string;
    subjectCode: string;
    trackId: string;
    noteType: string;
    linkOrContent: string;
    authorName: string;
    authorRegNo: string;
  }) => void;
}> = ({ defaultAuthorName, defaultAuthorRegNo, onClose, onSubmit }) => {
  const { strings } = useFia();
  const [title, setTitle] = useState('');
  const [subjectName, setSubjectName] = useState('');
  const [subjectCode, setSubjectCode] = useState('IBM 22013');
  const [selectedTrackId, setSelectedTrackId] =
    useState<AcademicTrackId>('IS_GENERAL');
  const [noteType, setNoteType] = useState('PDF • Google Drive');
  const [linkOrContent, setLinkOrContent] = useState('');
  const [authorName, setAuthorName] = useState(defaultAuthorName);
  const [authorRegNo, setAuthorRegNo] = useState(defaultAuthorRegNo);

  const handleSave = () => {
    if (!title.trim() || !subjectName.trim()) return;
    onSubmit({
      title,
      subjectName,
      subjectCode,
      trackId: selectedTrackId,
      noteType: noteType.trim() || 'Study Note',
      linkOrContent: linkOrContent.trim() || 'Shared via FIA 22/23 Hub',
      authorName: authorName.trim() || 'FIA Student',
      authorRegNo: authorRegNo.trim() || 'SEU/IS/22/IC/000',
    });
  };

  return (
    <Modal
      title={strings.shareNoteDialogTitle}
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
            data-testid="submit_share_note_btn"
            className="rounded-xl bg-[#064E3B] px-5 py-2 text-xs font-bold text-white hover:bg-[#047857]"
          >
            {strings.saveLabel}
          </button>
        </>
      }
    >
      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.noteTitleLabel}
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          data-testid="share_note_title_input"
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-5 gap-2.5">
        <div className="col-span-2">
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            Code
          </label>
          <input
            type="text"
            value={subjectCode}
            onChange={(e) => setSubjectCode(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        <div className="col-span-3">
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.noteSubjectLabel}
          </label>
          <input
            type="text"
            value={subjectName}
            onChange={(e) => setSubjectName(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {ACADEMIC_TRACKS.map((tr) => (
          <button
            key={tr.id}
            type="button"
            onClick={() => setSelectedTrackId(tr.id)}
            className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold ${
              selectedTrackId === tr.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-[#FAF9F6] text-[#4B5563]'
            }`}
          >
            {tr.code}
          </button>
        ))}
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.noteTypeLabel}
        </label>
        <input
          type="text"
          value={noteType}
          onChange={(e) => setNoteType(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-[#111827]">
          {strings.noteLinkOrDetailsLabel}
        </label>
        <textarea
          rows={3}
          value={linkOrContent}
          onChange={(e) => setLinkOrContent(e.target.value)}
          className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.authorNameLabel}
          </label>
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-[#111827]">
            {strings.authorRegNoLabel}
          </label>
          <input
            type="text"
            value={authorRegNo}
            onChange={(e) => setAuthorRegNo(e.target.value)}
            className="w-full rounded-xl border border-[#E5E0D5] px-3 py-2 font-mono text-sm focus:border-[#064E3B] focus:outline-none"
          />
        </div>
      </div>
    </Modal>
  );
};
