import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import {
  AuthorizationStatus,
  getInitialNotification,
  getMessaging,
  getToken,
  onMessage,
  onNotificationOpenedApp,
  onTokenRefresh,
  requestPermission,
  setBackgroundMessageHandler,
} from '@react-native-firebase/messaging';
import type { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { resolveShellTarget } from './deepLink';
import { requestShellTarget } from './shellNavigation';

type RemoteMessage = FirebaseMessagingTypes.RemoteMessage;

const channelId = 'default';

export const installPushHandlers = () => {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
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
  const status = await requestPermission(getMessaging());
  return status === AuthorizationStatus.AUTHORIZED || status === AuthorizationStatus.PROVISIONAL;
};

export const readFcmToken = async (): Promise<string | null> => {
  const token = await getToken(getMessaging());
  return token || null;
};

export const subscribeTokenRefresh = (listener: (token: string) => void) => onTokenRefresh(getMessaging(), listener);

const openLink = (link: unknown) => {
  const target = resolveShellTarget(typeof link === 'string' ? link : null);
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
  onNotificationOpenedApp(getMessaging(), (message) => openLink(message.data?.deepLink));

export const subscribeLocalTaps = () => {
  const subscription = Notifications.addNotificationResponseReceivedListener((response) =>
    openLink(response.notification.request.content.data?.deepLink),
  );
  return () => subscription.remove();
};

export const openInitialNotification = async () => {
  const message = await getInitialNotification(getMessaging());
  if (message) openLink(message.data?.deepLink);
};
