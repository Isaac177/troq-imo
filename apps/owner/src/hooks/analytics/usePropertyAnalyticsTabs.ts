import { useSearchParams } from 'react-router-dom';
import type { UnderlineTabItem } from '@mungini/ui-web';
import { useTranslation } from '@mungini/i18n';

export const usePropertyAnalyticsTabs = () => {
  const { t } = useTranslation('analytics');
  const translate = t as unknown as (key: string) => string;
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'changes' ? 'changes' : 'analytics';
  const items: UnderlineTabItem[] = [
    { value: 'analytics', label: translate('tabAnalytics') },
    { value: 'changes', label: translate('tabChanges') },
  ];
  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'analytics') next.delete('tab');
    else next.set('tab', value);
    setParams(next, { replace: true });
  };
  return { tab, items, choose, labels: { title: translate('title'), tabs: translate('tabsAria') } };
};
