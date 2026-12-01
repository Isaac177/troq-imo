import { useSearchParams } from 'react-router-dom';
import type { UnderlineTabItem } from '@mungini/ui-web';
import { useTranslation } from '@mungini/i18n';

export const usePostAnalyticsTabs = () => {
  const { t } = useTranslation('analytics');
  const translate = t as unknown as (key: string) => string;
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'stats' ? 'stats' : 'details';
  const items: UnderlineTabItem[] = [
    { value: 'details', label: translate('postTabDetails') },
    { value: 'stats', label: translate('postTabStats') },
  ];
  const choose = (value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'details') next.delete('tab');
    else next.set('tab', value);
    setParams(next, { replace: true });
  };
  return { tab, items, choose, label: translate('postTabsAria') };
};
