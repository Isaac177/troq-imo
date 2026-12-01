'use client';

import { Button, Checkbox, Dialog } from '@mungini/ui-web';
import AuthPasswordField from '@/components/auth/AuthPasswordField';
import type { useDeleteAccount } from '@/hooks/account/useDeleteAccount';

type Props = { view: ReturnType<typeof useDeleteAccount> };

export default function DeleteAccountDialog({ view }: Props) {
  return (
    <Dialog open={view.open} onOpenChange={view.setOpen} title={view.labels.dialogTitle} description={view.labels.dialogDescription} size="sm">
      <form onSubmit={view.submit} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {view.labels.password}
          <AuthPasswordField value={view.password} onChange={view.setPassword} autoComplete="current-password" />
        </label>
        <Checkbox checked={view.understood} onCheckedChange={view.setUnderstood} label={view.labels.understand} />
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="outline" disabled={view.busy} onClick={() => view.setOpen(false)}>{view.labels.cancel}</Button>
          <Button type="submit" variant="destructive" loading={view.busy} disabled={!view.canSubmit}>{view.labels.confirm}</Button>
        </div>
      </form>
    </Dialog>
  );
}
