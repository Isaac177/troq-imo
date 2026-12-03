import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { haptic } from '@mungini/ui-native';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { getFollow, setFollow } from '@/services/sellers/sellers.api';

export const useSellerFollow = (ownerId: string, initialFollowers: number | null) => {
  const { client, status } = useSession();
  const { t } = useTranslation('guestSeller');
  const gate = useAuthGate();
  const [following, setFollowing] = useState(false);
  const [followers, setFollowers] = useState<number | null>(initialFollowers);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFollowers(initialFollowers);
  }, [initialFollowers]);

  useEffect(() => {
    if (status !== 'authenticated') {
      setFollowing(false);
      return;
    }
    let live = true;
    void getFollow(client, ownerId)
      .then((state) => {
        if (!live || !state) return;
        setFollowing(state.following);
        setFollowers(state.followers);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [client, ownerId, status]);

  const apply = useCallback(
    async (next: boolean) => {
      setBusy(true);
      setFailed(false);
      try {
        const state = await setFollow(client, ownerId, next);
        if (!state) throw new Error('FOLLOW_FAILED');
        setFollowing(state.following);
        setFollowers(state.followers);
        void haptic.confirm();
      } catch {
        setFailed(true);
        void haptic.failure();
      } finally {
        setBusy(false);
      }
    },
    [client, ownerId],
  );

  return {
    following,
    followers,
    busy,
    failed,
    toggle: () => {
      gate.require({ kind: 'follow', action: () => void apply(!following) });
    },
    labels: { follow: t('follow'), following: t('following'), failed: t('followFailed') },
  };
};
