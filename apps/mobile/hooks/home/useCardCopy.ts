import { useMemo } from 'react';
import { useTranslation } from '@mungini/i18n';
import { timeAgo } from '@mungini/utils';
import type { HomeCopy } from '@/types/home/home';

type Translate = (key: string, options?: Record<string, number>) => string;

export const useCardCopy = (): HomeCopy => {
  const { t } = useTranslation('guestPosts');

  return useMemo(() => {
    const translate = t as unknown as Translate;
    return {
      perMonth: translate('perMonth'),
      priceOnRequest: translate('priceOnRequest'),
      postedAgo: (value: string) => {
        const ago = timeAgo(value);
        if (!ago) return '';
        return ago.unit === 'now' ? translate('postedAgo.now') : translate(`postedAgo.${ago.unit}`, { count: ago.count });
      },
    };
  }, [t]);
};
