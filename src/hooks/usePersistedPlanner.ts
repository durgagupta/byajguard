import { useCallback, useEffect, useMemo, useState } from 'react';
import type { PlannerInputs } from '../lib/loanMath';
import { parseShareParams } from '../lib/shareLink';
import {
  PLANNER_STORAGE_KEY,
  reconcileStorageVersion,
} from '../lib/storage';

export interface PersistedPlannerState {
  inputs: PlannerInputs;
  selectedBankId: string;
  compactCurrency: boolean;
}

export const DEFAULT_PLANNER_STATE: PersistedPlannerState = {
  inputs: {
    loanAmount: 10_000_000, // 1 Crore NPR
    tenureYears: 20,
    monthlyIncome: 150_000, // 1.5 Lakh NPR/month
    existingEMI: 0,
    targetMaxRatioPercent: 30,
    stressBufferPercent: 0,
    loanType: 'home',
  },
  selectedBankId: 'rbb',
  compactCurrency: true,
};

function loadInitialState(): PersistedPlannerState {
  try {
    reconcileStorageVersion(localStorage);
    const shared =
      typeof window !== 'undefined'
        ? parseShareParams(window.location.search)
        : null;
    if (shared) {
      return {
        ...DEFAULT_PLANNER_STATE,
        inputs: {
          ...DEFAULT_PLANNER_STATE.inputs,
          ...(shared.inputs ?? {}),
        },
        selectedBankId:
          shared.selectedBankId ?? DEFAULT_PLANNER_STATE.selectedBankId,
      };
    }

    const raw = localStorage.getItem(PLANNER_STORAGE_KEY);
    if (!raw) return DEFAULT_PLANNER_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedPlannerState>;
    return {
      inputs: {
        ...DEFAULT_PLANNER_STATE.inputs,
        ...(parsed.inputs ?? {}),
      },
      selectedBankId:
        typeof parsed.selectedBankId === 'string'
          ? parsed.selectedBankId
          : DEFAULT_PLANNER_STATE.selectedBankId,
      compactCurrency:
        typeof parsed.compactCurrency === 'boolean'
          ? parsed.compactCurrency
          : DEFAULT_PLANNER_STATE.compactCurrency,
    };
  } catch {
    return DEFAULT_PLANNER_STATE;
  }
}

export function usePersistedPlanner() {
  const [state, setState] = useState<PersistedPlannerState>(loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(PLANNER_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const setInputs = useCallback((inputs: PlannerInputs) => {
    setState((prev) => ({ ...prev, inputs }));
  }, []);

  const setSelectedBankId = useCallback((selectedBankId: string) => {
    setState((prev) => ({ ...prev, selectedBankId }));
  }, []);

  const setCompactCurrency = useCallback(
    (updater: boolean | ((prev: boolean) => boolean)) => {
      setState((prev) => ({
        ...prev,
        compactCurrency:
          typeof updater === 'function' ? updater(prev.compactCurrency) : updater,
      }));
    },
    [],
  );

  const resetPlannerState = useCallback(() => {
    setState(DEFAULT_PLANNER_STATE);
    try {
      localStorage.removeItem(PLANNER_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  const isModified = useMemo(() => {
    return JSON.stringify(state) !== JSON.stringify(DEFAULT_PLANNER_STATE);
  }, [state]);

  return {
    inputs: state.inputs,
    selectedBankId: state.selectedBankId,
    compactCurrency: state.compactCurrency,
    setInputs,
    setSelectedBankId,
    setCompactCurrency,
    resetPlannerState,
    isModified,
  };
}

