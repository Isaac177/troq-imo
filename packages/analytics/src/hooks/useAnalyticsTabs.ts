import { useEffect, useState } from 'react';
import type { AnalyticsPage } from './useAnalytics';

export type AnalyticsTabId = 'traffic' | 'audience' | 'rankings' | 'advice';

export const useAnalyticsTabs = (view: AnalyticsPage) => {
  const data = view.data;
  const t = view.format.translate;
  const ranked = Boolean(data && (data.owners.length > 1 || data.properties.length > 1 || data.posts.length > 1));
  const available: AnalyticsTabId[] = [
    ...(view.hasTraffic ? (['traffic', 'audience'] as AnalyticsTabId[]) : []),
    ...(view.hasTraffic && ranked ? (['rankings'] as AnalyticsTabId[]) : []),
    'advice',
  ];
  const [tab, setTab] = useState<AnalyticsTabId>(available[0] ?? 'advice');
  const current = available.includes(tab) ? tab : (available[0] ?? 'advice');

  useEffect(() => {
    if (current !== tab) setTab(current);
  }, [current, tab]);

  return {
    tab: current,
    choose: (value: string) => setTab(value as AnalyticsTabId),
    label: t('tabsLabel'),
    items: available.map((value) => ({ value, label: t(`tab_${value}`) })),
  };
};
