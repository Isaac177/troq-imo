import { Button, DateRangePicker, Dialog, Select } from '@mungini/ui-web';
import type { SettlementCreate } from '@/hooks/settlements/useSettlementCreate';

export default function SettlementCreateDialog({ create }: { create: SettlementCreate }) {
  return (
    <Dialog
      open={create.open}
      onOpenChange={create.onOpenChange}
      title={create.labels.title}
      description={create.labels.description}
      size="sm"
      footer={
        <>
          <Button variant="outline" disabled={create.busy} onClick={create.closeDialog}>{create.labels.cancel}</Button>
          <Button variant="primary" loading={create.busy} disabled={!create.canSubmit} onClick={() => void create.submit()}>{create.labels.submit}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-3">
        {create.error ? <p role="alert" className="text-label text-destructive">{create.error}</p> : null}
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{create.labels.host}</span>
          <Select options={create.hostOptions} value={create.hostId} onValueChange={create.setHostId} ariaLabel={create.labels.host} placeholder={create.labels.host} />
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{create.labels.period}</span>
          <DateRangePicker value={create.range} onChange={create.setRange} placeholder={create.labels.periodPlaceholder} ariaLabel={create.labels.period} clearable />
        </div>
      </div>
    </Dialog>
  );
}
