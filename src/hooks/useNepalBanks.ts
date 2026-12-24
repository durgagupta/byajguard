import { useEffect, useState } from 'react';
import { NEPAL_BANKS } from '../data/nepalBanks';
import type { NepalBank } from '../lib/loanMath';

export type DataSource = 'bundled' | 'd1';

export function useNepalBanks() {
  const [banks, setBanks] = useState<NepalBank[]>(NEPAL_BANKS);
  const [dataSource, setDataSource] = useState<DataSource>('bundled');

  useEffect(() => {
    let cancelled = false;

    fetch('/api/banks')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { banks?: NepalBank[]; source?: string } | null) => {
        if (
          !cancelled &&
          payload &&
          Array.isArray(payload.banks) &&
          payload.banks.length > 0
        ) {
          setBanks(payload.banks);
          setDataSource(payload.source === 'd1' ? 'd1' : 'bundled');
        }
      })
      .catch(() => {
        // Fallback silently to bundled dataset when running without Worker API
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { banks, dataSource };
}

