'use client';

import { Button, Input, Select } from '@mungini/ui-web';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import AuthPasswordField from '@/components/auth/AuthPasswordField';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterDetailsStep({ onSuccess }: { onSuccess: () => void }) {
  const form = useAuthRegisterForm();
  const { register, draft } = form;

  return (
    <form
      onSubmit={(event) => void register.finish(event, onSuccess)}
      onPointerDownCapture={form.trust}
      onKeyDownCapture={form.trust}
      onTouchStartCapture={form.trust}
      noValidate
      className="relative flex flex-col gap-3"
    >
      <AuthHoneypot guard={form.guard} />
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {form.labels.firstName}
          <Input value={register.firstName} onChange={(event) => register.setFirstName(event.target.value)} autoComplete="given-name" maxLength={80} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {form.labels.lastName}
          <Input value={register.lastName} onChange={(event) => register.setLastName(event.target.value)} autoComplete="family-name" maxLength={80} />
        </label>
      </div>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {form.labels.city}
        <Select
          options={register.cities.map((item) => ({ value: item.code, label: item.name }))}
          value={register.city}
          onValueChange={register.setCity}
          ariaLabel={form.labels.city}
        />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {form.labels.password}
        <AuthPasswordField value={draft.password} onChange={draft.setPassword} autoComplete="new-password" />
        <span>{form.labels.passwordHint}</span>
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {form.labels.confirmPassword}
        <AuthPasswordField value={register.confirm} onChange={register.setConfirm} autoComplete="new-password" />
      </label>
      <AuthFormError message={form.error} />
      <Button type="submit" variant="primary" className="w-full" loading={register.busy} disabled={form.locked}>
        {form.labels.createAccount}
      </Button>
    </form>
  );
}
