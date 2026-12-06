import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { changeContact, requestContactOtp, verifyContactOtp } from '@/services/account/profile.api';
import type { ContactChannel } from '@/types/account/security';

const digitsOf = (value: string) => value.replace(/\D/g, '');

export const useContactEditor = (channel: ContactChannel) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guest') as unknown as (key: string) => string;
  const { client, session, reload } = useSession();
  const [editing, setEditing] = useState(false);
  const [stage, setStage] = useState<'contact' | 'code'>('contact');
  const [contact, setContact] = useState('');
  const [pendingContact, setPendingContact] = useState('');
  const [code, setCode] = useState('');
  const [proof, setProof] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const stored = channel === 'email' ? session?.user.email ?? '' : session?.user.phone ?? '';
  const current = channel === 'whatsapp' && stored ? `+${digitsOf(stored)}` : stored;
  const trimmed = channel === 'email' ? contact.trim().toLowerCase() : contact.trim();
  const dialled = digitsOf(trimmed);
  const sameContact = stored !== '' && (channel === 'email' ? stored.toLowerCase() === trimmed : digitsOf(stored) === dialled);
  const validContact = channel === 'email'
    ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
    : dialled.length >= 8 && dialled.length <= 15;

  const message = (value: string) => {
    if (value === 'REGISTRATION_CONTACT_INVALID') return channel === 'email' ? t('contactInvalid') : t('phoneInvalid');
    if (value === 'REGISTRATION_CONTACT_EXISTS') return channel === 'email' ? t('contactExists') : t('phoneExists');
    if (value === 'REGISTRATION_OTP_INVALID') return t('otpInvalid');
    if (value === 'REGISTRATION_OTP_RATE_LIMITED') return t('otpRateLimited');
    if (value === 'REGISTRATION_OTP_CHANNEL_UNAVAILABLE') return channel === 'email' ? t('otpChannelUnavailableEmail') : t('otpChannelUnavailableWhatsapp');
    if (value === 'AUTH_REQUIRED') return t('authRequired');
    return t('errorGeneric');
  };

  const reset = () => {
    setEditing(false);
    setStage('contact');
    setContact('');
    setPendingContact('');
    setCode('');
    setProof('');
    setError(null);
  };

  const start = () => {
    reset();
    setNotice(null);
    setEditing(true);
  };

  const send = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy || sameContact) return;
    if (!validContact) {
      setError(channel === 'email' ? t('contactInvalid') : t('phoneInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await requestContactOtp(client, { channel, contact: trimmed, language: i18n.language === 'fr' ? 'fr' : 'en' });
      setPendingContact(trimmed);
      setStage('code');
      setCode('');
      setNotice(channel === 'email' ? t('emailCodeSent') : t('phoneCodeSent'));
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const value = code.trim();
    if (!/^\d{6}$/.test(value)) {
      setError(t('otpInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const verified = proof || (await verifyContactOtp(client, channel, pendingContact, value));
      if (!proof) setProof(verified);
      await changeContact(client, { channel, contact: pendingContact, proof: verified });
      await reload();
      reset();
      setNotice(channel === 'email' ? t('emailChanged') : t('phoneChanged'));
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const changeCode = (event: ChangeEvent<HTMLInputElement>) => {
    setCode(event.target.value.replace(/\D/g, '').slice(0, 6));
  };

  return {
    current,
    editing,
    stage,
    contact,
    code,
    busy,
    error,
    notice,
    sameContact,
    canSend: validContact && !sameContact && !busy,
    start,
    cancel: reset,
    send,
    verify,
    setContact,
    changeCode,
    labels: {
      title: t('securityTitle'),
      hint: t('securityHint'),
      current: channel === 'email' ? t('currentEmail') : t('currentPhone'),
      notSet: channel === 'email' ? t('emailNotSet') : t('phoneNotSet'),
      action: stored
        ? (channel === 'email' ? t('changeEmail') : t('changePhone'))
        : (channel === 'email' ? t('addEmail') : t('addPhone')),
      field: channel === 'email' ? t('newEmail') : t('newPhone'),
      code: t('verificationCode'),
      send: t('sendVerificationCode'),
      verify: t('verifyAndSave'),
      cancel: t('cancelChange'),
      same: channel === 'email' ? t('emailAlreadyCurrent') : t('phoneAlreadyCurrent'),
    },
  };
};
