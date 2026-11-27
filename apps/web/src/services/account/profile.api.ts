import type { components } from '@mungini/api';
import type { SessionClient } from '@mungini/session';
import { extendedApi } from '@mungini/session';
import type { ContactChangeInput, ContactChannel, ContactOtpInput, PasswordChangeInput } from '@/types/account/security';

const envelopeCode = (envelope: { error?: { error?: { code?: string } } }): string => envelope.error?.error?.code ?? 'INTERNAL_ERROR';

export const getLanguages = async (client: SessionClient): Promise<string[]> => {
  const result = await client.api.GET('/api/public/languages');
  if (result.error || !result.data) throw new Error('LANGUAGES_LOAD_FAILED');
  return result.data.data;
};

export const updateProfile = async (client: SessionClient, body: components['schemas']['ProfileInput']) => {
  const result = await client.api.PATCH('/api/guest/profile', { body });
  if (result.error || !result.data) throw new Error('PROFILE_UPDATE_FAILED');
};

export const requestContactOtp = async (client: SessionClient, body: ContactOtpInput): Promise<void> => {
  const response = await extendedApi(client).POST<{ message: string }>('/api/guest/profile/contact/otp', { body });
  if (response.error || !response.data) throw new Error(envelopeCode(response));
};

export const verifyContactOtp = async (client: SessionClient, channel: ContactChannel, contact: string, code: string): Promise<string> => {
  const response = await client.api.POST('/api/public/auth/register/verify', { body: { channel, contact, code } });
  if (response.error || !response.data) throw new Error(response.error?.error.code ?? 'INTERNAL_ERROR');
  return response.data.data.proof;
};

export const changeContact = async (client: SessionClient, body: ContactChangeInput): Promise<void> => {
  const response = await extendedApi(client).PATCH<{ message: string }>('/api/guest/profile/contact', { body });
  if (response.error || !response.data) throw new Error(envelopeCode(response));
};

export const changePassword = async (client: SessionClient, body: PasswordChangeInput): Promise<void> => {
  const response = await extendedApi(client).POST<{ message: string }>('/api/guest/profile/password', { body });
  if (response.error || !response.data) throw new Error(envelopeCode(response));
};
