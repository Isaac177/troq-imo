'use client';

import { Button } from '@mungini/ui-web';
import AuthContactField from '@/components/auth/AuthContactField';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterContactStep() {
  const form = useAuthRegisterForm();

  return (
    <form
      onSubmit={form.register.sendCode}
      onPointerDownCapture={form.trust}
      onKeyDownCapture={form.trust}
      onTouchStartCapture={form.trust}
      noValidate
      className="relative flex flex-col gap-3"
    >
      <AuthHoneypot guard={form.guard} />
      <AuthContactField />
      <AuthFormError message={form.error} />
      <Button type="submit" variant="primary" className="w-full" loading={form.register.busy} disabled={form.locked}>
        {form.labels.sendCode}
      </Button>
    </form>
  );
}
