import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { useTranslation } from '@mungini/i18n';
import { apiErrorCode, useSession } from '@mungini/session';
import type { RegisterStep } from '@/types/auth/auth';
import type { AuthDraftState } from '@/hooks/auth/useAuthDraft';
import type { BotGuard } from '@/hooks/auth/useBotGuard';
import { requestBotProof } from '@/services/auth/botChallenge.api';
import { useAuthCities } from '@/hooks/auth/useAuthCities';
import { useCountdown } from '@/hooks/auth/useCountdown';
import { RESEND_MS } from '@/utils/auth/botGuard';
import { authErrorKey } from '@/utils/auth/authErrors';
import { contactValue, strongPassword, validCode, validContact } from '@/utils/auth/authValidation';

export const useRegisterFlow = (draft: AuthDraftState, guard: BotGuard, active: boolean) => {
  const { client, register, busy, city: sessionCity } = useSession();
  const { i18n } = useTranslation();
  const [step, setStep] = useState<RegisterStep>(1);
  const [code, setCode] = useState('');
  const [proof, setProof] = useState('');
  const [confirm, setConfirm] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [city, setCity] = useState('');
  const [sending, setSending] = useState(false);
  const [errorKey, setErrorKey] = useState<string | null>(null);
  const resend = useCountdown();
  const cities = useAuthCities(active && step === 3);

  useEffect(() => {
    if (!city && cities.length > 0) {
      setCity(cities.some((item) => item.code === sessionCity) ? sessionCity : cities[0]?.code ?? '');
    }
  }, [cities, city, sessionCity]);

  const contact = contactValue(draft.channel, draft.email, draft.phone);

  const fail = (key: string): false => {
    setErrorKey(key);
    setSending(false);
    return false;
  };

  const requestCode = useCallback(async (): Promise<boolean> => {
    const verdict = guard.verify();
    if (verdict === 'locked') return fail('locked');
    if (verdict === 'bot') return fail('botBlocked');
    if (!validContact(draft.channel, draft.email, draft.phone)) {
      return fail(draft.channel === 'email' ? 'contactInvalidEmail' : 'contactInvalidPhone');
    }
    setSending(true);
    try {
      const proof = await requestBotProof(client);
      const { error } = await client.api.POST('/api/public/auth/register/otp', {
        body: { channel: draft.channel, contact, language: i18n.language, website: guard.honeypot, ...proof },
      });
      if (error) {
        guard.fail();
        return fail(authErrorKey(apiErrorCode(error), draft.channel));
      }
    } catch {
      return fail('network');
    }
    setSending(false);
    resend.start(RESEND_MS);
    return true;
  }, [client, contact, draft.channel, draft.email, draft.phone, guard, i18n.language, resend]);

  const sendCode = async (event: FormEvent) => {
    event.preventDefault();
    setErrorKey(null);
    if (await requestCode()) setStep(2);
  };

  const resendCode = async () => {
    if (resend.seconds > 0 || sending) return;
    setErrorKey(null);
    await requestCode();
  };

  const verify = async (event: FormEvent) => {
    event.preventDefault();
    setErrorKey(null);
    if (!validCode(code)) return setErrorKey('codeFormat');
    const verdict = guard.verify();
    if (verdict === 'locked') return setErrorKey('locked');
    if (verdict === 'bot') return setErrorKey('botBlocked');
    setSending(true);
    try {
      const { data, error } = await client.api.POST('/api/public/auth/register/verify', {
        body: { channel: draft.channel, contact, code: code.trim() },
      });
      if (error || !data) {
        guard.fail();
        return fail(authErrorKey(apiErrorCode(error), draft.channel));
      }
      setProof(data.data.proof);
      setStep(3);
      setSending(false);
    } catch {
      fail('network');
    }
  };

  const finish = async (event: FormEvent, onDone: () => void) => {
    event.preventDefault();
    setErrorKey(null);
    if (!strongPassword(draft.password)) return setErrorKey('passwordWeak');
    if (draft.password !== confirm) return setErrorKey('passwordMismatch');
    if (!city) return setErrorKey('cityRequired');
    const verdict = guard.verify();
    if (verdict === 'locked') return setErrorKey('locked');
    if (verdict === 'bot') return setErrorKey('botBlocked');
    let result: string | null;
    try {
      const botProof = await requestBotProof(client);
      result = await register({
        website: guard.honeypot,
        ...botProof,
        channel: draft.channel,
        contact,
        proof,
        password: draft.password,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        cityCode: city,
        preferredLanguage: i18n.language,
      });
    } catch {
      return setErrorKey('network');
    }
    if (result) {
      guard.fail();
      if (result === 'REGISTRATION_OTP_INVALID') {
        setProof('');
        setCode('');
        setStep(1);
      }
      return setErrorKey(authErrorKey(result, draft.channel));
    }
    guard.succeed();
    onDone();
  };

  const changeContact = () => {
    setStep(1);
    setCode('');
    setProof('');
    setErrorKey(null);
  };

  const reset = useCallback(() => {
    setStep(1);
    setCode('');
    setProof('');
    setConfirm('');
    setFirstName('');
    setLastName('');
    setErrorKey(null);
    draft.setPassword('');
  }, [draft]);

  return {
    step,
    code,
    setCode: (value: string) => setCode(value.replace(/\D/g, '').slice(0, 6)),
    confirm,
    setConfirm,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    city,
    setCity,
    cities,
    contact,
    busy: sending || busy,
    errorKey,
    clearError: () => setErrorKey(null),
    resendSeconds: resend.seconds,
    sendCode,
    resendCode,
    verify,
    finish,
    changeContact,
    reset,
  };
};

export type RegisterFlow = ReturnType<typeof useRegisterFlow>;
