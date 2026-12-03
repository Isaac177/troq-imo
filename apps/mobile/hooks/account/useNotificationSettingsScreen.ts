import { useCallback, useMemo } from 'react';
import { useNotificationSettingsModel } from '@mungini/hooks';
import { createPreferenceTransport, useSession } from '@mungini/session';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';

export type NotificationScope = 'account' | 'posts';

const onlyOfferEvents = (eventKey: string) => eventKey.startsWith('offer.');

export const useNotificationSettingsScreen = (scope: NotificationScope) => {
  const { client } = useSession();
  const host = useOwnerContext();
  const copy = useNamespaceCopy('notificationSettings');
  const translate = useCallback((key: string) => copy(key), [copy]);
  const guestApi = useMemo(() => createPreferenceTransport(client, 'guest'), [client]);
  const ownerApi = useMemo(() => createPreferenceTransport(client, 'owner'), [client]);
  const showGuest = scope === 'account';
  const showOwner = host.canRead;
  const guest = useNotificationSettingsModel({ api: guestApi, translate, enabled: showGuest });
  const owner = useNotificationSettingsModel({ api: ownerApi, translate, enabled: showOwner, only: scope === 'posts' ? onlyOfferEvents : undefined });

  return {
    title: scope === 'posts' ? translate('postsTitle') : translate('title'),
    hint: scope === 'posts' ? translate('postsHint') : translate('hint'),
    back: copy('back'),
    sections: [
      ...(showGuest ? [{ id: 'guest', model: guest }] : []),
      ...(showOwner ? [{ id: 'owner', model: owner }] : []),
    ],
  };
};
