import { useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { agreementMessage } from '@/hooks/agreements/agreementMessages';
import type { AgreementTranslate } from '@/hooks/agreements/useAgreementCopy';
import { listAgreements, listCities } from '@/services/agreements/agreements.api';
import type { AgreementView } from '@/types/agreements/agreements';

const PAGE_SIZE = 20;
const DENIED_ERRORS = ['PERMISSION_MISSING', 'FORBIDDEN'];

export const useAgreementList = (translate: AgreementTranslate) => {
  const { client, city } = useSession();
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<AgreementView[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [timezone, setTimezone] = useState('UTC');
  const [refreshToken, setRefreshToken] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [status, city]);

  useEffect(() => {
    let active = true;
    void listCities(client).then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    setForbidden(false);
    void listAgreements(client, { status, page, pageSize: PAGE_SIZE }).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        const denied = result.error !== null && DENIED_ERRORS.includes(result.error);
        setForbidden(denied);
        setError(denied ? null : agreementMessage(translate, result.error));
        setRows([]);
        setTotal(0);
        return;
      }
      setRows(result.data.items);
      setTotal(result.data.total);
    }).catch(() => {
      if (!active) return;
      setLoading(false);
      setError(agreementMessage(translate, null));
      setRows([]);
      setTotal(0);
    });
    return () => {
      active = false;
    };
  }, [client, city, page, status, refreshToken, translate]);

  return {
    rows,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    total,
    loading,
    error,
    forbidden,
    timezone,
    status,
    setStatus,
    refresh: () => setRefreshToken((value) => value + 1),
  };
};
