import type { AuthChannel } from '@/types/auth/auth';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const normalizeEmail = (value: string): string => value.trim().toLowerCase();

export const phoneDigits = (value: string): string => value.replace(/\D/g, '');

export const validEmail = (value: string): boolean => {
  const email = normalizeEmail(value);
  return email.length <= 254 && EMAIL.test(email);
};

export const validPhone = (value: string): boolean => {
  const length = phoneDigits(value).length;
  return length >= 9 && length <= 15;
};

export const validContact = (channel: AuthChannel, email: string, phone: string): boolean =>
  channel === 'email' ? validEmail(email) : validPhone(phone);

export const contactValue = (channel: AuthChannel, email: string, phone: string): string =>
  channel === 'email' ? normalizeEmail(email) : `+${phoneDigits(phone)}`;

export const strongPassword = (value: string): boolean =>
  value.length >= 8 && value.length <= 128 && /[A-Za-z]/.test(value) && /\d/.test(value);

export const validCode = (value: string): boolean => /^\d{6}$/.test(value.trim());
