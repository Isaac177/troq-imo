import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useFormatNumber } from '@mungini/ui-web';
import { useCarousel } from '@/hooks/carousel/useCarousel';

export const usePostGallery = (count: number) => {
  const { i18n } = useTranslation();
  const format = useFormatNumber();
  const t = i18n.getFixedT(i18n.language, 'guestPost') as unknown as (key: string, options?: Record<string, string>) => string;
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const main = useCarousel({ count, index, onIndexChange: setIndex });
  const full = useCarousel({ count, index, onIndexChange: setIndex });

  return {
    index,
    setIndex,
    open,
    setOpen,
    main,
    full,
    atStart: index === 0,
    atEnd: index === count - 1,
    labels: {
      gallery: t('gallery'),
      counter: t('photoCounter', { current: format(index + 1), total: format(count) }),
      fullscreen: t('openFullscreen'),
      close: t('close'),
      previous: t('previousPhoto'),
      next: t('nextPhoto'),
      show: (position: number) => t('showPhoto', { number: format(position) }),
    },
  };
};
