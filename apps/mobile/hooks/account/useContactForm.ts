import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useNamespaceCopy } from '@/hooks/account/useNamespaceCopy';
import { changeContact, requestContactOtp, verifyContactOtp } from '@/services/account/security.api';
import type { ContactChannel } from '@/types/account/sections';

const digitsOf = (value: string) => value.replace(/\D/g, '');

export const useContactForm = (channel: ContactChannel) => {
  const { i18n } = useTranslation();
  const t = useNamespaceCopy('guest');
  const { client, session, reload } = useSession();
  const email = channel === 'email';
  const [editing, setEditing] = useState(false);
  const [stage, setStage] = useState<'contact' | 'code'>('contact');
  const [contact, setContact] = useState('');
  const [pending, setPending] = useState('');
  const [code, setCode] = useState('');
  const [proof, setProof] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const stored = email ? (session?.user.email ?? '') : (session?.user.phone ?? '');
  const shown = !email && stored ? `+${digitsOf(stored)}` : stored;
  const trimmed = email ? contact.trim().toLowerCase() : contact.trim();
  const dialled = digitsOf(trimmed);
  const same = stored !== '' && (email ? stored.toLowerCase() === trimmed : digitsOf(stored) === dialled);
  const valid = email ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed) : dialled.length >= 8 && dialled.length <= 15;

  const message = (value: string) => {
    if (value === 'REGISTRATION_CONTACT_INVALID') return email ? t('contactInvalid') : t('phoneInvalid');
    if (value === 'REGISTRATION_CONTACT_EXISTS') return email ? t('contactExists') : t('phoneExists');
    if (value === 'REGISTRATION_OTP_INVALID') return t('otpInvalid');
    if (value === 'REGISTRATION_OTP_RATE_LIMITED') return t('otpRateLimited');
    if (value === 'REGISTRATION_OTP_CHANNEL_UNAVAILABLE') return email ? t('otpChannelUnavailableEmail') : t('otpChannelUnavailableWhatsapp');
    if (value === 'AUTH_REQUIRED') return t('authRequired');
    return t('errorGeneric');
  };

  const reset = () => {
    setEditing(false);
    setStage('contact');
    setContact('');
    setPending('');
    setCode('');
    setProof('');
    setError(null);
  };

  const send = async () => {
    if (busy || same) return;
    if (!valid) {
      setError(email ? t('contactInvalid') : t('phoneInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      await requestContactOtp(client, { channel, contact: trimmed, language: i18n.language.startsWith('fr') ? 'fr' : 'en' });
      setPending(trimmed);
      setStage('code');
      setCode('');
      setNotice(email ? t('emailCodeSent') : t('phoneCodeSent'));
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async () => {
    if (busy) return;
    if (!/^\d{6}$/.test(code.trim())) {
      setError(t('otpInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const verified = proof || (await verifyContactOtp(client, channel, pending, code.trim()));
      if (!proof) setProof(verified);
      await changeContact(client, { channel, contact: pending, proof: verified });
      await reload();
      reset();
      setNotice(email ? t('emailChanged') : t('phoneChanged'));
    } catch (failure) {
      setError(message(failure instanceof Error ? failure.message : 'INTERNAL_ERROR'));
    } finally {
      setBusy(false);
    }
  };

  return {
    email,
    shown,
    editing,
    stage,
    contact,
    setContact,
    code,
    setCode: (value: string) => setCode(value.replace(/\D/g, '').slice(0, 6)),
    busy,
    error,
    notice,
    canSend: valid && !same && !busy,
    start: () => {
      reset();
      setNotice(null);
      setEditing(true);
    },
    cancel: reset,
    send: () => void send(),
    verify: () => void verify(),
    labels: {
      current: email ? t('currentEmail') : t('currentPhone'),
      notSet: email ? t('emailNotSet') : t('phoneNotSet'),
      action: stored ? (email ? t('changeEmail') : t('changePhone')) : email ? t('addEmail') : t('addPhone'),
      field: email ? t('newEmail') : t('newPhone'),
      code: t('verificationCode'),
      send: t('sendVerificationCode'),
      verify: t('verifyAndSave'),
      cancel: t('cancelChange'),
      same: email ? t('emailAlreadyCurrent') : t('phoneAlreadyCurrent'),
    },
  };
};

export type ContactFormView = ReturnType<typeof useContactForm>;
