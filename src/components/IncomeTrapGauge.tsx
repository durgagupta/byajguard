import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  buildSensitivityCurve,
  formatNPR,
  type BankEvaluation,
  type PlannerInputs,
} from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  inputs: PlannerInputs;
}

export function IncomeTrapGauge({ evaluation, inputs }: Props) {
  const minRate = Math.max(
    2,
    Math.floor((evaluation.currentRate - 0.5) * 2) / 2,
  );
  const maxRate = Math.max(
    minRate + 2,
    Math.ceil((evaluation.worstRate + 1) * 2) / 2,
  );

  const sensitivityData = buildSensitivityCurve(
    inputs.loanAmount,
    inputs.tenureYears,
    inputs.monthlyIncome,
    inputs.existingEMI,
    minRate,
    maxRate,
    0.5,
  );

  const clampedGood = Math.min(100, Math.max(0, evaluation.goodIncomeRatio));
  const clampedWorst = Math.min(100, Math.max(0, evaluation.worstIncomeRatio));

  const riskBadge = {
    safe: {
      label: 'Safe Zone (≤ 30%)',
      cls: 'bg-emerald-100 text-emerald-800 border-emerald-200',
      msg: 'Comfortable buffer even if Nepal bank base rates return to 5-year highs.',
    },
    moderate: {
      label: 'Moderate Load (31% – 45%)',
      cls: 'bg-amber-100 text-amber-800 border-amber-200',
      msg: 'Manageable, but leaves less room for lifestyle inflation or emergencies.',
    },
    stretched: {
      label: 'Stretched (46% – 60%)',
      cls: 'bg-orange-100 text-orange-900 border-orange-200',
      msg: 'Warning: A liquidity crunch like 2022–2023 will squeeze your monthly cashflow.',
    },
    trap: {
      label: 'Debt Trap Zone (> 60%)',
      cls: 'bg-rose-100 text-rose-900 border-rose-200',
      msg: 'High Trap Risk! What looks affordable at 5.5%–6% becomes unsustainable at peak rates.',
    },
  }[evaluation.riskLevel];

  return (
    <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* Left: Income-to-EMI Trap Gauge */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              Income-to-EMI Trap Meter ({evaluation.bank.shortName})
            </h3>
            <p className="text-xs text-slate-500">
              Share of {formatNPR(inputs.monthlyIncome, 'full')} monthly income
            </p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-bold ${riskBadge.cls}`}
          >
            {riskBadge.label}
          </span>
        </div>

        {/* Visual Bar */}
        <div className="mt-6">
          <div className="relative h-5 w-full overflow-hidden rounded-full bg-slate-100">
            {/* Background zones */}
            <div className="absolute inset-y-0 left-0 w-[30%] bg-emerald-100/80" />
            <div className="absolute inset-y-0 left-[30%] w-[15%] bg-amber-100/80" />
            <div className="absolute inset-y-0 left-[45%] w-[15%] bg-orange-100/80" />
            <div className="absolute inset-y-0 left-[60%] w-[40%] bg-rose-100/80" />

            {/* Worst case bar */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-rose-500/75 transition-all duration-300"
              style={{ width: `${clampedWorst}%` }}
            />
            {/* Good case bar */}
            <div
              className="absolute inset-y-0 left-0 rounded-full bg-emerald-600 transition-all duration-300"
              style={{ width: `${clampedGood}%` }}
            />
          </div>

          <div className="mt-2 flex justify-between text-[11px] font-medium text-slate-500">
            <span>0%</span>
            <span className="text-emerald-700">30% Safe</span>
            <span className="text-amber-700">45%</span>
            <span className="text-orange-700">60%</span>
            <span className="text-rose-700">70%+ Trap</span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 text-xs">
          <div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Good Case Burden
            </div>
            <div className="font-mono-num mt-0.5 text-base font-bold text-slate-900">
              {evaluation.goodIncomeRatio.toFixed(1)}%
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-slate-500">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
              Worst Case Burden
            </div>
            <div className="font-mono-num mt-0.5 text-base font-bold text-rose-700">
              {evaluation.worstIncomeRatio.toFixed(1)}%
            </div>
          </div>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-slate-600">
          {riskBadge.msg}
        </p>
      </div>

      {/* Right: EMI Sensitivity Curve */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              EMI Shock Curve ({evaluation.bank.shortName}:{' '}
              {evaluation.currentRate.toFixed(2)}% to{' '}
              {evaluation.worstRate.toFixed(2)}%)
            </h3>
            <p className="text-xs text-slate-500">
              Monthly EMI from {evaluation.bank.shortName}&apos;s Current Full
              Rate to 5-Yr Peak Full Rate
            </p>
          </div>
          <span className="font-mono-num text-xs font-semibold text-slate-500">
            {inputs.tenureYears}Y Tenure
          </span>
        </div>

        <div className="h-52 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={sensitivityData}
              margin={{ top: 22, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="emiGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0f766e" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#0f766e" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis
                dataKey="rate"
                type="number"
                domain={[minRate, maxRate]}
                tickCount={6}
                tickFormatter={(v) => `${Number(v).toFixed(1)}%`}
                tick={{ fontSize: 11, fill: '#64748b' }}
              />
              <YAxis
                tickFormatter={(v) => `${Math.round(v / 1000)}k`}
                tick={{ fontSize: 11, fill: '#64748b' }}
                width={45}
              />
              <Tooltip
                formatter={(value: number) => [
                  formatNPR(value, 'full'),
                  'Monthly EMI',
                ]}
                labelFormatter={(label) =>
                  `Interest Rate: ${Number(label).toFixed(2)}%`
                }
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#e2e8f0',
                  fontSize: '12px',
                }}
              />
              <ReferenceLine
                x={Number(evaluation.currentRate.toFixed(2))}
                stroke="#059669"
                strokeDasharray="4 4"
                label={{
                  value: `Now (${evaluation.currentRate.toFixed(2)}%)`,
                  position: 'top',
                  fill: '#059669',
                  fontSize: 10,
                }}
              />
              <ReferenceLine
                x={Number(evaluation.worstRate.toFixed(2))}
                stroke="#e11d48"
                strokeDasharray="4 4"
                label={{
                  value: `Peak (${evaluation.worstRate.toFixed(2)}%)`,
                  position: 'top',
                  fill: '#e11d48',
                  fontSize: 10,
                }}
              />
              <Area
                type="monotone"
                dataKey="emi"
                stroke="#0f766e"
                strokeWidth={2.5}
                fill="url(#emiGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}

