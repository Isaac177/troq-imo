import { useCallback, useEffect, useRef, useState } from 'react';
import { trackActivity, useSession } from '@mungini/session';
import { addDeviceFavorite, listDeviceFavorites, removeDeviceFavorite } from '@/services/device/device.api';

const PAGE_SIZE = 100;

export const useDeviceFavorites = (deviceId: string | null) => {
  const { client } = useSession();
  const [favorites, setFavorites] = useState<ReadonlySet<string>>(new Set());
  const current = useRef(favorites);
  current.current = favorites;

  useEffect(() => {
    if (!deviceId) return;
    let live = true;
    void listDeviceFavorites(client, deviceId, 1, PAGE_SIZE)
      .then((page) => {
        if (live) setFavorites(new Set(page.items.map((item) => item.offerId)));
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, deviceId]);

  const toggleFavorite = useCallback(
    async (offerId: string) => {
      if (!deviceId) return;
      const before = current.current;
      const adding = !before.has(offerId);
      const next = new Set(before);
      if (adding) next.add(offerId);
      else next.delete(offerId);
      setFavorites(next);
      try {
        if (adding) await addDeviceFavorite(client, deviceId, offerId);
        else await removeDeviceFavorite(client, deviceId, offerId);
        trackActivity({ kind: adding ? 'favorite_add' : 'favorite_remove', targetType: 'listing', targetId: offerId });
      } catch {
        setFavorites(before);
      }
    },
    [client, deviceId],
  );

  return { favorites, toggleFavorite };
};
