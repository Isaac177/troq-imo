import { extendedApi } from '../apiExtensions';
import type { SessionClient } from '../client';
import { apiErrorCode } from '../errors';
import type { BotProof, ResetChannel, ResetErrorKey } from './types';

type Outcome<T> = { ok: true; value: T } | { ok: false; error: ResetErrorKey };

const failure = (code: string, channel: ResetChannel): ResetErrorKey => {
  switch (code) {
    case 'REGISTRATION_OTP_INVALID':
      return 'otpInvalid';
    case 'REGISTRATION_CONTACT_INVALID':
      return channel === 'email' ? 'contactInvalidEmail' : 'contactInvalidPhone';
    case 'AUTH_RATE_LIMITED':
      return 'rateLimited';
    case 'AUTH_BOT_CHECK_FAILED':
      return 'botBlocked';
    case 'PASSWORD_WEAK':
      return 'passwordWeak';
    case 'PASSWORD_RESET_INVALID':
      return 'resetInvalid';
    case 'REGISTRATION_OTP_CHANNEL_UNAVAILABLE':
      return 'channelUnavailable';
    case 'NETWORK_ERROR':
      return 'network';
    default:
      return 'generic';
  }
};

const call = async <T>(client: SessionClient, path: string, channel: ResetChannel, body: unknown): Promise<Outcome<T>> => {
  try {
    const response = await extendedApi(client).POST<T>(path, { body });
    if (response.error || !response.data) return { ok: false, error: failure(apiErrorCode(response.error), channel) };
    return { ok: true, value: response.data.data };
  } catch {
    return { ok: false, error: 'network' };
  }
};

export const createPasswordResetTransport = (client: SessionClient) => ({
  request: (channel: ResetChannel, contact: string, language: string, proof: BotProof, honeypot: string) =>
    call<{ channel: string; expiresInSeconds: number }>(client, '/api/public/auth/password/forgot', channel, { channel, contact, language, website: honeypot, ...proof }),
  verify: (channel: ResetChannel, contact: string, code: string) =>
    call<{ proof: string }>(client, '/api/public/auth/password/verify', channel, { channel, contact, code }),
  reset: (channel: ResetChannel, contact: string, proof: string, password: string, language: string) =>
    call<{ message: string }>(client, '/api/public/auth/password/reset', channel, { channel, contact, proof, password, language }),
});
