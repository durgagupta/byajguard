import { ExternalLink, RotateCcw, Save, X } from 'lucide-react';
import { useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  formatNPR,
  type BankEvaluation,
  type BankOverride,
} from '../lib/loanMath';

interface Props {
  evaluation: BankEvaluation;
  existingOverride?: BankOverride;
  onSaveOverride: (bankId: string, next: BankOverride) => void;
  onClearOverride: (bankId: string) => void;
  onClose: () => void;
}

export function BankDetailModal({
  evaluation,
  existingOverride,
  onSaveOverride,
  onClearOverride,
  onClose,
}: Props) {
  const { bank } = evaluation;
  const [baseRate, setBaseRate] = useState(
    String(existingOverride?.currentBaseRate ?? bank.currentBaseRate),
  );
  const [premium, setPremium] = useState(
    String(existingOverride?.typicalPremium ?? bank.typicalPremium),
  );
  const [worstBase, setWorstBase] = useState(
    String(existingOverride?.customWorstBaseRate ?? evaluation.fiveYearMaxBase),
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedBase = Number.parseFloat(baseRate);
    const parsedPrem = Number.parseFloat(premium);
    const parsedWorst = Number.parseFloat(worstBase);

    onSaveOverride(bank.id, {
      currentBaseRate: Number.isFinite(parsedBase)
        ? Math.max(0, parsedBase)
        : bank.currentBaseRate,
      typicalPremium: Number.isFinite(parsedPrem)
        ? Math.max(0, parsedPrem)
        : bank.typicalPremium,
      customWorstBaseRate: Number.isFinite(parsedWorst)
        ? Math.max(0, parsedWorst)
        : evaluation.fiveYearMaxBase,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-bold text-slate-700">
                {bank.shortName}
              </span>
              <span className="text-xs text-slate-500">{bank.category} Bank</span>
            </div>
            <h3 className="mt-1 text-lg font-bold text-slate-900">{bank.name}</h3>
            {bank.note && (
              <p className="mt-0.5 text-xs text-slate-500">{bank.note}</p>
            )}
            {bank.sourceUrl && (
              <a
                href={bank.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:underline"
              >
                Official Bank Rate Source
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* 5-Year Base Rate Chart */}
        <div className="mt-5">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              Last 5-Year Historical Base Rate (2021–2026)
            </h4>
            <span className="font-mono-num text-xs text-slate-500">
              Min {evaluation.fiveYearMinBase.toFixed(2)}% · Peak{' '}
              {evaluation.fiveYearMaxBase.toFixed(2)}%
            </span>
          </div>
          <div className="h-48 w-full rounded-xl border border-slate-100 bg-slate-50/60 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={bank.fiveYearHistory}
                margin={{ top: 10, right: 16, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 11, fill: '#64748b' }}
                />
                <YAxis
                  domain={[3, 13]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#64748b' }}
                  width={38}
                />
                <Tooltip
                  formatter={(value: number) => [`${value.toFixed(2)}%`, 'Base Rate']}
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="baseRate"
                  stroke="#0f766e"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#0f766e' }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="mt-4 grid grid-cols-3 gap-3 text-xs">
          <div className="rounded-xl bg-emerald-50 p-3">
            <div className="text-emerald-800">Good EMI ({evaluation.currentRate.toFixed(2)}%)</div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-emerald-950">
              {formatNPR(evaluation.goodEMI, 'full')}
            </div>
            <div className="font-mono-num mt-0.5 text-[10px] text-emerald-700">
              {evaluation.effectiveCurrentBase.toFixed(2)}% base + {evaluation.effectivePremium.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl bg-slate-100 p-3">
            <div className="text-slate-600">Last 5-Yr Avg EMI ({evaluation.avgRate.toFixed(2)}%)</div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-slate-900">
              {formatNPR(evaluation.avgEMI, 'full')}
            </div>
            <div className="font-mono-num mt-0.5 text-[10px] text-slate-500">
              {evaluation.fiveYearAvgBase.toFixed(2)}% base + {evaluation.effectivePremium.toFixed(2)}%
            </div>
          </div>
          <div className="rounded-xl bg-rose-50 p-3">
            <div className="text-rose-800">Worst EMI ({evaluation.worstRate.toFixed(2)}%)</div>
            <div className="font-mono-num mt-0.5 text-sm font-bold text-rose-950">
              {formatNPR(evaluation.worstEMI, 'full')}
            </div>
            <div className="font-mono-num mt-0.5 text-[10px] text-rose-700">
              {evaluation.effectiveWorstBase.toFixed(2)}% peak + {evaluation.effectivePremium.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Custom Rate Override Form */}
        <form onSubmit={handleSave} className="mt-5 border-t border-slate-100 pt-4">
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-xs font-bold tracking-wide text-slate-700 uppercase">
              Customize Offer Letter Rates
            </h4>
            {evaluation.isOverridden && (
              <button
                type="button"
                onClick={() => {
                  onClearOverride(bank.id);
                  onClose();
                }}
                className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset to Default
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                Current Base Rate (%)
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="25"
                value={baseRate}
                onChange={(e) => setBaseRate(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                Locked Premium (%)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="15"
                value={premium}
                onChange={(e) => setPremium(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-medium text-slate-600">
                Worst-Case Base Rate (%)
              </label>
              <input
                type="number"
                step="0.05"
                min="0"
                max="25"
                value={worstBase}
                onChange={(e) => setWorstBase(e.target.value)}
                className="font-mono-num w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-900 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              <Save className="h-3.5 w-3.5" />
              Save Rate Override
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

