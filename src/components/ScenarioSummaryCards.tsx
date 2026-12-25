import { AlertTriangle, CheckCircle2, ShieldCheck, TrendingUp } from 'lucide-react';
import { formatNPR, type BankEvaluation } from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  targetMaxRatioPercent: number;
  loanAmount: number;
  compactCurrency: boolean;
}

export function ScenarioSummaryCards({
  evaluation,
  targetMaxRatioPercent,
  loanAmount,
  compactCurrency,
}: Props) {
  const mode = compactCurrency ? 'compact' : 'full';
  const isOverSafeLimit = loanAmount > evaluation.maxSafeLoanAtTarget;
  const isTrap = evaluation.riskLevel === 'trap' || evaluation.riskLevel === 'stretched';

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {/* Good Case Card */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Good Case (Today)
          </span>
          <span className="font-mono-num text-xs font-semibold text-slate-500">
            {evaluation.bank.shortName}
          </span>
        </div>

        <div className="mt-4">
          <div className="text-xs text-slate-500">Monthly EMI at Current Rate</div>
          <div className="font-mono-num mt-0.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {formatNPR(evaluation.goodEMI, 'full')}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Rate:{' '}
            <span className="font-mono-num font-bold text-emerald-700">
              {evaluation.currentRate.toFixed(2)}%
            </span>{' '}
            <span className="text-slate-400">
              ({evaluation.effectiveCurrentBase.toFixed(2)}% base +{' '}
              {evaluation.effectivePremium.toFixed(2)}% prem.)
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
          <span className="text-slate-500">Income used (incl. existing)</span>
          <span className="font-mono-num font-bold text-emerald-700">
            {evaluation.goodIncomeRatio.toFixed(1)}%
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs">
          <span className="text-slate-500">Total interest paid</span>
          <span className="font-mono-num font-semibold text-slate-700">
            {formatNPR(evaluation.totalInterestGood, mode)}
          </span>
        </div>
      </div>

      {/* Worst Case Card */}
      <div
        className={`rounded-2xl border p-5 shadow-sm ${
          isTrap
            ? 'border-rose-300 bg-rose-50/40'
            : 'border-amber-200 bg-amber-50/30'
        }`}
      >
        <div className="flex items-center justify-between">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
              isTrap
                ? 'bg-rose-100 text-rose-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {isTrap ? (
              <AlertTriangle className="h-3.5 w-3.5" />
            ) : (
              <TrendingUp className="h-3.5 w-3.5" />
            )}
            Worst Case (Last 5-Yr Peak)
          </span>
          <span className="font-mono-num text-xs font-bold text-rose-700">
            +{formatNPR(evaluation.emiJumpAmount, 'full')}/mo
          </span>
        </div>

        <div className="mt-4">
          <div className="text-xs text-slate-600">
            Monthly EMI if Base Rate Hits Last 5-Yr Peak
          </div>
          <div className="font-mono-num mt-0.5 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            {formatNPR(evaluation.worstEMI, 'full')}
          </div>
          <div className="mt-1 text-xs text-slate-600">
            Full Rate:{' '}
            <span className="font-mono-num font-bold text-rose-700">
              {evaluation.worstRate.toFixed(2)}%
            </span>{' '}
            <span className="text-slate-500">
              ({evaluation.effectiveWorstBase.toFixed(2)}% peak base +{' '}
              {evaluation.effectivePremium.toFixed(2)}% prem.)
            </span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-200/70 pt-3 text-xs">
          <span className="text-slate-600">Worst-case income used</span>
          <span
            className={`font-mono-num font-bold ${
              isTrap ? 'text-rose-700' : 'text-amber-800'
            }`}
          >
            {evaluation.worstIncomeRatio.toFixed(1)}%
          </span>
        </div>
        <div className="mt-1 flex items-center justify-between text-xs">
          <span className="text-slate-600">Extra interest vs good case</span>
          <span className="font-mono-num font-semibold text-rose-700">
            +{formatNPR(evaluation.extraInterestWorst, mode)}
          </span>
        </div>
      </div>

      {/* Safe Borrowing Limit Card */}
      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Trap-Proof Limit
          </span>
          <span className="text-xs text-slate-400">
            Target ≤ {targetMaxRatioPercent}%
          </span>
        </div>

        <div className="mt-4">
          <div className="text-xs text-slate-300">
            Max Safe Loan at {targetMaxRatioPercent}% Worst-Case Income
          </div>
          <div className="font-mono-num mt-0.5 text-2xl font-extrabold text-emerald-400 sm:text-3xl">
            {formatNPR(evaluation.maxSafeLoanAtTarget, mode)}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
            {isOverSafeLimit ? (
              <>
                Your requested{' '}
                <span className="font-semibold text-white">
                  {formatNPR(loanAmount, mode)}
                </span>{' '}
                exceeds your {targetMaxRatioPercent}% worst-case safety limit by{' '}
                <span className="font-semibold text-rose-300">
                  {formatNPR(loanAmount - evaluation.maxSafeLoanAtTarget, mode)}
                </span>
                .
              </>
            ) : (
              <>
                Your requested loan stays within your {targetMaxRatioPercent}%
                worst-case guardrail even at {evaluation.worstRate.toFixed(2)}%.
              </>
            )}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
          <span className="text-slate-400">Strict 30% Rule Safe Limit</span>
          <span className="font-mono-num font-bold text-emerald-300">
            {formatNPR(evaluation.maxSafeLoanAt30, mode)}
          </span>
        </div>
      </div>
    </section>
  );
}

