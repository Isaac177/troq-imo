import { useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '@mungini/session';
import { formatCdf, createNumberFormat } from '@mungini/utils';
import { loadReport } from '@/services/reports/reports.api';
import type { ReservationSummaryCard, ReservationSummaryView } from '@/types/reservations/reservations';
import type { ReportSummary } from '@/types/reports/reports';

type Args = {
  client: SessionClient;
  ownerId: string;
  propertyId: string;
  enabled: boolean;
  refreshToken: number;
  language: string;
  translate: (key: string) => string;
};

export const useReservationSummaryCards = ({ client, ownerId, propertyId, enabled, refreshToken, language, translate }: Args) => {
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!enabled || !ownerId) {
      setSummary(null);
      setFailed(false);
      return;
    }
    let active = true;
    setSummary(null);
    setFailed(false);
    void loadReport(client, ownerId, { start: null, end: null }, propertyId === 'all' ? undefined : propertyId)
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (!active) return;
        setSummary(null);
        setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [client, ownerId, propertyId, enabled, refreshToken]);

  const items = useMemo<ReservationSummaryCard[]>(() => {
    if (!summary) return [];
    const count = createNumberFormat(language, { maximumFractionDigits: 0 });
    const rating = createNumberFormat(language, { maximumFractionDigits: 1 });
    return [
      { key: 'total', label: translate('summaryTotal'), value: count.format(summary.reservations) },
      { key: 'active', label: translate('summaryActive'), value: count.format(summary.confirmed + summary.checkedIn) },
      { key: 'revenue', label: translate('summaryRevenue'), value: formatCdf(summary.grossRevenue, language, 0) },
      { key: 'rating', label: translate('summaryRating'), value: summary.averageRating == null ? translate('summaryNoRating') : `${rating.format(summary.averageRating)} / 5` },
    ];
  }, [summary, language, translate]);

  const view: ReservationSummaryView = {
    visible: enabled && items.length > 0,
    items,
    error: enabled && failed ? translate('summaryError') : null,
  };

  return view;
};
