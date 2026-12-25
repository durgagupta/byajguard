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
  sourceUrl?: string;
}

export interface BankOverride {
  currentBaseRate?: number;
  typicalPremium?: number;
  customWorstBaseRate?: number;
}

export type RiskLevel = 'safe' | 'moderate' | 'stretched' | 'trap';
export type LoanType = 'home' | 'auto' | 'education';

export const LOAN_TYPE_CONFIG: Record<
  LoanType,
  {
    label: string;
    maxTenureYears: number;
    defaultTenureYears: number;
    defaultLoanAmount: number;
    spreadDeltaPercent: number;
    ltvNote: string;
  }
> = {
  home: {
    label: 'Home Loan',
    maxTenureYears: 40,
    defaultTenureYears: 20,
    defaultLoanAmount: 10_000_000,
    spreadDeltaPercent: 0,
    ltvNote: 'Up to 80% LTV (first-time buyers)',
  },
  auto: {
    label: 'Auto Loan',
    maxTenureYears: 8,
    defaultTenureYears: 7,
    defaultLoanAmount: 3_000_000,
    spreadDeltaPercent: 0.5,
    ltvNote: 'Typically 50%–60% LTV, +0.5% spread',
  },
  education: {
    label: 'Education Loan',
    maxTenureYears: 15,
    defaultTenureYears: 10,
    defaultLoanAmount: 2_500_000,
    spreadDeltaPercent: 0.75,
    ltvNote: 'Collateral-backed, +0.75% spread',
  },
};

export interface PlannerInputs {
  loanAmount: number;
  tenureYears: number;
  monthlyIncome: number;
  existingEMI: number;
  targetMaxRatioPercent: number;
  stressBufferPercent: number;
  loanType?: LoanType;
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

  const loanSpreadDelta =
    override?.typicalPremium !== undefined
      ? 0
      : LOAN_TYPE_CONFIG[inputs.loanType ?? 'home'].spreadDeltaPercent;

  const effectiveCurrentBase = override?.currentBaseRate ?? bank.currentBaseRate;
  const effectivePremium =
    (override?.typicalPremium ?? bank.typicalPremium) + loanSpreadDelta;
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

export interface PrepaymentSchedulePoint {
  year: number;
  baselineBalance: number;
  acceleratedBalance: number;
}

export interface PrepaymentResult {
  baselineMonths: number;
  newMonths: number;
  monthsSaved: number;
  yearsSaved: number;
  baselineTotalInterest: number;
  newTotalInterest: number;
  interestSaved: number;
  yearlySchedule: PrepaymentSchedulePoint[];
}

/**
 * Simulates month-by-month reducing-balance amortization with extra monthly payments
 * and an annual lump-sum prepayment (e.g., Dashain/annual bonus applied every 12th month).
 */
export function simulatePrepayment(
  principal: number,
  annualRatePercent: number,
  tenureYears: number,
  extraMonthly: number,
  annualLumpSum: number,
): PrepaymentResult {
  const totalMonths = Math.max(1, Math.round(tenureYears * 12));
  if (principal <= 0) {
    return {
      baselineMonths: totalMonths,
      newMonths: totalMonths,
      monthsSaved: 0,
      yearsSaved: 0,
      baselineTotalInterest: 0,
      newTotalInterest: 0,
      interestSaved: 0,
      yearlySchedule: [],
    };
  }

  const monthlyRate = Math.max(0, annualRatePercent) / 12 / 100;
  const baseEMI = calculateEMI(principal, annualRatePercent, tenureYears);
  const safeExtra = Math.max(0, extraMonthly);
  const safeLump = Math.max(0, annualLumpSum);

  let baseBal = principal;
  let accBal = principal;
  let baselineTotalInterest = 0;
  let newTotalInterest = 0;
  let newMonths = 0;

  const yearlySchedule: PrepaymentSchedulePoint[] = [
    { year: 0, baselineBalance: Math.round(principal), acceleratedBalance: Math.round(principal) },
  ];

  for (let m = 1; m <= totalMonths; m++) {
    if (baseBal > 0) {
      const baseInt = baseBal * monthlyRate;
      baselineTotalInterest += baseInt;
      const basePrin = Math.min(baseBal, baseEMI - baseInt);
      baseBal = Math.max(0, baseBal - basePrin);
    }

    if (accBal > 0) {
      const accInt = accBal * monthlyRate;
      newTotalInterest += accInt;
      const lumpThisMonth = m % 12 === 0 ? safeLump : 0;
      const totalPayment = baseEMI + safeExtra + lumpThisMonth;
      const accPrin = Math.min(accBal, totalPayment - accInt);
      accBal = Math.max(0, accBal - accPrin);
      newMonths = m;
    }

    if (m % 12 === 0 || m === totalMonths) {
      yearlySchedule.push({
        year: Math.ceil(m / 12),
        baselineBalance: Math.round(baseBal),
        acceleratedBalance: Math.round(accBal),
      });
    }
  }

  const monthsSaved = Math.max(0, totalMonths - newMonths);
  return {
    baselineMonths: totalMonths,
    newMonths,
    monthsSaved,
    yearsSaved: Number((monthsSaved / 12).toFixed(1)),
    baselineTotalInterest,
    newTotalInterest,
    interestSaved: Math.max(0, baselineTotalInterest - newTotalInterest),
    yearlySchedule,
  };
}

export interface RentVsBuyResult {
  propertyValue: number;
  downPaymentAmount: number;
  monthlyExtraCostGood: number;
  monthlyExtraCostWorst: number;
  horizonYears: number;
  horizonRentCost: number;
  horizonGoodOutflow: number;
  horizonWorstOutflow: number;
}

/**
 * Compares monthly renting cost against Good-Case and Worst-Case EMI,
 * plus cumulative rent vs. EMI outflow over the selected comparison horizon.
 */
export function evaluateRentVsBuy(
  loanAmount: number,
  downPaymentPercent: number,
  goodEMI: number,
  worstEMI: number,
  monthlyRent: number,
  comparisonYears = 5,
  tenureYears = 20,
  annualRentIncreasePercent = 5,
): RentVsBuyResult {
  const safeLtvRatio = Math.max(0.1, Math.min(0.95, 1 - downPaymentPercent / 100));
  const propertyValue = loanAmount / safeLtvRatio;
  const downPaymentAmount = Math.max(0, propertyValue - loanAmount);
  const horizonYears = Math.max(1, Math.round(comparisonYears));
  const emiYears = Math.min(horizonYears, Math.max(1, Math.round(tenureYears)));

  let horizonRentCost = 0;
  let currentRent = Math.max(0, monthlyRent);
  for (let yr = 1; yr <= horizonYears; yr++) {
    horizonRentCost += currentRent * 12;
    currentRent *= 1 + Math.max(0, annualRentIncreasePercent) / 100;
  }

  return {
    propertyValue,
    downPaymentAmount,
    monthlyExtraCostGood: goodEMI - monthlyRent,
    monthlyExtraCostWorst: worstEMI - monthlyRent,
    horizonYears,
    horizonRentCost,
    horizonGoodOutflow: goodEMI * 12 * emiYears,
    horizonWorstOutflow: worstEMI * 12 * emiYears,
  };
}

export interface MonthlyAmortizationRow {
  monthInYear: number;
  globalMonth: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
}

export interface YearlyAmortizationRow {
  year: number;
  principalPaid: number;
  interestPaid: number;
  endingBalance: number;
  months: MonthlyAmortizationRow[];
}

/**
 * Generates a year-by-year amortization schedule with nested monthly rows
 * (principal, interest, ending balance).
 */
export function buildYearlyAmortization(
  principal: number,
  annualRatePercent: number,
  tenureYears: number,
): YearlyAmortizationRow[] {
  if (principal <= 0 || tenureYears <= 0) return [];
  const totalMonths = Math.round(tenureYears * 12);
  const monthlyRate = Math.max(0, annualRatePercent) / 12 / 100;
  const emi = calculateEMI(principal, annualRatePercent, tenureYears);

  let balance = principal;
  let yearPrincipal = 0;
  let yearInterest = 0;
  let currentMonths: MonthlyAmortizationRow[] = [];
  const rows: YearlyAmortizationRow[] = [];

  for (let m = 1; m <= totalMonths; m++) {
    const interest = balance * monthlyRate;
    const principalPart = Math.min(balance, emi - interest);
    balance = Math.max(0, balance - principalPart);
    yearPrincipal += principalPart;
    yearInterest += interest;

    currentMonths.push({
      monthInYear: ((m - 1) % 12) + 1,
      globalMonth: m,
      principalPaid: Math.round(principalPart),
      interestPaid: Math.round(interest),
      endingBalance: Math.round(balance),
    });

    if (m % 12 === 0 || m === totalMonths) {
      rows.push({
        year: Math.ceil(m / 12),
        principalPaid: Math.round(yearPrincipal),
        interestPaid: Math.round(yearInterest),
        endingBalance: Math.round(balance),
        months: currentMonths,
      });
      yearPrincipal = 0;
      yearInterest = 0;
      currentMonths = [];
    }
  }

  return rows;
}

