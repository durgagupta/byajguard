import { describe, expect, it } from 'vitest';
import { encodeShareUrl, parseShareParams } from './shareLink';

describe('shareLink', () => {
  it('round-trips planner inputs and selected bank via URL params', () => {
    const url = encodeShareUrl('https://byajguard.durgagupta.com.np/', {
      inputs: {
        loanAmount: 12_000_000,
        tenureYears: 25,
        monthlyIncome: 180_000,
        existingEMI: 10_000,
        targetMaxRatioPercent: 30,
        stressBufferPercent: 1,
        loanType: 'home',
      },
      selectedBankId: 'nabil',
    });

    const parsed = parseShareParams(new URL(url).search);
    expect(parsed).not.toBeNull();
    expect(parsed?.selectedBankId).toBe('nabil');
    expect(parsed?.inputs?.loanAmount).toBe(12_000_000);
    expect(parsed?.inputs?.tenureYears).toBe(25);
    expect(parsed?.inputs?.monthlyIncome).toBe(180_000);
    expect(parsed?.inputs?.existingEMI).toBe(10_000);
    expect(parsed?.inputs?.stressBufferPercent).toBe(1);
    expect(parsed?.inputs?.loanType).toBe('home');
  });

  it('returns null when no share parameters exist', () => {
    expect(parseShareParams('')).toBeNull();
    expect(parseShareParams('?reset=1')).toBeNull();
  });

  it('ignores out-of-bounds query values safely', () => {
    const parsed = parseShareParams('?loan=-500&tenure=999&bank=rbb');
    expect(parsed?.selectedBankId).toBe('rbb');
    expect(parsed?.inputs?.loanAmount).toBeUndefined();
    expect(parsed?.inputs?.tenureYears).toBeUndefined();
  });
});

