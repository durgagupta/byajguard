import { describe, expect, it } from 'vitest';
import {
  OVERRIDES_STORAGE_KEY,
  PLANNER_STORAGE_KEY,
  reconcileStorageVersion,
  VERSION_STORAGE_KEY,
} from './storage';

function createMemoryStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, val);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
  };
}

describe('reconcileStorageVersion', () => {
  it('preserves user data when storage version matches', () => {
    const storage = createMemoryStorage({
      [VERSION_STORAGE_KEY]: 'v1',
      [PLANNER_STORAGE_KEY]: '{"selectedBankId":"nabil"}',
      [OVERRIDES_STORAGE_KEY]: '{"nabil":{"currentBaseRate":4.1}}',
    });

    const cleared = reconcileStorageVersion(storage, 'v1', '');
    expect(cleared).toBe(false);
    expect(storage.getItem(PLANNER_STORAGE_KEY)).toBe('{"selectedBankId":"nabil"}');
    expect(storage.getItem(OVERRIDES_STORAGE_KEY)).toBe(
      '{"nabil":{"currentBaseRate":4.1}}',
    );
  });

  it('clears saved data when deployment version bumps', () => {
    const storage = createMemoryStorage({
      [VERSION_STORAGE_KEY]: 'v1',
      [PLANNER_STORAGE_KEY]: '{"selectedBankId":"nabil"}',
      [OVERRIDES_STORAGE_KEY]: '{"nabil":{"currentBaseRate":4.1}}',
    });

    const cleared = reconcileStorageVersion(storage, 'v2', '');
    expect(cleared).toBe(true);
    expect(storage.getItem(PLANNER_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(OVERRIDES_STORAGE_KEY)).toBeNull();
    expect(storage.getItem(VERSION_STORAGE_KEY)).toBe('v2');
  });

  it('clears saved data when ?reset=1 is present', () => {
    const storage = createMemoryStorage({
      [VERSION_STORAGE_KEY]: 'v1',
      [PLANNER_STORAGE_KEY]: '{"selectedBankId":"nabil"}',
    });

    const cleared = reconcileStorageVersion(storage, 'v1', '?reset=1');
    expect(cleared).toBe(true);
    expect(storage.getItem(PLANNER_STORAGE_KEY)).toBeNull();
  });
});

