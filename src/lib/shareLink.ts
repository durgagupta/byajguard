import {
  formatNPR,
  LOAN_TYPE_CONFIG,
  type BankEvaluation,
  type LoanType,
  type PlannerInputs,
} from './loanMath';

export interface ShareableState {
  inputs: PlannerInputs;
  selectedBankId: string;
}

/**
 * Encodes the user's loan scenario into a clean URL with query parameters (zero server storage).
 */
export function encodeShareUrl(
  baseUrl: string,
  state: ShareableState,
): string {
  const url = new URL(baseUrl);
  const { inputs, selectedBankId } = state;
  url.searchParams.set('loan', String(Math.round(inputs.loanAmount)));
  url.searchParams.set('tenure', String(inputs.tenureYears));
  url.searchParams.set('income', String(Math.round(inputs.monthlyIncome)));
  if (inputs.existingEMI > 0) {
    url.searchParams.set('emi', String(Math.round(inputs.existingEMI)));
  } else {
    url.searchParams.delete('emi');
  }
  url.searchParams.set('target', String(inputs.targetMaxRatioPercent));
  if (inputs.stressBufferPercent > 0) {
    url.searchParams.set('buf', String(inputs.stressBufferPercent));
  } else {
    url.searchParams.delete('buf');
  }
  url.searchParams.set('type', inputs.loanType ?? 'home');
  url.searchParams.set('bank', selectedBankId);
  url.searchParams.delete('reset');
  return url.toString();
}

/**
 * Safely parses shared URL query parameters, returning partial overrides or null if none present.
 */
export function parseShareParams(search: string): {
  inputs?: Partial<PlannerInputs>;
  selectedBankId?: string;
} | null {
  const params = new URLSearchParams(search);
  if (!params.has('loan') && !params.has('bank') && !params.has('income')) {
    return null;
  }

  const inputs: Partial<PlannerInputs> = {};
  const loan = Number(params.get('loan'));
  if (Number.isFinite(loan) && loan >= 100_000 && loan <= 100_000_000) {
    inputs.loanAmount = loan;
  }

  const tenure = Number(params.get('tenure'));
  if (Number.isFinite(tenure) && tenure >= 1 && tenure <= 40) {
    inputs.tenureYears = Math.round(tenure);
  }

  const income = Number(params.get('income'));
  if (Number.isFinite(income) && income >= 10_000 && income <= 50_000_000) {
    inputs.monthlyIncome = income;
  }

  const emi = Number(params.get('emi'));
  if (Number.isFinite(emi) && emi >= 0 && emi <= 10_000_000) {
    inputs.existingEMI = emi;
  }

  const target = Number(params.get('target'));
  if (Number.isFinite(target) && target >= 10 && target <= 80) {
    inputs.targetMaxRatioPercent = target;
  }

  const buf = Number(params.get('buf'));
  if (Number.isFinite(buf) && buf >= 0 && buf <= 5) {
    inputs.stressBufferPercent = buf;
  }

  const rawType = params.get('type') as LoanType | null;
  if (rawType === 'home' || rawType === 'auto' || rawType === 'education') {
    inputs.loanType = rawType;
  }

  const bank = params.get('bank');
  return {
    inputs,
    ...(bank ? { selectedBankId: bank } : {}),
  };
}

/**
 * Generates a concise family/WhatsApp-ready summary of the borrower's Good vs. Worst Case plan.
 */
export function buildFamilySummaryText(
  evaluation: BankEvaluation,
  inputs: PlannerInputs,
  shareUrl: string,
): string {
  const loanLabel = LOAN_TYPE_CONFIG[inputs.loanType ?? 'home'].label;
  return [
    `ByajGuard ${loanLabel} Check (${evaluation.bank.name})`,
    `Loan: ${formatNPR(inputs.loanAmount, 'compact')} for ${inputs.tenureYears} yrs | Income: ${formatNPR(inputs.monthlyIncome, 'compact')}/mo`,
    `Good Case (${evaluation.currentRate.toFixed(2)}%): ${formatNPR(evaluation.goodEMI, 'full')}/mo (${evaluation.goodIncomeRatio.toFixed(1)}% of income)`,
    `Worst Case (${evaluation.worstRate.toFixed(2)}%): ${formatNPR(evaluation.worstEMI, 'full')}/mo (${evaluation.worstIncomeRatio.toFixed(1)}% of income)`,
    `Safe Max Loan (${inputs.targetMaxRatioPercent}% rule): ${formatNPR(evaluation.maxSafeLoanAtTarget, 'compact')}`,
    `View plan: ${shareUrl}`,
  ].join('\n');
}

