export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

interface BankRow {
  id: string;
  name: string;
  short_name: string;
  category: 'Government' | 'Joint Venture' | 'Private';
  current_base_rate: number;
  typical_premium: number;
  ltv_limit_percent: number;
  max_tenure_years: number;
  note: string | null;
  source_url: string | null;
}

interface HistoryRow {
  bank_id: string;
  period: string;
  base_rate: number;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/health' && request.method === 'GET') {
      try {
        const countRow = await env.DB.prepare(
          'SELECT COUNT(*) as total FROM banks',
        ).first<{ total: number }>();
        return Response.json({
          ok: true,
          source: 'd1',
          bankCount: countRow?.total ?? 0,
        });
      } catch (err) {
        return Response.json(
          { ok: false, error: 'Database unavailable' },
          { status: 500 },
        );
      }
    }

    if (url.pathname === '/api/banks' && request.method === 'GET') {
      try {
        const [banksResult, historyResult] = await Promise.all([
          env.DB.prepare(
            `SELECT id, name, short_name, category, current_base_rate,
                    typical_premium, ltv_limit_percent, max_tenure_years, note, source_url
             FROM banks
             ORDER BY current_base_rate ASC`,
          ).all<BankRow>(),
          env.DB.prepare(
            `SELECT bank_id, period, base_rate
             FROM bank_base_rate_history
             ORDER BY bank_id ASC, sort_order ASC`,
          ).all<HistoryRow>(),
        ]);

        const historyMap = new Map<
          string,
          Array<{ period: string; baseRate: number }>
        >();

        for (const row of historyResult.results) {
          const list = historyMap.get(row.bank_id) ?? [];
          list.push({ period: row.period, baseRate: row.base_rate });
          historyMap.set(row.bank_id, list);
        }

        const banks = banksResult.results.map((b) => ({
          id: b.id,
          name: b.name,
          shortName: b.short_name,
          category: b.category,
          currentBaseRate: b.current_base_rate,
          typicalPremium: b.typical_premium,
          ltvLimitPercent: b.ltv_limit_percent,
          maxTenureYears: b.max_tenure_years,
          ...(b.note ? { note: b.note } : {}),
          ...(b.source_url ? { sourceUrl: b.source_url } : {}),
          fiveYearHistory: historyMap.get(b.id) ?? [],
        }));

        return Response.json(
          { banks, source: 'd1' },
          {
            headers: {
              'Cache-Control': 'public, max-age=300',
            },
          },
        );
      } catch (err) {
        return Response.json(
          { error: 'Failed to load bank rates from database' },
          { status: 500 },
        );
      }
    }

    return env.ASSETS.fetch(request);
  },
};

