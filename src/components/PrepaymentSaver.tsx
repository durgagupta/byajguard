import { FastForward, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatNPR,
  simulatePrepayment,
  type BankEvaluation,
  type PlannerInputs,
} from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  inputs: PlannerInputs;
  compactCurrency: boolean;
}

const EXTRA_MONTHLY_PRESETS = [0, 5_000, 10_000, 25_000];
const LUMP_SUM_PRESETS = [
  { label: 'रू 0', value: 0 },
  { label: '1 Lakh/yr', value: 100_000 },
  { label: '2 Lakh/yr', value: 200_000 },
  { label: '5 Lakh/yr', value: 500_000 },
];

export function PrepaymentSaver({
  evaluation,
  inputs,
  compactCurrency,
}: Props) {
  const [extraMonthly, setExtraMonthly] = useState(10_000);
  const [annualLumpSum, setAnnualLumpSum] = useState(100_000);
  const [useWorstRate, setUseWorstRate] = useState(true);

  const mode = compactCurrency ? 'compact' : 'full';
  const activeRate = useWorstRate
    ? evaluation.worstRate
    : evaluation.currentRate;

  const result = useMemo(
    () =>
      simulatePrepayment(
        inputs.loanAmount,
        activeRate,
        inputs.tenureYears,
        extraMonthly,
        annualLumpSum,
      ),
    [
      inputs.loanAmount,
      activeRate,
      inputs.tenureYears,
      extraMonthly,
      annualLumpSum,
    ],
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
            <FastForward className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Prepayment &amp; Dashain Lump-Sum Saver ({evaluation.bank.shortName})
            </h3>
            <p className="text-xs text-slate-500">
              See how extra payments crush interest and shave years off your loan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          <button
            type="button"
            onClick={() => setUseWorstRate(false)}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              !useWorstRate
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Current ({evaluation.currentRate.toFixed(2)}%)
          </button>
          <button
            type="button"
            onClick={() => setUseWorstRate(true)}
            className={`rounded-lg px-2.5 py-1 font-semibold transition ${
              useWorstRate
                ? 'bg-white text-rose-700 shadow-xs'
                : 'text-slate-600'
            }`}
          >
            Worst Case ({evaluation.worstRate.toFixed(2)}%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls & Savings */}
        <div className="space-y-4 lg:col-span-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Extra Monthly Payment
              </label>
              <span className="font-mono-num text-xs font-bold text-indigo-700">
                +{formatNPR(extraMonthly, 'full')}/mo
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {EXTRA_MONTHLY_PRESETS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setExtraMonthly(amt)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    extraMonthly === amt
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {amt === 0 ? 'रू 0' : `+${amt / 1000}k`}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold tracking-wide text-slate-700 uppercase">
                Annual Dashain / Bonus Lump Sum
              </label>
              <span className="font-mono-num text-xs font-bold text-indigo-700">
                {formatNPR(annualLumpSum, mode)}/yr
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {LUMP_SUM_PRESETS.map((p) => (
                <button
                  key={p.value}
                  type="button"
                  onClick={() => setAnnualLumpSum(p.value)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    annualLumpSum === p.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
            <div>
              <div className="flex items-center gap-1 text-[11px] font-semibold text-indigo-800">
                <Sparkles className="h-3.5 w-3.5" />
                Time Saved
              </div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-indigo-950">
                {result.yearsSaved} yrs
              </div>
              <div className="text-[11px] text-indigo-700">
                Loan ends in {(result.newMonths / 12).toFixed(1)} yrs
              </div>
            </div>

            <div>
              <div className="text-[11px] font-semibold text-emerald-800">
                Interest Saved
              </div>
              <div className="font-mono-num mt-1 text-2xl font-extrabold text-emerald-700">
                {formatNPR(result.interestSaved, mode)}
              </div>
              <div className="text-[11px] text-slate-600">
                vs. {formatNPR(result.baselineTotalInterest, mode)}
              </div>
            </div>
          </div>
        </div>

        {/* Balance Payoff Chart */}
        <div className="lg:col-span-7">
          <div className="mb-2 text-xs font-semibold text-slate-600">
            Remaining Loan Balance: Regular Schedule vs. Prepayment
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={result.yearlySchedule}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="year"
                  tickFormatter={(y) => `Yr ${y}`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  tickFormatter={(v) =>
                    v >= 10_000_000
                      ? `${(v / 10_000_000).toFixed(1)}Cr`
                      : `${Math.round(v / 100_000)}L`
                  }
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  width={48}
                />
                <Tooltip
                  formatter={(value: number, name: string) => [
                    formatNPR(value, mode),
                    name,
                  ]}
                  labelFormatter={(yr) => `Year ${yr}`}
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="baselineBalance"
                  name="Regular EMI"
                  stroke="#94a3b8"
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="acceleratedBalance"
                  name="With Prepayment"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}

