import type { ResetChannel } from './types';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const phoneDigits = (value: string): string => value.replace(/\D/g, '');

export const contactValue = (channel: ResetChannel, raw: string): string =>
  channel === 'email' ? raw.trim().toLowerCase() : `+${phoneDigits(raw)}`;

export const validContact = (channel: ResetChannel, raw: string): boolean => {
  if (channel === 'email') {
    const email = contactValue(channel, raw);
    return email.length <= 254 && EMAIL.test(email);
  }
  const length = phoneDigits(raw).length;
  return length >= 9 && length <= 15;
};

export const validCode = (value: string): boolean => /^\d{6}$/.test(value.trim());

export const strongPassword = (value: string): boolean =>
  value.length >= 8 && value.length <= 128 && /[A-Za-z]/.test(value) && /\d/.test(value);

export const formatCountdown = (seconds: number): string => {
  const safe = Math.max(0, seconds);
  return `${Math.floor(safe / 60)}:${String(safe % 60).padStart(2, '0')}`;
};
