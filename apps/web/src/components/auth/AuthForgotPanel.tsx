'use client';

import { Mail, MessageCircle } from 'lucide-react';
import { Button, Input, PhoneField } from '@mungini/ui-web';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthPasswordField from '@/components/auth/AuthPasswordField';
import { useAuthForgot } from '@/hooks/auth/useAuthForgot';

export default function AuthForgotPanel({ onClose }: { onClose: () => void }) {
  const forgot = useAuthForgot(onClose);
  const { flow, t } = forgot;
  const icons = { email: <Mail />, whatsapp: <MessageCircle /> };

  return (
    <div className="flex flex-col gap-4 transition-all duration-200 ease-in-out">
      <div>
        <h2 className="text-title font-semibold">{t('title')}</h2>
      </div>
      {flow.step === 'channel' ? (
        <div className="flex flex-col gap-3">
          <div>
            <p className="text-body font-medium">{t('channel.title')}</p>
            <p className="mt-1 text-label text-muted-foreground">{t('channel.description')}</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {forgot.channels.map((item) => (
              <Button key={item.value} variant="outline" icon={icons[item.value]} onClick={() => flow.chooseChannel(item.value)}>
                {item.label}
              </Button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>{t('backToSignIn')}</Button>
        </div>
      ) : null}
      {flow.step === 'contact' ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={(event) => { event.preventDefault(); void flow.submitContact(); }}>
          <p className="text-label text-muted-foreground">{forgot.contactHint}</p>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {forgot.contactLabel}
            {flow.channel === 'email' ? (
              <Input type="email" inputMode="email" autoFocus autoComplete="username" maxLength={254} value={flow.contactInput} onChange={(event) => flow.setContactInput(event.target.value)} />
            ) : (
              <PhoneField value={flow.contactInput} onChange={flow.setContactInput} fixedCountry="CD" />
            )}
          </label>
          <AuthFormError message={forgot.error} />
          <Button type="submit" variant="primary" className="w-full" loading={flow.busy}>{t('contact.send')}</Button>
          <Button variant="ghost" size="sm" onClick={flow.back}>{t('back')}</Button>
        </form>
      ) : null}
      {flow.step === 'code' ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={(event) => { event.preventDefault(); void flow.submitCode(); }}>
          <p className="text-label text-muted-foreground">{forgot.codeHint}</p>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('code.label')}
            <Input
              inputMode="numeric"
              autoFocus
              autoComplete="one-time-code"
              value={flow.code}
              onChange={(event) => flow.setCode(event.target.value)}
              maxLength={6}
              disabled={flow.expired}
              className="text-center tabular-nums tracking-[0.4em]"
            />
          </label>
          <p role="timer" className="text-label tabular-nums text-muted-foreground">{forgot.countdown}</p>
          <AuthFormError message={forgot.error} />
          <Button type="submit" variant="primary" className="w-full" loading={flow.busy} disabled={flow.expired}>{t('code.verify')}</Button>
          <div className="flex items-center justify-between gap-2">
            <Button variant="ghost" size="sm" onClick={flow.back}>{t('code.change')}</Button>
            <Button variant="ghost" size="sm" disabled={flow.resendIn > 0 || flow.busy} onClick={() => void flow.resend()}>{forgot.resendLabel}</Button>
          </div>
        </form>
      ) : null}
      {flow.step === 'password' ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={(event) => { event.preventDefault(); void flow.submitPassword(); }}>
          <p className="text-label text-muted-foreground">{t('password.description')}</p>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('password.new')}
            <AuthPasswordField value={flow.password} onChange={flow.setPassword} autoComplete="new-password" />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('password.confirm')}
            <AuthPasswordField value={flow.confirm} onChange={flow.setConfirm} autoComplete="new-password" />
          </label>
          <p className="text-label text-muted-foreground">{t('password.hint')}</p>
          <AuthFormError message={forgot.error} />
          <Button type="submit" variant="primary" className="w-full" loading={flow.busy}>{t('password.submit')}</Button>
        </form>
      ) : null}
      {flow.step === 'done' ? (
        <div className="flex flex-col gap-3">
          <p className="text-body font-medium">{t('done.title')}</p>
          <p className="text-label text-muted-foreground">{t('done.description')}</p>
          <Button variant="primary" className="w-full" onClick={() => { flow.restart(); onClose(); }}>{t('done.signIn')}</Button>
        </div>
      ) : null}
    </div>
  );
}
