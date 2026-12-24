import { Info, RotateCcw, Shield } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BankComparisonTable } from './components/BankComparisonTable';
import { BankDetailModal } from './components/BankDetailModal';
import { IncomeTrapGauge } from './components/IncomeTrapGauge';
import { PlannerInputs } from './components/PlannerInputs';
import { ScenarioSummaryCards } from './components/ScenarioSummaryCards';
import { useBankOverrides } from './hooks/useBankOverrides';
import { useNepalBanks } from './hooks/useNepalBanks';
import {
  evaluateBankScenario,
  type BankEvaluation,
  type PlannerInputs as PlannerInputsType,
} from './lib/loanMath';

const DEFAULT_INPUTS: PlannerInputsType = {
  loanAmount: 10_000_000, // 1 Crore NPR
  tenureYears: 20,
  monthlyIncome: 150_000, // 1.5 Lakh NPR/month
  existingEMI: 0,
  targetMaxRatioPercent: 30,
  stressBufferPercent: 0,
};

export function App() {
  const [inputs, setInputs] = useState<PlannerInputsType>(DEFAULT_INPUTS);
  const [compactCurrency, setCompactCurrency] = useState(true);
  const [selectedBankId, setSelectedBankId] = useState<string>('rbb');
  const [inspectedBankId, setInspectedBankId] = useState<string | null>(null);

  const { banks, dataSource } = useNepalBanks();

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
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                  Nepal Home Loan Planner
                </span>
              </div>
              <p className="text-[11px] text-slate-500">
                5-Year Worst-Case Base Rate &amp; EMI Trap Analyzer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`hidden rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex ${
                dataSource === 'd1'
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-100 text-slate-600'
              }`}
            >
              {dataSource === 'd1' ? 'Live D1 DB' : 'Snapshot Data'}
            </span>
            {overrideCount > 0 && (
              <button
                type="button"
                onClick={resetAllOverrides}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset {overrideCount} Edit{overrideCount > 1 ? 's' : ''}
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

        {/* All 20 Nepal Banks Table */}
        <BankComparisonTable
          evaluations={evaluations}
          selectedBankId={selectedBankId}
          onSelectBank={setSelectedBankId}
          onInspectBank={(ev) => setInspectedBankId(ev.bank.id)}
        />

        {/* Footer Disclaimer */}
        <footer className="border-t border-slate-200 pt-5 pb-8 text-center text-xs text-slate-500">
          <p>
            <strong>ByajGuard</strong> ·{' '}
            <span className="font-medium text-slate-700">
              byajguard.durgagupta.com.np
            </span>{' '}
            · Historical 5-year Base Rate snapshots (2021–2026) are for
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

