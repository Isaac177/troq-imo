import { useSearchParams } from 'react-router-dom';
import type { UnderlineTabItem } from '@mungini/ui-web';

const TABS = ['plans', 'history'] as const;
export type PlanTab = (typeof TABS)[number];

export const usePlanTabs = (translate: (key: string) => string) => {
  const [params, setParams] = useSearchParams();
  const requested = params.get('tab');
  const tab: PlanTab = TABS.find((item) => item === requested) ?? 'plans';
  const items: UnderlineTabItem[] = [
    { value: 'plans', label: translate('tabPlans') },
    { value: 'history', label: translate('tabHistory') },
  ];
  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'plans') next.delete('tab');
    else next.set('tab', value);
    setParams(next, { replace: true });
  };
  return { tab, items, choose, label: translate('tabsAria') };
};
