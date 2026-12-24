import { useCallback, useEffect, useState } from 'react';
import type { BankOverride } from '../lib/loanMath';

const STORAGE_KEY = 'byajguard_bank_overrides_v1';

export type BankOverridesMap = Record<string, BankOverride>;

export function useBankOverrides() {
  const [overrides, setOverrides] = useState<BankOverridesMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as BankOverridesMap) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(overrides));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [overrides]);

  const setBankOverride = useCallback((bankId: string, next: BankOverride) => {
    setOverrides((prev) => ({
      ...prev,
      [bankId]: next,
    }));
  }, []);

  const clearBankOverride = useCallback((bankId: string) => {
    setOverrides((prev) => {
      const copy = { ...prev };
      delete copy[bankId];
      return copy;
    });
  }, []);

  const resetAllOverrides = useCallback(() => {
    setOverrides({});
  }, []);

  return {
    overrides,
    setBankOverride,
    clearBankOverride,
    resetAllOverrides,
    overrideCount: Object.keys(overrides).length,
  };
}

