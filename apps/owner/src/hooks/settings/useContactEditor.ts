import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { changeContact, requestContactOtp, verifyContactOtp } from '@/services/settings/settings.api';
import type { ContactChannel } from '@/services/settings/settings.api';

const digitsOf = (value: string) => value.replace(/\D/g, '');

export const useContactEditor = (channel: ContactChannel) => {
  const { t, i18n } = useTranslation('ownerSettings');
  const translate = t as unknown as (key: string) => string;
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
    if (value === 'REGISTRATION_CONTACT_INVALID') return channel === 'email' ? translate('contactInvalid') : translate('phoneInvalid');
    if (value === 'REGISTRATION_CONTACT_EXISTS') return channel === 'email' ? translate('contactExists') : translate('phoneExists');
    if (value === 'REGISTRATION_OTP_INVALID') return translate('otpInvalid');
    if (value === 'REGISTRATION_OTP_RATE_LIMITED') return translate('otpRateLimited');
    if (value === 'REGISTRATION_OTP_CHANNEL_UNAVAILABLE') return channel === 'email' ? translate('otpChannelUnavailableEmail') : translate('otpChannelUnavailableWhatsapp');
    if (value === 'AUTH_REQUIRED') return translate('authRequired');
    return translate('securityError');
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
      setError(channel === 'email' ? translate('contactInvalid') : translate('phoneInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      const result = await requestContactOtp(client, { channel, contact: trimmed, language: i18n.language === 'fr' ? 'fr' : 'en' });
      if (result.error) {
        setError(message(result.error));
        return;
      }
      setPendingContact(trimmed);
      setStage('code');
      setCode('');
      setNotice(channel === 'email' ? translate('emailCodeSent') : translate('phoneCodeSent'));
    } catch {
      setError(translate('securityError'));
    } finally {
      setBusy(false);
    }
  };

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    const value = code.trim();
    if (!/^\d{6}$/.test(value)) {
      setError(translate('otpInvalid'));
      return;
    }
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      let verifiedProof = proof;
      if (!verifiedProof) {
        const verified = await verifyContactOtp(client, channel, pendingContact, value);
        if (verified.error || !verified.data) {
          setError(message(verified.error ?? 'INTERNAL_ERROR'));
          return;
        }
        verifiedProof = verified.data;
        setProof(verified.data);
      }
      const changed = await changeContact(client, { channel, contact: pendingContact, proof: verifiedProof });
      if (changed.error) {
        setError(message(changed.error));
        return;
      }
      await reload();
      reset();
      setNotice(channel === 'email' ? translate('emailChanged') : translate('phoneChanged'));
    } catch {
      setError(translate('securityError'));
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
      title: translate('securityTitle'),
      hint: translate('securityHint'),
      current: channel === 'email' ? translate('currentEmail') : translate('currentPhone'),
      notSet: channel === 'email' ? translate('emailNotSet') : translate('phoneNotSet'),
      action: stored
        ? (channel === 'email' ? translate('changeEmail') : translate('changePhone'))
        : (channel === 'email' ? translate('addEmail') : translate('addPhone')),
      field: channel === 'email' ? translate('newEmail') : translate('newPhone'),
      code: translate('verificationCode'),
      send: translate('sendCode'),
      verify: translate('verifyAndSave'),
      cancel: translate('cancelChange'),
      same: channel === 'email' ? translate('emailAlreadyCurrent') : translate('phoneAlreadyCurrent'),
    },
  };
};
