import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { addDays, formatCdf } from '@mungini/utils';
import { ownerApi, type DashboardFigures } from '@/services/owner/owner.api';

const today = () => new Date().toISOString().slice(0, 10);

export const useDashboard = () => {
  const { t, i18n } = useTranslation('owner');
  const { session, client, city } = useSession();
  const api = useMemo(() => ownerApi(client), [client]);
  const owners = session?.owners ?? [];
  const [ownerId, setOwnerId] = useState(owners[0]?.ownerId ?? '');
  const [range, setRange] = useState<{ start: string | null; end: string | null }>({
    start: addDays(today(), -29),
    end: today(),
  });
  const [figures, setFigures] = useState<DashboardFigures | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!ownerId && owners[0]) setOwnerId(owners[0].ownerId);
    if (ownerId && !owners.some((owner) => owner.ownerId === ownerId)) setOwnerId(owners[0]?.ownerId ?? '');
  }, [owners, ownerId]);

  useEffect(() => {
    if (!ownerId || !range.start || !range.end) return;
    let active = true;
    setLoading(true);
    setError(null);
    void api.dashboard(ownerId, range.start, range.end).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error) {
        setError(t('error'));
        setFigures(null);
        return;
      }
      setFigures(result.data);
    });
    return () => {
      active = false;
    };
  }, [api, ownerId, range.start, range.end, city, t]);

  const occupancy = figures && figures.nightsAvailable > 0 ? Math.round((figures.nightsSold / figures.nightsAvailable) * 100) : 0;

  return {
    owners,
    ownerId,
    setOwnerId,
    range,
    setRange,
    figures,
    loading,
    error,
    city,
    labels: {
      title: t('dashboardTitle'),
      subtitle: t('dashboardSubtitle'),
      revenue: t('revenue'),
      bookings: t('bookings'),
      occupancy: t('occupancy'),
      pending: t('pendingRequests'),
      openCases: t('openCases'),
      noOwner: t('noOwner'),
      noOwnerAction: t('noOwnerAction'),
      error: t('error'),
    },
    values: {
      revenue: formatCdf(figures?.revenue, i18n.language, 0),
      bookings: String(figures?.bookings ?? 0),
      occupancy: `${occupancy}%`,
      pending: String(figures?.pendingRequests ?? 0),
      openCases: String(figures?.openCases ?? 0),
    },
  };
};
