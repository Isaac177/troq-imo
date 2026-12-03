import { apiBaseUrl } from '@/env';

const LOOPBACK = /^(https?:\/\/)(localhost|127\.0\.0\.1|10\.0\.2\.2)(?=[:/]|$)/;

const hostOf = (url: string): string | null => {
  const match = /^https?:\/\/([^:/]+)/.exec(url);
  return match?.[1] ?? null;
};

const apiHost = hostOf(apiBaseUrl);
const remoteApi = apiHost !== null && !LOOPBACK.test(`http://${apiHost}`);

const signed = (uri: string) => uri.includes('X-Amz-Signature=') || uri.includes('x-amz-signature=');

export const deviceMediaUrl = (uri: string): string => {
  if (!__DEV__ || !remoteApi || !apiHost || signed(uri)) return uri;
  return uri.replace(LOOPBACK, (_, scheme: string) => `${scheme}${apiHost}`);
};
