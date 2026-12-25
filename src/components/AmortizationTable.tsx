import { CalendarDays, ChevronDown, ChevronUp, Minus, Plus } from 'lucide-react';
import { Fragment, useMemo, useState } from 'react';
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
  const [expandedYears, setExpandedYears] = useState<Set<number>>(
    () => new Set([1]),
  );
  const mode = compactCurrency ? 'compact' : 'full';

  const toggleYear = (year: number) => {
    setExpandedYears((prev) => {
      const next = new Set(prev);
      if (next.has(year)) {
        next.delete(year);
      } else {
        next.add(year);
      }
      return next;
    });
  };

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
              Click any year&apos;s <strong className="text-slate-700">+</strong>{' '}
              to inspect monthly Principal vs. Interest (Good{' '}
              {evaluation.currentRate.toFixed(2)}% vs. Worst{' '}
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
        <div className="max-h-[28rem] overflow-auto border-t border-slate-100">
          <table className="w-full min-w-[700px] text-left text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] font-semibold text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-2.5">Year / Month</th>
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
                const isYearOpen = expandedYears.has(g.year);

                return (
                  <Fragment key={g.year}>
                    <tr
                      onClick={() => toggleYear(g.year)}
                      className="cursor-pointer bg-white transition hover:bg-slate-50"
                    >
                      <td className="font-mono-num px-4 py-2.5 font-semibold text-slate-800">
                        <span className="inline-flex items-center gap-2">
                          <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-slate-200 bg-slate-50 text-slate-600">
                            {isYearOpen ? (
                              <Minus className="h-3 w-3" />
                            ) : (
                              <Plus className="h-3 w-3" />
                            )}
                          </span>
                          Year {g.year}
                        </span>
                      </td>
                      <td className="font-mono-num px-3 py-2.5 text-right text-slate-700">
                        {formatNPR(g.principalPaid, mode)}
                      </td>
                      <td className="font-mono-num px-3 py-2.5 text-right text-emerald-700">
                        {formatNPR(g.interestPaid, mode)}
                      </td>
                      <td className="font-mono-num px-3 py-2.5 text-right text-slate-700">
                        {w ? formatNPR(w.principalPaid, mode) : '-'}
                      </td>
                      <td className="font-mono-num px-3 py-2.5 text-right font-semibold text-rose-700">
                        {w ? formatNPR(w.interestPaid, mode) : '-'}
                      </td>
                      <td className="font-mono-num px-4 py-2.5 text-right font-semibold text-slate-900">
                        {w ? formatNPR(w.endingBalance, mode) : '-'}
                      </td>
                    </tr>

                    {isYearOpen &&
                      g.months.map((gm, mIdx) => {
                        const wm = w?.months[mIdx];
                        return (
                          <tr
                            key={gm.globalMonth}
                            className="bg-slate-50/70 text-[11px] text-slate-600"
                          >
                            <td className="font-mono-num py-1.5 pr-4 pl-11">
                              Month {gm.monthInYear} (M{gm.globalMonth})
                            </td>
                            <td className="font-mono-num px-3 py-1.5 text-right">
                              {formatNPR(gm.principalPaid, 'full')}
                            </td>
                            <td className="font-mono-num px-3 py-1.5 text-right text-emerald-700">
                              {formatNPR(gm.interestPaid, 'full')}
                            </td>
                            <td className="font-mono-num px-3 py-1.5 text-right">
                              {wm ? formatNPR(wm.principalPaid, 'full') : '-'}
                            </td>
                            <td className="font-mono-num px-3 py-1.5 text-right text-rose-700">
                              {wm ? formatNPR(wm.interestPaid, 'full') : '-'}
                            </td>
                            <td className="font-mono-num px-4 py-1.5 text-right font-medium text-slate-700">
                              {wm ? formatNPR(wm.endingBalance, mode) : '-'}
                            </td>
                          </tr>
                        );
                      })}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
