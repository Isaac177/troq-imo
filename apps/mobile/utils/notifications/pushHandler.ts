import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import type { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { audienceOf, resolveShellTarget } from './deepLink';
import { requestShellTarget } from './shellNavigation';

type RemoteMessage = FirebaseMessagingTypes.RemoteMessage;

const channelId = 'default';

export const installPushHandlers = () => {
  Notifications.setNotificationHandler({
    handleNotification: async (notification) => {
      const key = notification.request.content.data?.eventKey;
      const message = typeof key === 'string' && key.includes('.message.');
      return { shouldShowBanner: true, shouldShowList: true, shouldPlaySound: !message, shouldSetBadge: false };
    },
  });
  setBackgroundMessageHandler(getMessaging(), async () => undefined);
};

export const ensureAndroidChannel = async () => {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(channelId, {
    name: channelId,
    importance: Notifications.AndroidImportance.MAX,
    vibrationPattern: [0, 250, 250, 250],
  });
};

export const ensurePermission = async (): Promise<boolean> => {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const asked = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } });
  return asked.granted;
};

export const readFcmToken = async (): Promise<string | null> => {
  const token = await getToken(getMessaging());
  return token || null;
};

export const subscribeTokenRefresh = (listener: (token: string) => void) => onTokenRefresh(getMessaging(), listener);

const openLink = (data: Record<string, unknown> | undefined) => {
  const link = data?.deepLink;
  const target = resolveShellTarget(typeof link === 'string' ? link : null, audienceOf(data?.audience));
  if (target) requestShellTarget(target);
};

const showForeground = async (message: RemoteMessage) => {
  const title = message.notification?.title ?? String(message.data?.title ?? '');
  const body = message.notification?.body ?? String(message.data?.body ?? '');
  if (!title && !body) return;
  await Notifications.scheduleNotificationAsync({ content: { title, body, data: message.data ?? {} }, trigger: null });
};

export const subscribeForeground = () => onMessage(getMessaging(), showForeground);

export const subscribeOpened = () =>
  onNotificationOpenedApp(getMessaging(), (message) => openLink(message.data));

export const subscribeLocalTaps = () => {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
    openLink(response.notification.request.content.data),
  );
  return () => subscription.remove();
};

export const openInitialNotification = async () => {
  const message = await getInitialNotification(getMessaging());
  if (message) openLink(message.data);
};
