import type { SessionClient } from '@mungini/session';
import { apiErrorCode, extendedApi } from '@mungini/session';
import type { Preference, PreferenceList, RequestResult } from '@/types/settings/settings';
import type { PayoutAccount, PayoutAccountInput } from '@/types/settings/payout';

export type ContactChannel = 'email' | 'whatsapp';

export type ContactOtpInput = {
  channel: ContactChannel;
  contact: string;
  language?: 'en' | 'fr';
};

export type ContactChangeInput = {
  channel: ContactChannel;
  contact: string;
  proof: string;
};

export type PasswordChangeInput = {
  currentPassword: string;
  newPassword: string;
};

const fail = <T>(error: unknown): RequestResult<T> => ({ data: null, error: apiErrorCode(error) });

const envelopeCode = (envelope: { error?: { error?: { code?: string } } }): string => envelope.error?.error?.code ?? 'INTERNAL_ERROR';

export const getPreferences = async (client: SessionClient): Promise<RequestResult<PreferenceList>> => {
  const response = await client.api.GET('/api/owner/notification-preferences');
  if (!response.data) return { data: null, error: 'INTERNAL_ERROR' };
  return { data: response.data.data, error: null };
};

export const setPreference = async (client: SessionClient, preference: Preference): Promise<RequestResult<Preference>> => {
  const response = await client.api.PUT('/api/owner/notification-preferences', { body: preference });
  if (response.error || !response.data) return fail(response.error);
  return { data: response.data.data, error: null };
};

export const listCities = (client: SessionClient) => client.api.GET('/api/public/cities');

export const updateProfile = async (client: SessionClient, input: { firstName: string; lastName: string; preferredLanguage: string }): Promise<RequestResult<{ message: string }>> => {
  const response = await client.api.PATCH('/api/guest/profile', { body: input });
  if (!response.data) return { data: null, error: 'INTERNAL_ERROR' };
  return { data: response.data.data, error: null };
};

export const requestContactOtp = async (client: SessionClient, input: ContactOtpInput): Promise<RequestResult<null>> => {
  const response = await extendedApi(client).POST<{ message: string }>('/api/guest/profile/contact/otp', { body: input });
  if (response.error || !response.data) return { data: null, error: envelopeCode(response) };
  return { data: null, error: null };
};

export const verifyContactOtp = async (client: SessionClient, channel: ContactChannel, contact: string, code: string): Promise<RequestResult<string>> => {
  const response = await client.api.POST('/api/public/auth/register/verify', { body: { channel, contact, code } });
  if (response.error || !response.data) return { data: null, error: apiErrorCode(response.error) };
  return { data: response.data.data.proof, error: null };
};

export const changeContact = async (client: SessionClient, input: ContactChangeInput): Promise<RequestResult<null>> => {
  const response = await extendedApi(client).PATCH<{ message: string }>('/api/guest/profile/contact', { body: input });
  if (response.error || !response.data) return { data: null, error: envelopeCode(response) };
  return { data: null, error: null };
};

export const changePassword = async (client: SessionClient, input: PasswordChangeInput): Promise<RequestResult<null>> => {
  const response = await extendedApi(client).POST<{ message: string }>('/api/guest/profile/password', { body: input });
  if (response.error || !response.data) return { data: null, error: envelopeCode(response) };
  return { data: null, error: null };
};

export const getPayoutAccount = async (client: SessionClient, ownerId: string): Promise<RequestResult<PayoutAccount>> => {
  const response = await extendedApi(client).GET<PayoutAccount | null>(`/api/owner/owners/${ownerId}/payout-account`);
  if (response.error || !response.data) return { data: null, error: envelopeCode(response) };
  return { data: response.data.data ?? null, error: null };
};

export const savePayoutAccount = async (client: SessionClient, ownerId: string, input: PayoutAccountInput): Promise<RequestResult<PayoutAccount>> => {
  const response = await extendedApi(client).PUT<PayoutAccount>(`/api/owner/owners/${ownerId}/payout-account`, { body: input });
  if (response.error || !response.data?.data) return { data: null, error: envelopeCode(response) };
  return { data: response.data.data, error: null };
};
