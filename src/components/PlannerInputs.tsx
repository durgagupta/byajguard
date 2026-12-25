import { ShieldAlert, SlidersHorizontal, Wallet } from 'lucide-react';
import {
  formatNPR,
  LOAN_TYPE_CONFIG,
  type LoanType,
  type PlannerInputs as PlannerInputsType,
} from '../lib/loanMath';

interface Props {
  inputs: PlannerInputsType;
  onChange: (next: PlannerInputsType) => void;
  compactCurrency: boolean;
}

const LOAN_PRESETS = [
  { label: '50 Lakh', value: 5_000_000 },
  { label: '1 Cr', value: 10_000_000 },
  { label: '1.5 Cr', value: 15_000_000 },
  { label: '2 Cr', value: 20_000_000 },
];

const INCOME_PRESETS = [
  { label: '30% Safe', value: 30, desc: 'Recommended' },
  { label: '40% Balanced', value: 40, desc: 'Manageable' },
  { label: '50% Stretched', value: 50, desc: 'Tight budget' },
  { label: '70% Trap', value: 70, desc: 'High risk' },
];

export function PlannerInputs({ inputs, onChange, compactCurrency }: Props) {
  const mode = compactCurrency ? 'compact' : 'full';
  const loanType: LoanType = inputs.loanType ?? 'home';
  const typeConfig = LOAN_TYPE_CONFIG[loanType];

  const updateField = <K extends keyof PlannerInputsType>(
    key: K,
    value: PlannerInputsType[K],
  ) => {
    onChange({ ...inputs, [key]: value });
  };

  const handleLoanTypeChange = (nextType: LoanType) => {
    const cfg = LOAN_TYPE_CONFIG[nextType];
    onChange({
      ...inputs,
      loanType: nextType,
      tenureYears: Math.min(inputs.tenureYears, cfg.maxTenureYears) || cfg.defaultTenureYears,
      loanAmount:
        inputs.loanAmount === LOAN_TYPE_CONFIG[loanType].defaultLoanAmount
          ? cfg.defaultLoanAmount
          : inputs.loanAmount,
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
            <SlidersHorizontal className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Your Loan &amp; Household Income Profile
            </h2>
            <p className="text-xs text-slate-500">
              {typeConfig.ltvNote} · Stress-tested against last 5-year peak base rates
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          {(['home', 'auto', 'education'] as LoanType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => handleLoanTypeChange(t)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                loanType === t
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {LOAN_TYPE_CONFIG[t].label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Left: Loan Details */}
        <div className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="loan-amount"
                className="text-xs font-semibold tracking-wide text-slate-700 uppercase"
              >
                Home Loan Amount (NPR)
              </label>
              <span className="font-mono-num text-sm font-bold text-emerald-700">
                {formatNPR(inputs.loanAmount, mode)}
              </span>
            </div>
            <input
              id="loan-amount"
              type="number"
              min={500_000}
              max={50_000_000}
              step={100_000}
              value={inputs.loanAmount}
              onChange={(e) =>
                updateField('loanAmount', Math.max(0, Number(e.target.value) || 0))
              }
              className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
            />
            <input
              type="range"
              min={1_000_000}
              max={30_000_000}
              step={500_000}
              value={Math.min(30_000_000, inputs.loanAmount)}
              onChange={(e) => updateField('loanAmount', Number(e.target.value))}
              aria-label="Loan amount slider"
              className="mt-2 w-full accent-emerald-600"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {LOAN_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => updateField('loanAmount', preset.value)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                    inputs.loanAmount === preset.value
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="tenure-years"
                  className="text-xs font-semibold tracking-wide text-slate-700 uppercase"
                >
                  Tenure (Years)
                </label>
                <span className="font-mono-num text-sm font-bold text-slate-900">
                  {inputs.tenureYears} yrs
                </span>
              </div>
              <input
                id="tenure-years"
                type="range"
                min={1}
                max={typeConfig.maxTenureYears}
                step={1}
                value={Math.min(inputs.tenureYears, typeConfig.maxTenureYears)}
                onChange={(e) => updateField('tenureYears', Number(e.target.value))}
                className="w-full accent-emerald-600"
              />
              <div className="mt-1.5 flex flex-wrap gap-1">
                {[5, 10, 15, 20, 25, 30, 40]
                  .filter((yr) => yr <= typeConfig.maxTenureYears)
                  .map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => updateField('tenureYears', yr)}
                      className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition ${
                        inputs.tenureYears === yr
                          ? 'bg-slate-800 text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {yr}y{yr === 40 ? ' (NRB)' : ''}
                    </button>
                  ))}
              </div>
              {inputs.tenureYears > 25 && (
                <p className="mt-1.5 rounded-lg bg-sky-50 px-2.5 py-1.5 text-[11px] leading-snug text-sky-900">
                  <strong>NRB 40-Yr Rule:</strong> Up to 40y applies to
                  first-time homebuyers (≤ रू 3 Cr, ≤ 3,000 sq.ft, 80% LTV, no
                  rental income). Note: longer tenure lowers EMI but multiplies
                  total interest paid.
                </p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label
                  htmlFor="stress-buffer"
                  className="text-xs font-semibold tracking-wide text-slate-700 uppercase"
                >
                  Extra Stress Buffer
                </label>
                <span className="font-mono-num text-sm font-bold text-amber-700">
                  +{inputs.stressBufferPercent.toFixed(1)}%
                </span>
              </div>
              <div className="flex gap-1.5">
                {[0, 1, 2].map((buf) => (
                  <button
                    key={buf}
                    type="button"
                    onClick={() => updateField('stressBufferPercent', buf)}
                    className={`flex-1 rounded-xl border py-2 text-xs font-semibold transition ${
                      inputs.stressBufferPercent === buf
                        ? 'border-amber-500 bg-amber-50 text-amber-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    +{buf}%
                  </button>
                ))}
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                Added on top of last 5-yr peak base rate
              </p>
            </div>
          </div>
        </div>

        {/* Right: Income & Trap Guardrail */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="monthly-income"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase"
              >
                <Wallet className="h-3.5 w-3.5 text-slate-500" />
                Monthly Income (NPR)
              </label>
              <input
                id="monthly-income"
                type="number"
                min={10_000}
                step={5_000}
                value={inputs.monthlyIncome}
                onChange={(e) =>
                  updateField('monthlyIncome', Math.max(1, Number(e.target.value) || 0))
                }
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                {formatNPR(inputs.monthlyIncome, mode)} / month
              </p>
            </div>

            <div>
              <label
                htmlFor="existing-emi"
                className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase"
              >
                Existing EMIs (NPR)
              </label>
              <input
                id="existing-emi"
                type="number"
                min={0}
                step={2_000}
                value={inputs.existingEMI}
                onChange={(e) =>
                  updateField('existingEMI', Math.max(0, Number(e.target.value) || 0))
                }
                className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Car, personal, or other loans
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-slate-700 uppercase">
                <ShieldAlert className="h-3.5 w-3.5 text-emerald-600" />
                Target Max EMI-to-Income Limit
              </label>
              <span className="font-mono-num text-sm font-bold text-slate-900">
                {inputs.targetMaxRatioPercent}% of income
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INCOME_PRESETS.map((preset) => {
                const active = inputs.targetMaxRatioPercent === preset.value;
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => updateField('targetMaxRatioPercent', preset.value)}
                    className={`rounded-xl border px-2.5 py-2 text-left transition ${
                      active
                        ? preset.value <= 30
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                          : preset.value <= 50
                            ? 'border-amber-500 bg-amber-50 text-amber-900'
                            : 'border-rose-500 bg-rose-50 text-rose-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-xs font-bold">{preset.label}</div>
                    <div className="text-[10px] opacity-80">{preset.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

