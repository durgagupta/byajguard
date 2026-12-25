import { Check, Copy, Link2, MessageSquareShare } from 'lucide-react';
import { useState } from 'react';
import type { BankEvaluation, PlannerInputs } from '../lib/loanMath';
import { buildFamilySummaryText, encodeShareUrl } from '../lib/shareLink';

interface Props {
  evaluation: BankEvaluation;
  inputs: PlannerInputs;
}

export function SharePlanBar({ evaluation, inputs }: Props) {
  const [copiedType, setCopiedType] = useState<'link' | 'summary' | null>(null);

  const handleCopy = async (type: 'link' | 'summary') => {
    const baseUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}${window.location.pathname}`
        : 'https://byajguard.durgagupta.com.np/';

    const shareUrl = encodeShareUrl(baseUrl, {
      inputs,
      selectedBankId: evaluation.bank.id,
    });

    const text =
      type === 'link'
        ? shareUrl
        : buildFamilySummaryText(evaluation, inputs, shareUrl);

    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs">
      <div className="flex items-center gap-2 text-xs text-slate-600">
        <MessageSquareShare className="h-4 w-4 text-emerald-700" />
        <span>
          Discuss with family or your bank RM —{' '}
          <strong className="text-slate-800">
            nothing is saved on our servers
          </strong>
          .
        </span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => handleCopy('link')}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-500 hover:text-emerald-700"
        >
          {copiedType === 'link' ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              Link Copied
            </>
          ) : (
            <>
              <Link2 className="h-3.5 w-3.5" />
              Copy Share Link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => handleCopy('summary')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          {copiedType === 'summary' ? (
            <>
              <Check className="h-3.5 w-3.5" />
              Summary Copied
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              Copy Family Summary
            </>
          )}
        </button>
      </div>
    </div>
  );
}

