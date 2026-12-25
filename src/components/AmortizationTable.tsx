import { CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  buildYearlyAmortization,
  formatNPR,
  type BankEvaluation,
  type PlannerInputs,
} from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  inputs: PlannerInputs;
  compactCurrency: boolean;
}

export function AmortizationTable({
  evaluation,
  inputs,
  compactCurrency,
}: Props) {
  const [expanded, setExpanded] = useState(false);
  const mode = compactCurrency ? 'compact' : 'full';

  const { goodRows, worstRows } = useMemo(() => {
    if (!expanded) return { goodRows: [], worstRows: [] };
    return {
      goodRows: buildYearlyAmortization(
        inputs.loanAmount,
        evaluation.currentRate,
        inputs.tenureYears,
      ),
      worstRows: buildYearlyAmortization(
        inputs.loanAmount,
        evaluation.worstRate,
        inputs.tenureYears,
      ),
    };
  }, [
    expanded,
    inputs.loanAmount,
    inputs.tenureYears,
    evaluation.currentRate,
    evaluation.worstRate,
  ]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between gap-3 p-5 text-left transition hover:bg-slate-50/70"
      >
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <CalendarDays className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Yearly Amortization Schedule ({evaluation.bank.shortName})
            </h3>
            <p className="text-xs text-slate-500">
              Year-by-year Principal vs. Interest breakdown (Good Case{' '}
              {evaluation.currentRate.toFixed(2)}% vs. Worst Case{' '}
              {evaluation.worstRate.toFixed(2)}%)
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700">
          {expanded ? (
            <>
              Hide Schedule <ChevronUp className="h-4 w-4" />
            </>
          ) : (
            <>
              View {inputs.tenureYears}-Yr Schedule{' '}
              <ChevronDown className="h-4 w-4" />
            </>
          )}
        </span>
      </button>

      {expanded && (
        <div className="max-h-96 overflow-auto border-t border-slate-100">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Year</th>
                <th className="px-3 py-2.5 text-right text-emerald-700">
                  Good Principal
                </th>
                <th className="px-3 py-2.5 text-right text-emerald-700">
                  Good Interest
                </th>
                <th className="px-3 py-2.5 text-right text-rose-700">
                  Worst Principal
                </th>
                <th className="px-3 py-2.5 text-right text-rose-700">
                  Worst Interest
                </th>
                <th className="px-4 py-2.5 text-right">
                  Remaining Balance (Worst)
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {goodRows.map((g, idx) => {
                const w = worstRows[idx];
                return (
                  <tr key={g.year} className="hover:bg-slate-50">
                    <td className="font-mono-num px-4 py-2 font-semibold text-slate-800">
                      Year {g.year}
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-slate-700">
                      {formatNPR(g.principalPaid, mode)}
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-emerald-700">
                      {formatNPR(g.interestPaid, mode)}
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right text-slate-700">
                      {w ? formatNPR(w.principalPaid, mode) : '-'}
                    </td>
                    <td className="font-mono-num px-3 py-2 text-right font-semibold text-rose-700">
                      {w ? formatNPR(w.interestPaid, mode) : '-'}
                    </td>
                    <td className="font-mono-num px-4 py-2 text-right font-semibold text-slate-900">
                      {w ? formatNPR(w.endingBalance, mode) : '-'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

