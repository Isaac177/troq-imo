import { useSearchParams } from 'react-router-dom';
import type { UnderlineTabItem } from '@mungini/ui-web';

const TABS = ['buy', 'purchases', 'movements'] as const;
export type CreditTab = (typeof TABS)[number];

export const useCreditTabs = (translate: (key: string) => string) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: CreditTab = TABS.find((item) => item === requested) ?? 'buy';
  const items: UnderlineTabItem[] = [
    { value: 'buy', label: translate('tabBuy') },
    { value: 'purchases', label: translate('tabPurchases') },
    { value: 'movements', label: translate('tabMovements') },
  ];
  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'buy') next.delete('tab');
    else next.set('tab', value);
    setParams(next, { replace: true });
  };
  return { tab, items, choose, label: translate('tabsAria') };
};
