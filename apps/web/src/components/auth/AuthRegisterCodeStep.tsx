'use client';

import { Button, Input } from '@mungini/ui-web';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterCodeStep() {
  const form = useAuthRegisterForm();
  const waiting = form.register.resendSeconds > 0;

  return (
    <form
      onSubmit={form.register.verify}
      onPointerDownCapture={form.trust}
      onKeyDownCapture={form.trust}
      onTouchStartCapture={form.trust}
      noValidate
      className="relative flex flex-col gap-3"
    >
      <AuthHoneypot guard={form.guard} />
      <p className="text-label text-muted-foreground">{form.codeHint}</p>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {form.labels.code}
        <Input
          inputMode="numeric"
          autoFocus
          autoComplete="one-time-code"
          value={form.register.code}
          onChange={(event) => form.register.setCode(event.target.value)}
          maxLength={6}
          className="text-center tabular-nums tracking-[0.4em]"
        />
      </label>
      <AuthFormError message={form.error} />
      <Button type="submit" variant="primary" className="w-full" loading={form.register.busy} disabled={form.locked}>
        {form.labels.verify}
      </Button>
      <div className="flex items-center justify-between gap-2">
        <Button variant="ghost" size="sm" onClick={form.register.changeContact}>
          {form.labels.changeContact}
        </Button>
        <Button variant="ghost" size="sm" disabled={waiting || form.register.busy} onClick={() => void form.register.resendCode()}>
          {waiting ? form.labels.resendIn : form.labels.resend}
        </Button>
      </div>
    </form>
  );
}
