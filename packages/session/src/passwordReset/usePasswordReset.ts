import { useCallback, useEffect, useMemo, useState } from 'react';
import type { SessionClient } from '../client';
import { createPasswordResetTransport } from './transport';
import type { ResetChannel, ResetErrorKey, ResetOptions, ResetStep } from './types';
import { contactValue, strongPassword, validCode, validContact } from './validation';

const RESEND_AFTER_SECONDS = 60;
const DEFAULT_TTL_SECONDS = 120;

const remaining = (deadline: number, now: number): number => Math.max(0, Math.ceil((deadline - now) / 1000));

export const usePasswordReset = (client: SessionClient, options: ResetOptions) => {
  const transport = useMemo(() => createPasswordResetTransport(client), [client]);
  const { language, botProof, honeypot = '' } = options;
  const [step, setStep] = useState<ResetStep>('channel');
  const [channel, setChannel] = useState<ResetChannel>('email');
  const [contactInput, setContactInput] = useState('');
  const [code, setCodeState] = useState('');
  const [proof, setProof] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorKey, setErrorKey] = useState<ResetErrorKey | null>(null);
  const [expiresAt, setExpiresAt] = useState(0);
  const [resendAt, setResendAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (step !== 'code') return undefined;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [step]);

  const contact = contactValue(channel, contactInput);
  const secondsLeft = remaining(expiresAt, now);
  const resendIn = remaining(resendAt, now);

  const fail = (key: ResetErrorKey) => {
    setErrorKey(key);
    setBusy(false);
  };

  const requestCode = useCallback(async (): Promise<boolean> => {
    setErrorKey(null);
    if (!validContact(channel, contactInput)) {
      fail(channel === 'email' ? 'contactInvalidEmail' : 'contactInvalidPhone');
      return false;
    }
    setBusy(true);
    const proofFields = botProof ? await botProof() : {};
    const result = await transport.request(channel, contact, language, proofFields, honeypot);
    if (!result.ok) {
      fail(result.error);
      return false;
    }
    const issued = Date.now();
    setExpiresAt(issued + (result.value.expiresInSeconds || DEFAULT_TTL_SECONDS) * 1000);
    setResendAt(issued + RESEND_AFTER_SECONDS * 1000);
    setNow(issued);
    setCodeState('');
    setBusy(false);
    return true;
  }, [botProof, channel, contact, contactInput, honeypot, language, transport]);

  const chooseChannel = (value: ResetChannel) => {
    setChannel(value);
    setContactInput('');
    setErrorKey(null);
    setStep('contact');
  };

  const submitContact = async () => {
    if (await requestCode()) setStep('code');
  };

  const resend = async () => {
    if (busy || resendIn > 0) return;
    await requestCode();
  };

  const submitCode = async () => {
    setErrorKey(null);
    if (!validCode(code)) return fail('codeFormat');
    if (secondsLeft === 0) return fail('otpExpired');
    setBusy(true);
    const result = await transport.verify(channel, contact, code.trim());
    if (!result.ok) return fail(result.error);
    setProof(result.value.proof);
    setBusy(false);
    setStep('password');
  };

  const submitPassword = async () => {
    setErrorKey(null);
    if (!strongPassword(password)) return fail('passwordWeak');
    if (password !== confirm) return fail('passwordMismatch');
    setBusy(true);
    const result = await transport.reset(channel, contact, proof, password, language);
    if (!result.ok) {
      if (result.error === 'resetInvalid') {
        setProof('');
        setPassword('');
        setConfirm('');
        setStep('contact');
      }
      return fail(result.error);
    }
    setPassword('');
    setConfirm('');
    setProof('');
    setBusy(false);
    setStep('done');
  };

  const back = () => {
    setErrorKey(null);
    if (step === 'contact') setStep('channel');
    if (step === 'code') {
      setCodeState('');
      setStep('contact');
    }
  };

  const restart = () => {
    setStep('channel');
    setContactInput('');
    setCodeState('');
    setProof('');
    setPassword('');
    setConfirm('');
    setErrorKey(null);
    setBusy(false);
  };

  return {
    step,
    channel,
    contact,
    contactInput,
    setContactInput: (value: string) => {
      setErrorKey(null);
      setContactInput(value);
    },
    code,
    setCode: (value: string) => {
      setErrorKey(null);
      setCodeState(value.replace(/\D/g, '').slice(0, 6));
    },
    password,
    setPassword: (value: string) => {
      setErrorKey(null);
      setPassword(value);
    },
    confirm,
    setConfirm: (value: string) => {
      setErrorKey(null);
      setConfirm(value);
    },
    busy,
    errorKey,
    secondsLeft,
    resendIn,
    expired: step === 'code' && secondsLeft === 0,
    chooseChannel,
    submitContact,
    submitCode,
    submitPassword,
    resend,
    back,
    restart,
  };
};

export type PasswordResetFlow = ReturnType<typeof usePasswordReset>;
