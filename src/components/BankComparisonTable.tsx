import {
  ArrowUpDown,
  Award,
  Building2,
  Edit3,
  ExternalLink,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  formatNPR,
  type BankCategory,
  type BankEvaluation,
} from '../lib/loanMath';

type SortKey = 'worstEMI' | 'goodEMI' | 'volatility' | 'name';

interface Props {
  evaluations: BankEvaluation[];
  selectedBankId: string;
  onSelectBank: (bankId: string) => void;
  onInspectBank: (evaluation: BankEvaluation) => void;
}

const RISK_PILL: Record<
  BankEvaluation['riskLevel'],
  { label: string; className: string }
> = {
  safe: {
    label: 'Safe ≤30%',
    className: 'bg-emerald-100 text-emerald-800',
  },
  moderate: {
    label: 'Moderate',
    className: 'bg-amber-100 text-amber-800',
  },
  stretched: {
    label: 'Stretched',
    className: 'bg-orange-100 text-orange-900',
  },
  trap: {
    label: 'Debt Trap',
    className: 'bg-rose-100 text-rose-800',
  },
};

export function BankComparisonTable({
  evaluations,
  selectedBankId,
  onSelectBank,
  onInspectBank,
}: Props) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'All' | BankCategory>('All');
  const [sortBy, setSortBy] = useState<SortKey>('worstEMI');

  const bestWorstCaseId = useMemo(() => {
    if (evaluations.length === 0) return '';
    return [...evaluations].sort((a, b) => a.worstEMI - b.worstEMI)[0].bank.id;
  }, [evaluations]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evaluations
      .filter((ev) => {
        if (category !== 'All' && ev.bank.category !== category) return false;
        if (!q) return true;
        return (
          ev.bank.name.toLowerCase().includes(q) ||
          ev.bank.shortName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'worstEMI':
            return a.worstEMI - b.worstEMI;
          case 'goodEMI':
            return a.goodEMI - b.goodEMI;
          case 'volatility':
            return a.rateVolatility - b.rateVolatility;
          case 'name':
            return a.bank.name.localeCompare(b.bank.name);
        }
      });
  }, [evaluations, search, category, sortBy]);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              All 20 Nepal Commercial Banks — Good vs. Worst Case
            </h2>
            <p className="text-xs text-slate-500">
              Click any bank to preview it above, or click &ldquo;Last 5-Yr / Edit&rdquo; to customize its offer rate
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search bank..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-44 rounded-xl border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as 'All' | BankCategory)}
            aria-label="Filter by bank category"
            className="rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-emerald-500 focus:outline-none"
          >
            <option value="All">All Categories</option>
            <option value="Government">Government</option>
            <option value="Joint Venture">Joint Venture</option>
            <option value="Private">Private</option>
          </select>

          <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs">
            <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort banks"
              className="bg-transparent font-medium text-slate-700 focus:outline-none"
            >
              <option value="worstEMI">Lowest Worst-Case EMI</option>
              <option value="goodEMI">Lowest Current EMI</option>
              <option value="volatility">Lowest Last 5-Yr Volatility</option>
              <option value="name">Bank Name (A–Z)</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-left text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-4 py-3">Bank</th>
              <th className="px-3 py-3 text-right">Current Full Rate</th>
              <th className="px-3 py-3 text-right">Last 5-Yr Peak Full Rate</th>
              <th className="px-3 py-3 text-right">Good EMI / mo</th>
              <th className="px-3 py-3 text-right">Worst EMI / mo</th>
              <th className="px-3 py-3 text-right">Worst Income %</th>
              <th className="px-3 py-3 text-center">Risk Status</th>
              <th className="px-4 py-3 text-right">History &amp; Edit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((ev) => {
              const isSelected = ev.bank.id === selectedBankId;
              const isBest = ev.bank.id === bestWorstCaseId;
              const pill = RISK_PILL[ev.riskLevel];

              return (
                <tr
                  key={ev.bank.id}
                  onClick={() => onSelectBank(ev.bank.id)}
                  className={`cursor-pointer transition ${
                    isSelected
                      ? 'bg-emerald-50/70'
                      : 'hover:bg-slate-50'
                  }`}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <span>{ev.bank.name}</span>
                          {isBest && (
                            <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                              <Award className="h-3 w-3" />
                              Best Worst-Case
                            </span>
                          )}
                          {ev.isOverridden && (
                            <span className="rounded-full bg-indigo-100 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-700">
                              Edited
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-slate-500">
                          <span>
                            {ev.bank.shortName} · {ev.bank.category} · Base{' '}
                            {ev.effectiveCurrentBase.toFixed(2)}% +{' '}
                            {ev.effectivePremium.toFixed(2)}%
                          </span>
                          {ev.bank.sourceUrl && (
                            <a
                              href={ev.bank.sourceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-0.5 font-semibold text-emerald-700 hover:underline"
                            >
                              · Source
                              <ExternalLink className="h-2.5 w-2.5" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-semibold text-emerald-700">
                    {ev.currentRate.toFixed(2)}%
                    <div className="text-[10px] font-normal text-slate-400">
                      {ev.effectiveCurrentBase.toFixed(2)}% +{' '}
                      {ev.effectivePremium.toFixed(2)}%
                    </div>
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-semibold text-rose-700">
                    {ev.worstRate.toFixed(2)}%
                    <div className="text-[10px] font-normal text-slate-500">
                      {ev.effectiveWorstBase.toFixed(2)}% +{' '}
                      {ev.effectivePremium.toFixed(2)}%
                    </div>
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-semibold text-slate-800">
                    {formatNPR(ev.goodEMI, 'full')}
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-bold text-slate-900">
                    {formatNPR(ev.worstEMI, 'full')}
                    <div className="text-[10px] font-medium text-rose-600">
                      +{formatNPR(ev.emiJumpAmount, 'full')}
                    </div>
                  </td>
                  <td className="font-mono-num px-3 py-3 text-right font-bold text-slate-800">
                    {ev.worstIncomeRatio.toFixed(1)}%
                  </td>
                  <td className="px-3 py-3 text-center">
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold ${pill.className}`}
                    >
                      {pill.label}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectBank(ev);
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
                    >
                      <Edit3 className="h-3 w-3" />
                      Last 5-Yr / Edit
                    </button>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  No Nepal commercial banks match &ldquo;{search}&rdquo;.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

