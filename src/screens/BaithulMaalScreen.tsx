import React from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Landmark,
  Lock,
  ReceiptText,
} from 'lucide-react';
import { useFia } from '../store/FiaContext';
import {
  formatLkr,
  getPendingLkr,
  getTrackById,
  getTrackTitle,
} from '../types/models';

export const BaithulMaalScreen: React.FC = () => {
  const {
    language,
    strings,
    loggedInRegNo,
    myStudentDue,
    transactions,
    currentBalanceLkr,
    totalIncomeLkr,
    totalExpenseLkr,
  } = useFia();

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="space-y-1">
        <h1
          className="text-2xl font-bold text-[#111827]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {strings.baithulMaalTitle}
        </h1>
        <p className="text-sm text-[#4B5563]">{strings.baithulMaalSubtitle}</p>
      </div>

      {/* Top Grid: Private Personal Due + Public Batch Fund Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* 1. Strictly Private Personal Due Card */}
        <section className="rounded-2xl border border-[#F59E0B]/55 bg-white p-5 shadow-sm flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#064E3B]">
                {strings.personalDueTitle}
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#D1FAE5] px-2.5 py-1 font-mono text-[11px] font-bold text-[#064E3B]">
                <Lock className="h-3 w-3" />
                <span>{loggedInRegNo ?? ''}</span>
              </span>
            </div>

            <div className="rounded-xl border border-[#D1FAE5] bg-[#ECFDF5] px-3 py-2.5 text-xs text-[#064E3B]">
              {strings.personalDuePrivacyNote}
            </div>
          </div>

          {myStudentDue ? (
            (() => {
              const pending = getPendingLkr(myStudentDue);
              const isCleared = pending <= 0;
              const track = getTrackById(myStudentDue.trackId);
              return (
                <div
                  data-testid="my_private_due_card"
                  className={`rounded-2xl border p-4 space-y-3 ${
                    isCleared
                      ? 'border-[#15803D]/40 bg-[#DCFCE7]/65'
                      : 'border-[#F59E0B] bg-[#FFFBEB]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#111827]">
                        {myStudentDue.studentName}
                      </div>
                      <div className="font-mono text-[11px] text-[#4B5563]">
                        {myStudentDue.regNo} • {getTrackTitle(track, language)}
                      </div>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold text-white ${
                        isCleared ? 'bg-[#15803D]' : 'bg-[#D97706]'
                      }`}
                    >
                      {isCleared ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : (
                        <AlertTriangle className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isCleared
                          ? strings.clearedStatus
                          : strings.duePendingStatus}
                      </span>
                    </span>
                  </div>

                  <div className="flex items-end justify-between gap-2">
                    <div>
                      <div className="text-[11px] text-[#4B5563]">
                        {strings.amountToPayLabel}
                      </div>
                      <div
                        className={`font-mono text-xl font-bold tabular-nums ${
                          isCleared ? 'text-[#15803D]' : 'text-[#B91C1C]'
                        }`}
                      >
                        {formatLkr(pending)}
                      </div>
                    </div>
                    <div className="text-right font-mono text-xs tabular-nums">
                      <div className="font-semibold text-[#064E3B]">
                        {strings.paidAmountLabel}: {formatLkr(myStudentDue.paidLkr)}
                      </div>
                      <div className="text-[#4B5563]">
                        {strings.totalFeeLabel}:{' '}
                        {formatLkr(myStudentDue.totalFeeLkr)}
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#4B5563]">
                    {language === 'ta'
                      ? myStudentDue.remarksTa
                      : myStudentDue.remarksEn}
                  </p>
                </div>
              );
            })()
          ) : (
            <div className="rounded-xl bg-[#F3F1EC] p-3.5 text-xs text-[#4B5563]">
              {strings.regNoNotFound}
            </div>
          )}
        </section>

        {/* 2. Public Batch Fund Summary Card */}
        <section className="rounded-2xl bg-gradient-to-br from-[#022C22] via-[#064E3B] to-[#065F46] p-5 text-white shadow-sm flex flex-col justify-between space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#FDE68A]">
              {strings.publicBatchFundTitle}
            </h2>
            <Landmark className="h-6 w-6 text-[#F59E0B]" />
          </div>

          <div>
            <div className="text-xs text-white/78">
              {strings.currentBalanceLabel}
            </div>
            <div
              data-testid="batch_fund_balance"
              className="mt-0.5 font-mono text-3xl font-bold tabular-nums text-white"
            >
              {formatLkr(currentBalanceLkr)}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <div className="font-mono text-[11px] text-[#D1FAE5]">
                {strings.totalIncomeLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-white">
                {formatLkr(totalIncomeLkr)}
              </div>
            </div>
            <div className="rounded-xl bg-white/10 p-3">
              <div className="font-mono text-[11px] text-[#FDE68A]">
                {strings.totalExpensesLabel}
              </div>
              <div className="mt-0.5 font-mono text-sm font-bold tabular-nums text-[#FDE68A]">
                {formatLkr(totalExpenseLkr)}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* 3. Public Transaction Ledger */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <ReceiptText className="h-5 w-5 text-[#047857]" />
          <h2 className="text-base font-bold text-[#111827]">
            {strings.transactionLedgerTitle}
          </h2>
        </div>

        <div className="space-y-2.5">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="flex items-center gap-3.5 rounded-2xl border border-[#E5E0D5] bg-white p-4 shadow-xs"
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
                  tx.isIncome
                    ? 'bg-[#DCFCE7] text-[#15803D]'
                    : 'bg-[#FEE2E2] text-[#B91C1C]'
                }`}
              >
                {tx.isIncome ? (
                  <ArrowDown className="h-5 w-5" />
                ) : (
                  <ArrowUp className="h-5 w-5" />
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="text-sm font-semibold text-[#111827]">
                  {language === 'ta' ? tx.titleTa : tx.titleEn}
                </div>
                <div className="text-xs text-[#4B5563]">
                  {tx.category} • {tx.dateLabel} • {tx.recordedBy}
                </div>
              </div>

              <div
                className={`shrink-0 font-mono text-sm font-bold tabular-nums ${
                  tx.isIncome ? 'text-[#15803D]' : 'text-[#B91C1C]'
                }`}
              >
                {tx.isIncome ? '+' : '-'} {formatLkr(tx.amountLkr)}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
