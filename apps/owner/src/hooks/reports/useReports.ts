import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { formatCdf, createNumberFormat } from '@mungini/utils';
import { ownerApi } from '@/services/owner/owner.api';
import { loadReport } from '@/services/reports/reports.api';
import type { ReportProperty, ReportRange, ReportSummary } from '@/types/reports/reports';

export const useReports = () => {
  const { t, i18n } = useTranslation('ownerReports');
  const { client, city, session, can } = useSession();
  const [params, setParams] = useSearchParams();
  const owners = (session?.owners ?? []).filter((owner) => can('analytics.read', owner.ownerId));
  const selectedOwner = params.get('owner') ?? '';
  const ownerId = owners.some((owner) => owner.ownerId === selectedOwner) ? selectedOwner : owners[0]?.ownerId ?? '';
  const [properties, setProperties] = useState<ReportProperty[]>([]);
  const selectedProperty = params.get('property') ?? 'all';
  const propertyId = properties.some((property) => property.id === selectedProperty) ? selectedProperty : '';
  const range: ReportRange = { start: params.get('from'), end: params.get('to') };
  const [summary, setSummary] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  const update = (values: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(values)) {
      if (value) next.set(key, value); else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (!ownerId) {
      setProperties([]);
      return;
    }
    let active = true;
    setProperties([]);
    void ownerApi(client).properties(ownerId, 1, 100, '').then(({ data }) => {
      if (active && data) setProperties(data.items.map((property) => ({ id: property.id, nameEn: property.nameEn, nameFr: property.nameFr })));
    }).catch(() => {
      if (active) setProperties([]);
    });
    return () => { active = false; };
  }, [client, city, ownerId]);

  useEffect(() => {
    if (!ownerId) { setSummary(null); return; }
    let active = true;
    setLoading(true);
    setError(false);
    setSummary(null);
    void loadReport(client, ownerId, { start: range.start, end: range.end }, propertyId || undefined).then((data) => {
      if (active) setSummary(data);
    }).catch(() => {
      if (active) setError(true);
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [client, city, ownerId, propertyId, range.start, range.end]);

  const propertyName = (property: ReportProperty) => i18n.language.startsWith('fr')
    ? property.nameFr || property.nameEn
    : property.nameEn || property.nameFr;

  return {
    owners: owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName })),
    ownerId, setOwnerId: (id: string) => update({ owner: id, property: null }),
    propertyOptions: [{ value: 'all', label: t('allProperties') }, ...properties.map((property) => ({ value: property.id, label: propertyName(property) }))],
    propertyId: propertyId || 'all', setPropertyId: (id: string) => update({ property: id === 'all' ? null : id }),
    range, setRange: (value: ReportRange) => update({ from: value.start, to: value.end }),
    summary, loading, error,
    revenue: formatCdf(summary?.grossRevenue, i18n.language, 0),
    rating: summary?.averageRating == null ? t('unavailable') : createNumberFormat(i18n.language, { maximumFractionDigits: 1 }).format(summary.averageRating),
    labels: {
      title: t('title'), subtitle: t('subtitle'), owner: t('owner'), property: t('property'), dates: t('dates'), error: t('error'), empty: t('empty'),
      revenue: t('revenue'), reservations: t('reservations'), confirmed: t('confirmed'), checkedIn: t('checkedIn'),
      checkedOut: t('checkedOut'), cancelled: t('cancelled'), noShow: t('noShow'), reviews: t('reviews'), rating: t('rating'),
    },
  };
};
