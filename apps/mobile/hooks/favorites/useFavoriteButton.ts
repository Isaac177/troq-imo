import { useTranslation } from '@mungini/i18n';
import { useNativeTheme } from '@mungini/ui-native';
import { useDevice } from '@/hooks/device/useDevice';

export const useFavoriteButton = (listingId: string) => {
  const { deviceId, favorites, toggleFavorite } = useDevice();
  const { t } = useTranslation('guestShell');
  const colors = useNativeTheme();
  const active = favorites.has(listingId);

  return {
    active,
    ready: deviceId !== null,
    label: t(active ? 'favoriteRemove' : 'favoriteAdd'),
    color: active ? colors.destructive : colors.foreground,
    toggle: () => void toggleFavorite(listingId),
  };
};
