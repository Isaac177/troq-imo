import Constants from 'expo-constants';

const fallbackApiUrl = 'http://localhost:8080';
const apiPort = '8080';
const loopback = /^https?:\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/;

const metroHost = (): string | null => {
  const hostUri = Constants.expoConfig?.hostUri;
  const host = hostUri?.split(':')[0];
  return host && !loopback.test(`http://${host}`) ? host : null;
};

const resolveApiUrl = (): string => {
  const configured = process.env.EXPO_PUBLIC_API_URL ?? fallbackApiUrl;
  const host = __DEV__ && loopback.test(configured) ? metroHost() : null;
  return host ? `http://${host}:${apiPort}` : configured;
};

export const apiBaseUrl = resolveApiUrl().replace(/\/$/, '');

export const siteUrl = (process.env.EXPO_PUBLIC_SITE_URL ?? 'http://localhost:3101').replace(/\/$/, '');
