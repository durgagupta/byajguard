export type BankCategory = 'Government' | 'Joint Venture' | 'Private';

export interface BaseRatePoint {
  period: string;
  baseRate: number;
}

export interface NepalBank {
  id: string;
  name: string;
  shortName: string;
  category: BankCategory;
  currentBaseRate: number;
  typicalPremium: number;
  fiveYearHistory: BaseRatePoint[];
  ltvLimitPercent: number;
  maxTenureYears: number;
  note?: string;
}

export interface BankOverride {
  currentBaseRate?: number;
  typicalPremium?: number;
  customWorstBaseRate?: number;
}

export type RiskLevel = 'safe' | 'moderate' | 'stretched' | 'trap';

export interface PlannerInputs {
  loanAmount: number;
  tenureYears: number;
  monthlyIncome: number;
  existingEMI: number;
  targetMaxRatioPercent: number;
  stressBufferPercent: number;
}

export interface BankEvaluation {
  bank: NepalBank;
  effectiveCurrentBase: number;
  effectivePremium: number;
  effectiveWorstBase: number;
  fiveYearMinBase: number;
  fiveYearAvgBase: number;
  fiveYearMaxBase: number;
  currentRate: number;
  avgRate: number;
  worstRate: number;
  rateVolatility: number;
  goodEMI: number;
  avgEMI: number;
  worstEMI: number;
  emiJumpAmount: number;
  emiJumpPercent: number;
  totalInterestGood: number;
  totalInterestWorst: number;
  extraInterestWorst: number;
  goodIncomeRatio: number;
  worstIncomeRatio: number;
  riskLevel: RiskLevel;
  maxSafeLoanAtTarget: number;
  maxSafeLoanAt30: number;
  isOverridden: boolean;
}

/**
 * Calculates monthly EMI using standard reducing-balance amortization.
 */
export function calculateEMI(
  principal: number,
  annualRatePercent: number,
  tenureYears: number,
): number {
  if (principal <= 0 || tenureYears <= 0) return 0;
  const totalMonths = Math.round(tenureYears * 12);
  if (totalMonths <= 0) return 0;

  if (annualRatePercent <= 0) {
    return principal / totalMonths;
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (principal * monthlyRate * factor) / (factor - 1);
}

/**
 * Inverse EMI formula: computes the maximum principal affordable for a given monthly EMI.
 */
export function calculateMaxLoanFromEMI(
  maxMonthlyEMI: number,
  annualRatePercent: number,
  tenureYears: number,
): number {
  if (maxMonthlyEMI <= 0 || tenureYears <= 0) return 0;
  const totalMonths = Math.round(tenureYears * 12);
  if (totalMonths <= 0) return 0;

  if (annualRatePercent <= 0) {
    return maxMonthlyEMI * totalMonths;
  }

  const monthlyRate = annualRatePercent / 12 / 100;
  const factor = Math.pow(1 + monthlyRate, totalMonths);
  return (maxMonthlyEMI * (factor - 1)) / (monthlyRate * factor);
}

/**
 * Classifies total monthly EMI-to-income percentage into affordability/trap zones.
 */
export function classifyIncomeRatio(ratioPercent: number): RiskLevel {
  if (ratioPercent <= 30) return 'safe';
  if (ratioPercent <= 45) return 'moderate';
  if (ratioPercent <= 60) return 'stretched';
  return 'trap';
}

/**
 * Computes Good Case (current rate), 5-year Average, and Worst Case (5-year peak base + locked premium)
 * for a given bank and borrower profile.
 */
export function evaluateBankScenario(
  bank: NepalBank,
  inputs: PlannerInputs,
  override?: BankOverride,
): BankEvaluation {
  const historyRates = bank.fiveYearHistory.map((p) => p.baseRate);
  const fiveYearMinBase = Math.min(...historyRates, bank.currentBaseRate);
  const fiveYearMaxBase = Math.max(...historyRates, bank.currentBaseRate);
  const fiveYearAvgBase =
    historyRates.length > 0
      ? historyRates.reduce((sum, r) => sum + r, 0) / historyRates.length
      : bank.currentBaseRate;

  const isOverridden = Boolean(
    override &&
      (override.currentBaseRate !== undefined ||
        override.typicalPremium !== undefined ||
        override.customWorstBaseRate !== undefined),
  );

  const effectiveCurrentBase = override?.currentBaseRate ?? bank.currentBaseRate;
  const effectivePremium = override?.typicalPremium ?? bank.typicalPremium;
  const effectiveWorstBase =
    (override?.customWorstBaseRate ?? fiveYearMaxBase) + inputs.stressBufferPercent;

  const currentRate = Math.max(0, effectiveCurrentBase + effectivePremium);
  const avgRate = Math.max(0, fiveYearAvgBase + effectivePremium);
  const worstRate = Math.max(currentRate, effectiveWorstBase + effectivePremium);
  const rateVolatility = Math.max(0, worstRate - currentRate);

  const totalMonths = Math.max(1, Math.round(inputs.tenureYears * 12));
  const goodEMI = calculateEMI(inputs.loanAmount, currentRate, inputs.tenureYears);
  const avgEMI = calculateEMI(inputs.loanAmount, avgRate, inputs.tenureYears);
  const worstEMI = calculateEMI(inputs.loanAmount, worstRate, inputs.tenureYears);

  const emiJumpAmount = Math.max(0, worstEMI - goodEMI);
  const emiJumpPercent = goodEMI > 0 ? (emiJumpAmount / goodEMI) * 100 : 0;

  const totalInterestGood = Math.max(0, goodEMI * totalMonths - inputs.loanAmount);
  const totalInterestWorst = Math.max(0, worstEMI * totalMonths - inputs.loanAmount);
  const extraInterestWorst = Math.max(0, totalInterestWorst - totalInterestGood);

  const safeIncome = Math.max(1, inputs.monthlyIncome);
  const goodIncomeRatio = ((goodEMI + inputs.existingEMI) / safeIncome) * 100;
  const worstIncomeRatio = ((worstEMI + inputs.existingEMI) / safeIncome) * 100;

  const riskLevel = classifyIncomeRatio(worstIncomeRatio);

  const availableForTarget = Math.max(
    0,
    (inputs.monthlyIncome * inputs.targetMaxRatioPercent) / 100 - inputs.existingEMI,
  );
  const availableFor30 = Math.max(
    0,
    (inputs.monthlyIncome * 30) / 100 - inputs.existingEMI,
  );

  const maxSafeLoanAtTarget = calculateMaxLoanFromEMI(
    availableForTarget,
    worstRate,
    inputs.tenureYears,
  );
  const maxSafeLoanAt30 = calculateMaxLoanFromEMI(
    availableFor30,
    worstRate,
    inputs.tenureYears,
  );

  return {
    bank,
    effectiveCurrentBase,
    effectivePremium,
    effectiveWorstBase,
    fiveYearMinBase,
    fiveYearAvgBase,
    fiveYearMaxBase,
    currentRate,
    avgRate,
    worstRate,
    rateVolatility,
    goodEMI,
    avgEMI,
    worstEMI,
    emiJumpAmount,
    emiJumpPercent,
    totalInterestGood,
    totalInterestWorst,
    extraInterestWorst,
    goodIncomeRatio,
    worstIncomeRatio,
    riskLevel,
    maxSafeLoanAtTarget,
    maxSafeLoanAt30,
    isOverridden,
  };
}

export interface SensitivityPoint {
  rate: number;
  emi: number;
  incomeRatio: number;
}

/**
 * Generates an EMI sensitivity curve across interest rates (e.g. 5% to 15%).
 */
export function buildSensitivityCurve(
  loanAmount: number,
  tenureYears: number,
  monthlyIncome: number,
  existingEMI: number,
  minRate = 5,
  maxRate = 15,
  step = 0.5,
): SensitivityPoint[] {
  const points: SensitivityPoint[] = [];
  const safeIncome = Math.max(1, monthlyIncome);
  for (let r = minRate; r <= maxRate + 1e-6; r += step) {
    const rate = Number(r.toFixed(2));
    const emi = calculateEMI(loanAmount, rate, tenureYears);
    const incomeRatio = ((emi + existingEMI) / safeIncome) * 100;
    points.push({ rate, emi: Math.round(emi), incomeRatio: Number(incomeRatio.toFixed(1)) });
  }
  return points;
}

/**
 * Formats numbers in Nepali currency (NPR / रू) using either full South Asian grouping (1,50,00,000)
 * or compact Lakh / Crore notation.
 */
export function formatNPR(amount: number, mode: 'full' | 'compact' = 'full'): string {
  if (!Number.isFinite(amount)) return 'रू 0';
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const abs = Math.abs(rounded);

  if (mode === 'compact') {
    if (abs >= 10_000_000) {
      return `${sign}रू ${(abs / 10_000_000).toFixed(2)} Cr`;
    }
    if (abs >= 100_000) {
      return `${sign}रू ${(abs / 100_000).toFixed(2)} Lakh`;
    }
  }

  return `${sign}रू ${abs.toLocaleString('en-IN')}`;
}

