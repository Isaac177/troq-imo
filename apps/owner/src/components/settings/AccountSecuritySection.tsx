import { Pencil } from 'lucide-react';
import { Button, FadeIn, Input, PhoneField, Section } from '@mungini/ui-web';
import { useContactEditor } from '@/hooks/settings/useContactEditor';
import { usePasswordEditor } from '@/hooks/settings/usePasswordEditor';

export const AccountSecuritySection = () => {
  const email = useContactEditor('email');
  const phone = useContactEditor('whatsapp');
  const password = usePasswordEditor();

  return (
    <Section title={email.labels.title} description={email.labels.hint}>
      <div className="divide-y divide-border">
        <div className="flex flex-col gap-2 pb-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-label text-muted-foreground">{email.labels.current}</p>
              <p className="break-all text-body">{email.current || email.labels.notSet}</p>
            </div>
            {email.editing ? null : (
              <Button variant="outline" size="sm" collapseLabel icon={<Pencil />} onClick={email.start}>
                {email.labels.action}
              </Button>
            )}
          </div>
          {email.editing ? (
            <FadeIn swapKey={`email-${email.stage}`}>
              <form noValidate onSubmit={email.send} className="flex flex-col gap-2">
                {email.stage === 'contact' ? (
                  <label className="flex flex-col gap-1 text-label text-muted-foreground">
                    {email.labels.field}
                    <Input type="email" autoComplete="email" value={email.contact} onChange={(event) => email.setContact(event.target.value)} />
                  </label>
                ) : (
                  <label className="flex flex-col gap-1 text-label text-muted-foreground">
                    {email.labels.code}
                    <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={email.code} onChange={email.changeCode} />
                  </label>
                )}
                {email.sameContact ? <p className="text-label text-muted-foreground">{email.labels.same}</p> : null}
                {email.error ? <p role="alert" className="text-label text-destructive">{email.error}</p> : null}
                {email.notice ? <p role="status" className="text-label text-muted-foreground">{email.notice}</p> : null}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" size="sm" disabled={email.busy} onClick={email.cancel}>{email.labels.cancel}</Button>
                  {email.stage === 'contact' ? (
                    <Button type="submit" size="sm" loading={email.busy} disabled={!email.canSend}>{email.labels.send}</Button>
                  ) : (
                    <Button type="submit" size="sm" loading={email.busy}>{email.labels.verify}</Button>
                  )}
                </div>
              </form>
            </FadeIn>
          ) : (
            email.notice ? <p role="status" className="text-label text-muted-foreground">{email.notice}</p> : null
          )}
        </div>

        <div className="flex flex-col gap-2 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="text-label text-muted-foreground">{phone.labels.current}</p>
              <p className="break-all text-body tabular-nums">{phone.current || phone.labels.notSet}</p>
            </div>
            {phone.editing ? null : (
              <Button variant="outline" size="sm" collapseLabel icon={<Pencil />} onClick={phone.start}>
                {phone.labels.action}
              </Button>
            )}
          </div>
          {phone.editing ? (
            <FadeIn swapKey={`phone-${phone.stage}`}>
              <form noValidate onSubmit={phone.send} className="flex flex-col gap-2">
                {phone.stage === 'contact' ? (
                  <div className="flex flex-col gap-1 text-label text-muted-foreground">
                    <span>{phone.labels.field}</span>
                    <PhoneField value={phone.contact} onChange={phone.setContact} />
                  </div>
                ) : (
                  <label className="flex flex-col gap-1 text-label text-muted-foreground">
                    {phone.labels.code}
                    <Input inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={phone.code} onChange={phone.changeCode} />
                  </label>
                )}
                {phone.sameContact ? <p className="text-label text-muted-foreground">{phone.labels.same}</p> : null}
                {phone.error ? <p role="alert" className="text-label text-destructive">{phone.error}</p> : null}
                {phone.notice ? <p role="status" className="text-label text-muted-foreground">{phone.notice}</p> : null}
                <div className="flex flex-wrap justify-end gap-2">
                  <Button variant="outline" size="sm" disabled={phone.busy} onClick={phone.cancel}>{phone.labels.cancel}</Button>
                  {phone.stage === 'contact' ? (
                    <Button type="submit" size="sm" loading={phone.busy} disabled={!phone.canSend}>{phone.labels.send}</Button>
                  ) : (
                    <Button type="submit" size="sm" loading={phone.busy}>{phone.labels.verify}</Button>
                  )}
                </div>
              </form>
            </FadeIn>
          ) : (
            phone.notice ? <p role="status" className="text-label text-muted-foreground">{phone.notice}</p> : null
          )}
        </div>

        <div className="pt-4">
          <h3 className="text-body font-medium">{password.labels.title}</h3>
          <p className="mt-0.5 text-label text-muted-foreground">{password.labels.hint}</p>
          <form noValidate onSubmit={password.save} className="mt-3 flex flex-col gap-3">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {password.labels.current}
                <Input type="password" autoComplete="current-password" value={password.currentPassword} onChange={password.changeCurrentPassword} />
              </label>
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {password.labels.next}
                <Input type="password" autoComplete="new-password" value={password.newPassword} onChange={password.changeNewPassword} />
              </label>
              <label className="flex flex-col gap-1 text-label text-muted-foreground">
                {password.labels.confirm}
                <Input type="password" autoComplete="new-password" value={password.confirmPassword} onChange={password.changeConfirmPassword} />
              </label>
            </div>
            {password.error ? <p role="alert" className="text-label text-destructive">{password.error}</p> : null}
            {password.notice ? <p role="status" className="text-label text-muted-foreground">{password.notice}</p> : null}
            <div>
              <Button type="submit" size="sm" loading={password.busy}>{password.busy ? password.labels.saving : password.labels.submit}</Button>
            </div>
          </form>
        </div>
      </div>
    </Section>
  );
};
