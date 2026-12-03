import { useCallback, useEffect, useMemo } from 'react';
import { AppState } from 'react-native';
import { useChatUnread, useSectionCounts } from '@mungini/hooks';
import { useSession } from '@mungini/session';
import { useOwnerContext } from '@/hooks/host/useOwnerContext';
import { useIncomingSound } from '@/hooks/messages/useIncomingSound';
import type { ShellCounts } from '@/hooks/notifications/shellCountsContext';
import { guestChatApi } from '@/services/chat/chat.api';
import { ownerChatApi } from '@/services/chat/ownerChat.api';
import { getUnreadCount } from '@/services/notifications/notifications.api';
import { isOwnMessage } from '@/utils/chat/ownMessages';

const OWN_MESSAGE_GRACE_MS = 700;

export const useShellCountsState = (): ShellCounts => {
  const { client, status, realtime } = useSession();
  const host = useOwnerContext();
  const authenticated = status === 'authenticated';
  const ownerId = host.ownerId;
  const hostOn = host.canRead && ownerId !== null;
  const playIncoming = useIncomingSound();

  const guestApi = useMemo(() => guestChatApi(client), [client]);
  const hostApi = useMemo(() => ownerChatApi(client, ownerId ?? ''), [client, ownerId]);
  const guestLive = useMemo(() => ({ source: realtime, rooms: [] }), [realtime]);
  const hostLive = useMemo(() => ({ source: realtime, rooms: ownerId ? [`owner:${ownerId}`] : [] }), [realtime, ownerId]);

  const messages = useChatUnread(guestApi, authenticated, guestLive);
  const hostMessages = useChatUnread(hostApi, authenticated && hostOn, hostLive);

  const loadNotifications = useCallback(async () => {
    const guest = await getUnreadCount(client, 'guest');
    const owner = hostOn ? await getUnreadCount(client, 'owner') : 0;
    return [
      { path: 'guest', count: guest },
      { path: 'owner', count: owner },
    ];
  }, [client, hostOn]);
  const notificationCounts = useSectionCounts(loadNotifications, authenticated, guestLive);

  useEffect(() => {
    if (!authenticated) return;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const stop = realtime.subscribe((frame) => {
      if (frame.event !== 'chat.message') return;
      const messageId = typeof frame.data.messageId === 'string' ? frame.data.messageId : '';
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!messageId || !isOwnMessage(messageId)) playIncoming();
      }, OWN_MESSAGE_GRACE_MS);
      timers.add(timer);
    });
    return () => {
      stop();
      timers.forEach((timer) => clearTimeout(timer));
    };
  }, [authenticated, realtime, playIncoming]);

  useEffect(() => {
    if (!authenticated) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      realtime.stop();
      realtime.start();
    });
    return () => subscription.remove();
  }, [authenticated, realtime]);

  const guestNotifications = notificationCounts.guest ?? 0;
  const ownerNotifications = notificationCounts.owner ?? 0;

  return {
    guestNotifications,
    ownerNotifications,
    notifications: guestNotifications + ownerNotifications,
    messages: authenticated ? messages.count : 0,
    hostMessages: authenticated && hostOn ? hostMessages.count : 0,
  };
};
