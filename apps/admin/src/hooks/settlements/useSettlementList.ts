import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { settlementDenied, settlementMessage } from '@/hooks/settlements/settlementMessages';
import type { SettlementTranslate } from '@/hooks/settlements/useSettlementCopy';
import { listSettlements } from '@/services/settlements/settlements.api';
import type { Settlement } from '@/types/settlements/settlements';

const PAGE_SIZE = 20;

type Args = { ownerId: string; state: string; translate: SettlementTranslate };

export const useSettlementList = ({ ownerId, state, translate }: Args) => {
  const { client, city } = useSession();
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Settlement[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [ownerId, state, city]);

  useEffect(() => {
    setError(null);
    setForbidden(false);
    if (!ownerId) {
      setRows([]);
      setTotal(0);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    void listSettlements(client, ownerId, state, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setRows([]);
        setTotal(0);
        setForbidden(settlementDenied(result.error));
        setError(settlementDenied(result.error) ? null : settlementMessage(translate, result.error));
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setRows([]);
      setTotal(0);
      setError(settlementMessage(translate, null));
    });
    return () => {
      active = false;
    };
  }, [client, ownerId, page, state, city, refreshToken, translate]);

  useEffect(() => {
    if (!loading && !error && rows.length === 0 && page > 1) setPage((value) => value - 1);
  }, [loading, error, rows.length, page]);

  const visibleRows = rows;

  return {
    rows: visibleRows,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    total,
    loading,
    error,
    forbidden,
    refresh: () => setRefreshToken((value) => value + 1),
  };
};

export type SettlementList = ReturnType<typeof useSettlementList>;
