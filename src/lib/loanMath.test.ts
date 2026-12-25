import { describe, expect, it } from 'vitest';
import {
  buildYearlyAmortization,
  calculateEMI,
  calculateMaxLoanFromEMI,
  classifyIncomeRatio,
  evaluateBankScenario,
  evaluateRentVsBuy,
  formatNPR,
  simulatePrepayment,
  type NepalBank,
} from './loanMath';

const sampleBank: NepalBank = {
  id: 'test-bank',
  name: 'Test Commercial Bank',
  shortName: 'TCB',
  category: 'Private',
  currentBaseRate: 4.75,
  typicalPremium: 1.5,
  ltvLimitPercent: 80,
  maxTenureYears: 25,
  fiveYearHistory: [
    { period: '2021', baseRate: 7.1 },
    { period: '2022', baseRate: 9.8 },
    { period: '2023', baseRate: 10.75 },
    { period: '2024', baseRate: 8.2 },
    { period: '2025', baseRate: 6.1 },
    { period: '2026', baseRate: 4.75 },
  ],
};

describe('calculateEMI', () => {
  it('computes standard reducing-balance EMI accurately', () => {
    // 1 Crore at 6% for 20 years -> ~71,643.11
    const emi = calculateEMI(10_000_000, 6, 20);
    expect(emi).toBeCloseTo(71643.11, 1);
  });

  it('handles 0% interest rate without division by zero', () => {
    const emi = calculateEMI(1_200_000, 0, 10);
    expect(emi).toBe(10_000);
  });

  it('returns 0 for non-positive principal or tenure', () => {
    expect(calculateEMI(0, 6, 20)).toBe(0);
    expect(calculateEMI(1_000_000, 6, 0)).toBe(0);
  });

  it('supports 40-year NRB first-time homebuyer tenure', () => {
    const emi40 = calculateEMI(10_000_000, 6, 40);
    const emi20 = calculateEMI(10_000_000, 6, 20);
    expect(emi40).toBeCloseTo(55021.37, 1);
    expect(emi40).toBeLessThan(emi20);
  });
});

describe('calculateMaxLoanFromEMI', () => {
  it('round-trips with calculateEMI', () => {
    const targetEMI = 60_000;
    const maxLoan = calculateMaxLoanFromEMI(targetEMI, 12.25, 20);
    const verifyEMI = calculateEMI(maxLoan, 12.25, 20);
    expect(verifyEMI).toBeCloseTo(targetEMI, 2);
  });

  it('handles 0% interest rate', () => {
    expect(calculateMaxLoanFromEMI(10_000, 0, 10)).toBe(1_200_000);
  });
});

describe('classifyIncomeRatio', () => {
  it('classifies safe, moderate, stretched, and trap zones', () => {
    expect(classifyIncomeRatio(25)).toBe('safe');
    expect(classifyIncomeRatio(30)).toBe('safe');
    expect(classifyIncomeRatio(38)).toBe('moderate');
    expect(classifyIncomeRatio(55)).toBe('stretched');
    expect(classifyIncomeRatio(65)).toBe('trap');
  });
});

describe('evaluateBankScenario', () => {
  it('detects a debt trap when 6.25% good case jumps to 12.25% worst case', () => {
    const result = evaluateBankScenario(sampleBank, {
      loanAmount: 10_000_000, // 1 Cr
      tenureYears: 20,
      monthlyIncome: 150_000, // 1.5 Lakh/month
      existingEMI: 0,
      targetMaxRatioPercent: 30,
      stressBufferPercent: 0,
    });

    expect(result.currentRate).toBeCloseTo(6.25, 2);
    expect(result.worstRate).toBeCloseTo(12.25, 2);
    expect(result.goodEMI).toBeCloseTo(73092.82, 0);
    expect(result.worstEMI).toBeCloseTo(111856.71, 0);
    expect(result.goodIncomeRatio).toBeLessThan(50);
    expect(result.worstIncomeRatio).toBeGreaterThan(70);
    expect(result.riskLevel).toBe('trap');
    // At 30% of 150,000 = 45,000/mo at 12.25% over 20y -> ~40.23 Lakh
    expect(result.maxSafeLoanAt30).toBeLessThan(4_200_000);
    expect(result.maxSafeLoanAt30).toBeGreaterThan(3_800_000);
  });

  it('respects user overrides', () => {
    const result = evaluateBankScenario(
      sampleBank,
      {
        loanAmount: 5_000_000,
        tenureYears: 15,
        monthlyIncome: 200_000,
        existingEMI: 10_000,
        targetMaxRatioPercent: 30,
        stressBufferPercent: 1,
      },
      {
        currentBaseRate: 4.5,
        typicalPremium: 1.0,
        customWorstBaseRate: 9.0,
      },
    );

    expect(result.isOverridden).toBe(true);
    expect(result.currentRate).toBeCloseTo(5.5, 2);
    // customWorstBaseRate (9.0) + stressBuffer (1.0) + typicalPremium (1.0) = 11.0%
    expect(result.worstRate).toBeCloseTo(11.0, 2);
  });
});

describe('formatNPR', () => {
  it('formats South Asian comma grouping and compact Crore/Lakh', () => {
    expect(formatNPR(10_000_000, 'full')).toBe('रू 1,00,00,000');
    expect(formatNPR(15_000_000, 'compact')).toBe('रू 1.50 Cr');
    expect(formatNPR(4_550_000, 'compact')).toBe('रू 45.50 Lakh');
    expect(formatNPR(75_000, 'compact')).toBe('रू 75,000');
  });
});

describe('simulatePrepayment', () => {
  it('saves years and interest when paying extra monthly and annual Dashain lump sum', () => {
    const baseline = simulatePrepayment(10_000_000, 10, 20, 0, 0);
    expect(baseline.monthsSaved).toBe(0);
    expect(baseline.interestSaved).toBe(0);

    const accelerated = simulatePrepayment(10_000_000, 10, 20, 10_000, 100_000);
    expect(accelerated.monthsSaved).toBeGreaterThan(60);
    expect(accelerated.interestSaved).toBeGreaterThan(3_000_000);
    expect(accelerated.yearlySchedule.length).toBeGreaterThan(10);
  });
});

describe('evaluateRentVsBuy', () => {
  it('computes property value, down payment, and selected-horizon rent vs EMI', () => {
    const res = evaluateRentVsBuy(8_000_000, 20, 55_000, 85_000, 30_000, 10, 20, 5);
    expect(res.propertyValue).toBeCloseTo(10_000_000, 0);
    expect(res.downPaymentAmount).toBeCloseTo(2_000_000, 0);
    expect(res.monthlyExtraCostGood).toBe(25_000);
    expect(res.monthlyExtraCostWorst).toBe(55_000);
    expect(res.horizonYears).toBe(10);
    expect(res.horizonRentCost).toBeGreaterThan(3_600_000);
    expect(res.horizonGoodOutflow).toBe(55_000 * 120);
  });
});

describe('buildYearlyAmortization', () => {
  it('pays off full principal by the final year and includes monthly rows', () => {
    const rows = buildYearlyAmortization(5_000_000, 8, 15);
    expect(rows).toHaveLength(15);
    expect(rows[0].months).toHaveLength(12);
    expect(rows[0].interestPaid).toBeGreaterThan(rows[0].principalPaid);
    expect(rows[14].endingBalance).toBe(0);
  });
});

