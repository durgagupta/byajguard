export const PLANNER_STORAGE_KEY = 'byajguard_planner_state_v1';
export const OVERRIDES_STORAGE_KEY = 'byajguard_bank_overrides_v1';
export const VERSION_STORAGE_KEY = 'byajguard_storage_version';

export const APP_STORAGE_VERSION: string =
  import.meta.env.VITE_STORAGE_VERSION || '2026-12-24.1';

/**
 * Checks whether the deployment storage version changed (or ?reset=1 is in the URL).
 * If so, clears all ByajGuard localStorage keys so returning users get fresh defaults.
 */
export function reconcileStorageVersion(
  storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>,
  currentVersion: string = APP_STORAGE_VERSION,
  search: string = typeof window !== 'undefined' ? window.location.search : '',
): boolean {
  try {
    const forceReset = new URLSearchParams(search).get('reset') === '1';
    const savedVersion = storage.getItem(VERSION_STORAGE_KEY);

    if (forceReset || savedVersion !== currentVersion) {
      storage.removeItem(PLANNER_STORAGE_KEY);
      storage.removeItem(OVERRIDES_STORAGE_KEY);
      storage.setItem(VERSION_STORAGE_KEY, currentVersion);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

