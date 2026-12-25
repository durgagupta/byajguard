import { Home } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  evaluateRentVsBuy,
  formatNPR,
  type BankEvaluation,
  type PlannerInputs,
} from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  inputs: PlannerInputs;
  compactCurrency: boolean;
}

export function RentVsBuyCard({
  evaluation,
  inputs,
  compactCurrency,
}: Props) {
  const [monthlyRent, setMonthlyRent] = useState(30_000);
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [comparisonYears, setComparisonYears] = useState(5);

  const mode = compactCurrency ? 'compact' : 'full';

  const yearPresets = useMemo(() => {
    const base = [5, 10, 15, 20];
    if (!base.includes(inputs.tenureYears)) {
      base.push(inputs.tenureYears);
    }
    return base.sort((a, b) => a - b);
  }, [inputs.tenureYears]);

  const result = useMemo(
    () =>
      evaluateRentVsBuy(
        inputs.loanAmount,
        downPaymentPercent,
        evaluation.goodEMI,
        evaluation.worstEMI,
        monthlyRent,
        comparisonYears,
        inputs.tenureYears,
      ),
    [
      inputs.loanAmount,
      downPaymentPercent,
      evaluation.goodEMI,
      evaluation.worstEMI,
      monthlyRent,
      comparisonYears,
      inputs.tenureYears,
    ],
  );

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <Home className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Rent vs. Buy Reality Check ({evaluation.bank.shortName})
            </h3>
            <p className="text-xs text-slate-500">
              Compare your monthly rent against Good-Case &amp; Worst-Case EMI +
              upfront down payment
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 text-xs">
          <span className="px-2 text-[11px] font-medium text-slate-500">
            Compare:
          </span>
          {yearPresets.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setComparisonYears(yr)}
              className={`rounded-lg px-2.5 py-1 font-semibold transition ${
                comparisonYears === yr
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {yr}y
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-4">
          <div>
            <label
              htmlFor="monthly-rent"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-slate-700 uppercase"
            >
              Current Monthly Rent (NPR)
            </label>
            <input
              id="monthly-rent"
              type="number"
              min={0}
              step={2_000}
              value={monthlyRent}
              onChange={(e) =>
                setMonthlyRent(Math.max(0, Number(e.target.value) || 0))
              }
              className="font-mono-num w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="down-payment"
                className="text-xs font-semibold tracking-wide text-slate-700 uppercase"
              >
                Down Payment %
              </label>
              <span className="font-mono-num text-xs font-bold text-slate-800">
                {downPaymentPercent}% ({formatNPR(result.downPaymentAmount, mode)})
              </span>
            </div>
            <input
              id="down-payment"
              type="range"
              min={10}
              max={60}
              step={5}
              value={downPaymentPercent}
              onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
              className="w-full accent-amber-600"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Est. Property Value: {formatNPR(result.propertyValue, mode)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="text-xs font-semibold text-slate-600">
              {result.horizonYears}-Year Rent Total (5%/yr hike)
            </div>
            <div className="font-mono-num mt-1 text-xl font-extrabold text-slate-900">
              {formatNPR(result.horizonRentCost, mode)}
            </div>
            <div className="mt-2 text-[11px] text-slate-500">
              Current rent: {formatNPR(monthlyRent, 'full')}/mo
            </div>
          </div>

          <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
            <div className="text-xs font-semibold text-emerald-800">
              Buy vs. Rent (Good Case)
            </div>
            <div className="font-mono-num mt-1 text-xl font-extrabold text-emerald-950">
              {result.monthlyExtraCostGood >= 0 ? '+' : ''}
              {formatNPR(result.monthlyExtraCostGood, 'full')}/mo
            </div>
            <div className="mt-2 text-[11px] text-emerald-800">
              {result.horizonYears}-Yr EMI outflow:{' '}
              {formatNPR(result.horizonGoodOutflow, mode)}
            </div>
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
            <div className="text-xs font-semibold text-rose-800">
              Buy vs. Rent (Worst Case)
            </div>
            <div className="font-mono-num mt-1 text-xl font-extrabold text-rose-900">
              {result.monthlyExtraCostWorst >= 0 ? '+' : ''}
              {formatNPR(result.monthlyExtraCostWorst, 'full')}/mo
            </div>
            <div className="mt-2 text-[11px] text-rose-800">
              {result.horizonYears}-Yr EMI outflow:{' '}
              {formatNPR(result.horizonWorstOutflow, mode)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
