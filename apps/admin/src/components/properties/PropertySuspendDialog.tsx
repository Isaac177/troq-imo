import { Button, Dialog, Select } from '@mungini/ui-web';
import type { AdminPropertyDetailView } from '@/hooks/properties/useAdminPropertyDetail';

type Props = { view: AdminPropertyDetailView };

export default function PropertySuspendDialog({ view }: Props) {
  return (
    <Dialog
      open={view.suspendOpen}
      onOpenChange={view.setSuspendOpen}
      title={view.labels.suspendTitle}
      description={view.labels.suspendBody}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={() => view.setSuspendOpen(false)}>{view.labels.close}</Button>
          <Button variant="destructive" loading={view.busy} disabled={!view.reason} onClick={() => void view.submitSuspend()}>{view.labels.save}</Button>
        </div>
      }
    >
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {view.labels.reason}
        <Select options={view.reasonOptions} value={view.reason} onValueChange={view.setReason} placeholder={view.labels.chooseReason} ariaLabel={view.labels.reason} />
      </label>
    </Dialog>
  );
}
