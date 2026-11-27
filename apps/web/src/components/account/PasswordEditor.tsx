'use client';

import { Button, Input, Section } from '@mungini/ui-web';
import { usePasswordEditor } from '@/hooks/account/usePasswordEditor';

export const PasswordEditor = () => {
  const form = usePasswordEditor();

  return (
    <Section title={form.labels.title} description={form.labels.hint}>
      <form noValidate onSubmit={form.save} className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {form.labels.current}
            <Input type="password" autoComplete="current-password" value={form.currentPassword} onChange={form.changeCurrentPassword} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {form.labels.next}
            <Input type="password" autoComplete="new-password" value={form.newPassword} onChange={form.changeNewPassword} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {form.labels.confirm}
            <Input type="password" autoComplete="new-password" value={form.confirmPassword} onChange={form.changeConfirmPassword} />
          </label>
        </div>
        {form.error ? <p role="alert" className="text-label text-destructive">{form.error}</p> : null}
        {form.notice ? <p role="status" className="text-label text-muted-foreground">{form.notice}</p> : null}
        <div>
          <Button type="submit" size="sm" loading={form.busy}>{form.busy ? form.labels.saving : form.labels.submit}</Button>
        </div>
      </form>
    </Section>
  );
};
