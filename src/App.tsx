import { Info, RotateCcw, Shield } from 'lucide-react';
import { useMemo, useState } from 'react';
import { AmortizationTable } from './components/AmortizationTable';
import { BankComparisonTable } from './components/BankComparisonTable';
import { BankDetailModal } from './components/BankDetailModal';
import { IncomeTrapGauge } from './components/IncomeTrapGauge';
import { PlannerInputs } from './components/PlannerInputs';
import { PrepaymentSaver } from './components/PrepaymentSaver';
import { RentVsBuyCard } from './components/RentVsBuyCard';
import { ScenarioSummaryCards } from './components/ScenarioSummaryCards';
import { SharePlanBar } from './components/SharePlanBar';
import { useBankOverrides } from './hooks/useBankOverrides';
import { useNepalBanks } from './hooks/useNepalBanks';
import { usePersistedPlanner } from './hooks/usePersistedPlanner';
import {
  evaluateBankScenario,
  type BankEvaluation,
} from './lib/loanMath';

export function App() {
  const {
    inputs,
    selectedBankId,
    compactCurrency,
    setInputs,
    setSelectedBankId,
    setCompactCurrency,
    resetPlannerState,
    isModified,
  } = usePersistedPlanner();
  const [inspectedBankId, setInspectedBankId] = useState<string | null>(null);

  const { banks } = useNepalBanks();

  const {
    overrides,
    setBankOverride,
    clearBankOverride,
    resetAllOverrides,
    overrideCount,
  } = useBankOverrides();

  const evaluations = useMemo<BankEvaluation[]>(() => {
    return banks.map((bank) =>
      evaluateBankScenario(bank, inputs, overrides[bank.id]),
    );
  }, [banks, inputs, overrides]);

  const activeEvaluation = useMemo(() => {
    return (
      evaluations.find((ev) => ev.bank.id === selectedBankId) ?? evaluations[0]
    );
  }, [evaluations, selectedBankId]);

  const inspectedEvaluation = useMemo(() => {
    if (!inspectedBankId) return null;
    return evaluations.find((ev) => ev.bank.id === inspectedBankId) ?? null;
  }, [evaluations, inspectedBankId]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs">
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base font-extrabold tracking-tight text-slate-900 sm:text-lg">
                  ByajGuard
                </h1>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold tracking-wide text-amber-800 uppercase">
                  Beta
                </span>
                <span className="hidden rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 sm:inline-flex">
                  Nepal Home Loan Planner
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                Last 5-Year Worst-Case Base Rate &amp; EMI Trap Analyzer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(isModified || overrideCount > 0) && (
              <button
                type="button"
                onClick={() => {
                  resetPlannerState();
                  resetAllOverrides();
                }}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Defaults
              </button>
            )}
            <button
              type="button"
              onClick={() => setCompactCurrency((prev) => !prev)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
            >
              Display: {compactCurrency ? 'Lakh / Cr' : 'Full NPR'}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
        {/* Educational Banner */}
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <p className="leading-relaxed">
            <strong>Why 5.5%–6% loans can become a trap:</strong> Under NRB rules,
            floating home loan rates equal{' '}
            <code className="rounded bg-amber-100 px-1 py-0.5 font-semibold">
              Monthly Base Rate + Locked Premium
            </code>
            . When liquidity tightens (like 2022–2023), base rates jump from ~5%
            to 9%–11.5%+. Always size your loan so your{' '}
            <strong>Worst-Case EMI</strong> stays near{' '}
            <strong>30% of income</strong>—never 70%.
          </p>
        </div>

        {/* Inputs */}
        <PlannerInputs
          inputs={inputs}
          onChange={setInputs}
          compactCurrency={compactCurrency}
        />

        {/* Good vs Worst Case & Safe Limit */}
        <ScenarioSummaryCards
          evaluation={activeEvaluation}
          targetMaxRatioPercent={inputs.targetMaxRatioPercent}
          loanAmount={inputs.loanAmount}
          compactCurrency={compactCurrency}
        />

        {/* Trap Gauge & Sensitivity Curve */}
        <IncomeTrapGauge evaluation={activeEvaluation} inputs={inputs} />

        {/* Shareable Plan Link & Family Summary */}
        <SharePlanBar evaluation={activeEvaluation} inputs={inputs} />

        {/* Prepayment & Dashain Lump-Sum Saver */}
        <PrepaymentSaver
          evaluation={activeEvaluation}
          inputs={inputs}
          compactCurrency={compactCurrency}
        />

        {/* Rent vs. Buy Reality Check */}
        <RentVsBuyCard
          evaluation={activeEvaluation}
          inputs={inputs}
          compactCurrency={compactCurrency}
        />

        {/* All 20 Nepal Banks Table */}
        <BankComparisonTable
          evaluations={evaluations}
          selectedBankId={selectedBankId}
          onSelectBank={setSelectedBankId}
          onInspectBank={(ev) => setInspectedBankId(ev.bank.id)}
        />

        {/* Yearly Amortization Schedule */}
        <AmortizationTable
          evaluation={activeEvaluation}
          inputs={inputs}
          compactCurrency={compactCurrency}
        />

        {/* Footer Disclaimer & Privacy Declaration */}
        <footer className="space-y-2 border-t border-slate-200 pt-5 pb-8 text-center text-xs text-slate-500">
          <p className="font-medium text-slate-700">
            Privacy Declaration: We do not collect, transmit, or store any of
            your personal or financial data on our servers. All loan, income,
            and EMI inputs stay strictly in your browser&apos;s local storage
            and can be cleared anytime via &ldquo;Reset Defaults&rdquo;.
          </p>
          <p>
            <strong>ByajGuard (Beta)</strong> ·{' '}
            <span className="font-medium text-slate-700">
              byajguard.durgagupta.com.np
            </span>{' '}
            · Historical last 5-year Base Rate snapshots (2021–2026) are for
            educational planning. Always verify the latest monthly Base Rate
            notice and sanctioned premium directly with your bank.
          </p>
        </footer>
      </main>

      {inspectedEvaluation && (
        <BankDetailModal
          evaluation={inspectedEvaluation}
          existingOverride={overrides[inspectedEvaluation.bank.id]}
          onSaveOverride={setBankOverride}
          onClearOverride={clearBankOverride}
          onClose={() => setInspectedBankId(null)}
        />
      )}
    </div>
  );
}

export default App;

