import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { getOfferAnalytics, getOwnerAnalytics, getPlatformAnalytics, getPropertyAnalytics } from '../services/analytics.api';
import type { AnalyticsData, AnalyticsRange } from '../types/analytics';
import type { AnalyticsScope } from '../types/scope';

export const RANGES: AnalyticsRange[] = [7, 14, 30, 90];

const parseRange = (value: string | null): AnalyticsRange => RANGES.find((item) => String(item) === value) ?? 30;

export const useAnalyticsData = (scope: AnalyticsScope, enabled: boolean) => {
  const { client, city } = useSession();
  const [params, setParams] = useSearchParams();
  const days = parseRange(params.get('days'));
  const offerId = scope.kind === 'offer' ? scope.offerId : params.get('post') ?? '';
  const ownerId = scope.kind === 'owner' ? scope.ownerId : scope.kind === 'platform' ? params.get('owner') ?? '' : '';
  const propertyId = scope.kind === 'owner' || scope.kind === 'platform' ? params.get('property') ?? '' : scope.kind === 'property' ? scope.propertyId : '';
  const scopeKey = scope.kind === 'owner' ? scope.ownerId : scope.kind === 'property' ? scope.propertyId : scope.kind === 'offer' ? scope.offerId : 'platform';
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorCode, setErrorCode] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!enabled || !scopeKey) {
      setLoading(false);
      return undefined;
    }
    let active = true;
    setLoading(true);
    const request = scope.kind === 'owner'
      ? getOwnerAnalytics(client, scope.ownerId, days, propertyId, offerId)
      : scope.kind === 'property'
        ? getPropertyAnalytics(client, scope.propertyId, days, offerId)
        : scope.kind === 'offer'
          ? getOfferAnalytics(client, scope.offerId, days)
          : getPlatformAnalytics(client, days, ownerId, propertyId, offerId);
    void request
      .then((result) => {
        if (!active) return;
        setErrorCode(result.error ?? (result.data ? null : 'ERROR'));
        setData(result.data);
      })
      .catch(() => {
        if (active) setErrorCode('ERROR');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [client, scopeKey, scope.kind, days, ownerId, propertyId, offerId, city, reload, enabled]);

  const update = (updates: Record<string, string>) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([key, value]) => {
      if (value === '' || (key === 'days' && value === '30')) next.delete(key);
      else next.set(key, value);
    });
    setParams(next, { replace: true });
  };

  return {
    scope, data, loading, errorCode, days, ownerId, offerId, propertyId,
    setDays: (value: AnalyticsRange) => update({ days: String(value) }),
    setOffer: (value: string) => update({ post: value }),
    setProperty: (value: string) => update({ property: value, post: '' }),
    setOwner: (value: string) => update({ owner: value, property: '', post: '' }),
    retry: () => setReload((count) => count + 1),
  };
};
