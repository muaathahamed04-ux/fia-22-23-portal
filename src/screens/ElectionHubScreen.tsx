import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  IdCard,
  Lock,
  ShieldCheck,
  Vote,
} from 'lucide-react';
import { SafeImage } from '../components/CommonComponents';
import { useFia } from '../store/FiaContext';
import {
  DEPARTMENTS,
  ELECTION_POSITIONS,
  type ElectionPositionId,
  formatReleaseTimestamp,
  getDepartmentTitle,
  getElectionPositionTitle,
} from '../types/models';

export const ElectionHubScreen: React.FC = () => {
  const {
    language,
    strings,
    loggedInRegNo,
    currentStudent,
    candidates,
    voterRecords,
    committeeMembers,
    resultsReleaseTimeMillis,
    isVotingOpen,
    isAdminUnlocked,
    isResultsPubliclyReleased,
    canViewElectionResults,
    castVoteForCurrentStudent,
  } = useFia();

  const [selectedPosition, setSelectedPosition] =
    useState<ElectionPositionId>('PRESIDENT');
  const [nowMillis, setNowMillis] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNowMillis(Date.now()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const positionCandidates = useMemo(
    () => candidates.filter((c) => c.positionId === selectedPosition),
    [candidates, selectedPosition]
  );

  const totalVotesForPosition = useMemo(() => {
    const sum = positionCandidates.reduce((acc, c) => acc + c.voteCount, 0);
    return Math.max(1, sum);
  }, [positionCandidates]);

  const totalBatchVoters = 200;
  const presidentVotes = useMemo(
    () =>
      candidates
        .filter((c) => c.positionId === 'PRESIDENT')
        .reduce((acc, c) => acc + c.voteCount, 0),
    [candidates]
  );
  const turnoutPct = Math.min(
    100,
    Math.round((presidentVotes / totalBatchVoters) * 100)
  );

  const cleanReg = (loggedInRegNo ?? '').trim().toUpperCase();
  const hasVotedCurrentPosition = useMemo(
    () =>
      cleanReg.length > 0 &&
      voterRecords.some(
        (v) =>
          v.regNo.toUpperCase() === cleanReg &&
          v.positionId === selectedPosition
      ),
    [voterRecords, cleanReg, selectedPosition]
  );

  const isPubliclyReleased = isResultsPubliclyReleased(nowMillis);
  const canViewResults = canViewElectionResults(nowMillis);
  const formattedReleaseTime = formatReleaseTimestamp(resultsReleaseTimeMillis);
  const activePositionMeta =
    ELECTION_POSITIONS.find((p) => p.id === selectedPosition) ??
    ELECTION_POSITIONS[0];

  const getAvatarSrc = (avatarKey: string) => {
    if (
      avatarKey.startsWith('data:') ||
      avatarKey.startsWith('http') ||
      avatarKey.startsWith('/')
    ) {
      return avatarKey;
    }
    if (avatarKey === 'female_1') return '/images/img_candidate_female_1.jpg';
    if (avatarKey === 'male_2') return '/images/img_candidate_male_2.jpg';
    return '/images/img_candidate_male_1.jpg';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-1">
        <h1
          className="text-2xl font-bold text-[#111827]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {strings.electionTitle}
        </h1>
        <p className="text-sm text-[#4B5563]">{strings.electionSubtitle}</p>
      </div>

      {/* Top Row: Turnout Meter + Verified Voter Account */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        <div className="lg:col-span-2 rounded-2xl bg-gradient-to-br from-[#022C22] to-[#064E3B] p-5 text-white space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-bold text-[#FDE68A]">
              {strings.turnoutMeterTitle}
            </span>
            <span
              className={`rounded-full px-3 py-1 font-mono text-[10.5px] font-bold text-white ${
                isVotingOpen ? 'bg-[#15803D]' : 'bg-[#B91C1C]'
              }`}
            >
              {isVotingOpen
                ? strings.votingOpenBadge
                : strings.votingClosedBadge}
            </span>
          </div>

          <div className="flex items-end justify-between gap-2">
            <span className="font-mono text-3xl font-bold tabular-nums">
              {turnoutPct}%
            </span>
            <span className="font-mono text-xs tabular-nums text-[#FDE68A]">
              {presidentVotes} / {totalBatchVoters} {strings.votesCastLabel}
            </span>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/20">
            <div
              className="h-full rounded-full bg-[#F59E0B] transition-all duration-300"
              style={{ width: `${turnoutPct}%` }}
            />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-white/90">
            <Calendar className="h-4 w-4 shrink-0 text-[#FDE68A]" />
            <span>
              {language === 'ta'
                ? `முடிவுகள் வெளியீடு: ${formattedReleaseTime}`
                : `Official Results Release: ${formattedReleaseTime}`}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[#F59E0B]/55 bg-white p-5 flex flex-col justify-center space-y-2.5">
          <div className="flex items-center gap-2.5">
            <IdCard className="h-5 w-5 shrink-0 text-[#047857]" />
            <div className="min-w-0">
              <div className="font-mono text-[11px] text-[#4B5563]">
                {strings.regNoVerifyLabel}
              </div>
              <div className="truncate text-sm font-bold text-[#064E3B]">
                {currentStudent
                  ? `${currentStudent.name} (${currentStudent.regNo})`
                  : cleanReg}
              </div>
            </div>
          </div>
          <p
            className={`text-xs leading-relaxed ${
              hasVotedCurrentPosition
                ? 'font-semibold text-[#15803D]'
                : 'text-[#4B5563]'
            }`}
          >
            {hasVotedCurrentPosition
              ? strings.alreadyVotedMessage
              : strings.verifyAndVoteHint}
          </p>
        </div>
      </div>

      {/* Position Selector Chips */}
      <div className="flex flex-wrap gap-2">
        {ELECTION_POSITIONS.map((pos) => (
          <button
            key={pos.id}
            type="button"
            onClick={() => setSelectedPosition(pos.id)}
            data-testid={`election_pos_${pos.id.toLowerCase()}`}
            className={`whitespace-nowrap shrink-0 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              selectedPosition === pos.id
                ? 'border-[#064E3B] bg-[#064E3B] text-white'
                : 'border-[#E5E0D5] bg-white text-[#4B5563] hover:bg-[#F3F1EC]'
            }`}
          >
            {getElectionPositionTitle(pos, language)}
          </button>
        ))}
      </div>

      {/* Candidate Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {positionCandidates.map((candidate) => {
          const dept =
            DEPARTMENTS.find((d) => d.id === candidate.departmentId) ??
            DEPARTMENTS[0];
          const canVote = isVotingOpen && !hasVotedCurrentPosition;

          return (
            <div
              key={candidate.id}
              className="rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs space-y-3"
            >
              <div className="flex items-center gap-3">
                <SafeImage
                  src={getAvatarSrc(candidate.avatarKey)}
                  alt={candidate.name}
                  fallbackText={candidate.name.slice(0, 2).toUpperCase()}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#F59E0B] object-cover"
                />
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="truncate text-base font-bold text-[#111827]">
                    {candidate.name}
                  </h3>
                  <div className="truncate text-xs text-[#047857]">
                    {candidate.regNo} • {getDepartmentTitle(dept.id, language)}
                  </div>
                  {canViewResults && (
                    <div className="font-mono text-[11px] font-semibold tabular-nums text-[#B45309]">
                      {candidate.voteCount} {strings.votesLabel}
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canVote}
                  onClick={() => castVoteForCurrentStudent(candidate)}
                  data-testid={`vote_btn_${candidate.id}`}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors ${
                    canVote
                      ? 'bg-[#064E3B] text-white hover:bg-[#047857]'
                      : hasVotedCurrentPosition
                        ? 'bg-[#DCFCE7] text-[#15803D] cursor-default'
                        : 'bg-[#F3F1EC] text-[#6B7280] cursor-not-allowed'
                  }`}
                >
                  {hasVotedCurrentPosition ? (
                    <CheckCircle2 className="h-4 w-4" />
                  ) : (
                    <Vote className="h-4 w-4" />
                  )}
                  <span>{strings.castVoteButton}</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#F3F1EC] p-3 space-y-1">
                <div className="font-mono text-[10.5px] font-bold text-[#B45309]">
                  {strings.manifestoLabel}
                </div>
                <p className="text-xs leading-relaxed text-[#111827]">
                  {language === 'ta'
                    ? candidate.manifestoTa
                    : candidate.manifestoEn}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Results Chart OR Scheduled Lock Card */}
      {canViewResults ? (
        <section
          data-testid="election_results_unlocked_card"
          className="rounded-2xl border border-[#E5E0D5] bg-white p-5 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-[#D97706]" />
              <h2 className="text-sm font-bold text-[#111827]">
                {strings.resultsChartTitle} (
                {getElectionPositionTitle(activePositionMeta, language)})
              </h2>
            </div>
            <span
              className={`rounded-full px-3 py-1 font-mono text-[11px] font-bold ${
                isPubliclyReleased
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {isPubliclyReleased
                ? strings.officialResultsReleasedBadge
                : isAdminUnlocked
                  ? strings.adminEarlyAccessBadge
                  : strings.committeeEarlyAccessBadge}
            </span>
          </div>

          {!isPubliclyReleased && (
            <div className="font-mono text-[11px] text-[#4B5563]">
              {strings.resultsReleaseAtLabel} {formattedReleaseTime}
            </div>
          )}

          <div className="space-y-3 pt-1">
            {[...positionCandidates]
              .sort((a, b) => b.voteCount - a.voteCount)
              .map((cand, idx) => {
                const ratio = Math.round(
                  (cand.voteCount / totalVotesForPosition) * 100
                );
                return (
                  <div key={cand.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#111827]">
                        {cand.name}
                      </span>
                      <span
                        className={`font-mono font-bold tabular-nums ${
                          idx === 0 ? 'text-[#064E3B]' : 'text-[#4B5563]'
                        }`}
                      >
                        {cand.voteCount} {strings.votesLabel} ({ratio}%)
                      </span>
                    </div>
                    <div className="h-3 w-full overflow-hidden rounded-full bg-[#F3F1EC]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          idx === 0 ? 'bg-[#047857]' : 'bg-[#F59E0B]'
                        }`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      ) : (
        <section
          data-testid="election_results_locked_card"
          className="rounded-2xl border border-[#F59E0B]/70 bg-white p-5 space-y-3.5"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FEF3C7] text-[#B45309]">
              <Lock className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-[#064E3B]">
                {strings.resultsLockedTitle}
              </h2>
              <div className="font-mono text-xs font-semibold text-[#B45309]">
                {strings.resultsReleaseAtLabel} {formattedReleaseTime}
              </div>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#4B5563]">
            {strings.resultsLockedSubtitle}
          </p>

          <div className="flex items-start gap-2.5 rounded-xl bg-[#ECFDF5] p-3 text-xs text-[#064E3B]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857] mt-0.5" />
            <span>{strings.committeeOnlyAccessNote}</span>
          </div>

          {committeeMembers.length > 0 && (
            <div className="border-t border-[#EDEAE2] pt-3 space-y-2">
              <div className="text-xs font-bold text-[#064E3B]">
                {strings.appointedCommitteeListTitle}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {committeeMembers.map((m) => (
                  <div
                    key={m.regNo}
                    className="flex items-center justify-between gap-2 rounded-lg bg-[#FAF9F6] px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-[#111827]">
                      {m.name} ({m.regNo})
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] font-semibold text-[#B45309]">
                      {language === 'ta' ? m.roleTa : m.roleEn}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};
