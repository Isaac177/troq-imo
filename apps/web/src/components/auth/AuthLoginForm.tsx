'use client';

import { Button } from '@mungini/ui-web';
import AuthContactField from '@/components/auth/AuthContactField';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import AuthPasswordField from '@/components/auth/AuthPasswordField';
import { useAuthLoginForm } from '@/hooks/auth/useAuthLoginForm';

export default function AuthLoginForm({ onSuccess, onForgot }: { onSuccess: () => void; onForgot: () => void }) {
  const form = useAuthLoginForm(onSuccess);

  return (
    <form
      onSubmit={form.submit}
      onPointerDownCapture={form.trust}
      onKeyDownCapture={form.trust}
      onTouchStartCapture={form.trust}
      noValidate
      className="relative flex flex-col gap-3"
    >
      <AuthHoneypot guard={form.guard} />
      <AuthContactField login />
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {form.labels.password}
        <AuthPasswordField value={form.password} onChange={form.setPassword} autoComplete="current-password" />
      </label>
      <div className="flex justify-end">
        <Button variant="ghost" size="sm" onClick={onForgot}>{form.labels.forgot}</Button>
      </div>
      <AuthFormError message={form.error} />
      <Button type="submit" variant="primary" className="w-full" loading={form.busy} disabled={form.locked}>
        {form.labels.submit}
      </Button>
    </form>
  );
}
