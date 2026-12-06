import { Mail, MessageCircle } from 'lucide-react';
import { Button, Input, PhoneField } from '@mungini/ui-web';
import { useForgotPassword } from '@/hooks/auth/useForgotPassword';

export default function ForgotPasswordPanel({ onClose }: { onClose: () => void }) {
  const forgot = useForgotPassword(onClose);
  const { flow, t } = forgot;
  const icons = { email: <Mail />, whatsapp: <MessageCircle /> };
  const error = forgot.error ? <p role="alert" className="text-label text-destructive">{forgot.error}</p> : null;

  return (
    <div className="mt-5 flex flex-col gap-3 transition-all duration-200 ease-in-out">
      <h2 className="text-body font-semibold">{t('title')}</h2>
      {flow.step === 'channel' ? (
        <>
          <p className="text-label text-muted-foreground">{t('channel.description')}</p>
          <div className="grid grid-cols-2 gap-2">
            {forgot.channels.map((item) => (
              <Button key={item.value} variant="outline" icon={icons[item.value]} onClick={() => flow.chooseChannel(item.value)}>{item.label}</Button>
            ))}
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>{t('backToSignIn')}</Button>
        </>
      ) : null}
      {flow.step === 'contact' ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={(event) => { event.preventDefault(); void flow.submitContact(); }}>
          <p className="text-label text-muted-foreground">{forgot.contactHint}</p>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {forgot.contactLabel}
            {flow.channel === 'email' ? (
              <Input type="email" autoFocus autoComplete="username" maxLength={254} value={flow.contactInput} onChange={(event) => flow.setContactInput(event.target.value)} />
            ) : (
              <PhoneField value={flow.contactInput} onChange={flow.setContactInput} fixedCountry="CD" />
            )}
          </label>
          {error}
          <Button type="submit" variant="primary" className="w-full" disabled={flow.busy}>{t('contact.send')}</Button>
          <Button variant="ghost" size="sm" onClick={flow.back}>{t('back')}</Button>
        </form>
      ) : null}
      {flow.step === 'code' ? (
        <form className="flex flex-col gap-3" noValidate onSubmit={(event) => { event.preventDefault(); void flow.submitCode(); }}>
          <p className="text-label text-muted-foreground">{forgot.codeHint}</p>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('code.label')}
            <Input inputMode="numeric" autoFocus autoComplete="one-time-code" maxLength={6} disabled={flow.expired} value={flow.code} onChange={(event) => flow.setCode(event.target.value)} className="text-center tabular-nums tracking-[0.4em]" />
          </label>
          <p role="timer" className="text-label tabular-nums text-muted-foreground">{forgot.countdown}</p>
          {error}
          <Button type="submit" variant="primary" className="w-full" disabled={flow.busy || flow.expired}>{t('code.verify')}</Button>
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
            <Input type="password" autoComplete="new-password" maxLength={128} value={flow.password} onChange={(event) => flow.setPassword(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('password.confirm')}
            <Input type="password" autoComplete="new-password" maxLength={128} value={flow.confirm} onChange={(event) => flow.setConfirm(event.target.value)} />
          </label>
          <p className="text-label text-muted-foreground">{t('password.hint')}</p>
          {error}
          <Button type="submit" variant="primary" className="w-full" disabled={flow.busy}>{t('password.submit')}</Button>
        </form>
      ) : null}
      {flow.step === 'done' ? (
        <>
          <p className="text-body font-medium">{t('done.title')}</p>
          <p className="text-label text-muted-foreground">{t('done.description')}</p>
          <Button variant="primary" className="w-full" onClick={() => { flow.restart(); onClose(); }}>{t('done.signIn')}</Button>
        </>
      ) : null}
    </div>
  );
}
