import type { MouseEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useDevice } from '@/hooks/device/useDevice';

export const useFavoriteButton = (offerId: string) => {
  const { deviceId, favorites, toggleFavorite } = useDevice();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const active = favorites.has(offerId);

  return {
    active,
    ready: deviceId !== null,
    label: t(active ? 'favoriteRemove' : 'favoriteAdd'),
    toggle: (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      void toggleFavorite(offerId);
    },
  };
};
