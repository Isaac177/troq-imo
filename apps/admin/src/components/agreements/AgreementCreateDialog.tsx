import { Button, Dialog, Input, Textarea } from '@mungini/ui-web';
import type { AgreementDraftForm } from '@/hooks/agreements/useAgreementDraftForm';

export default function AgreementCreateDialog({ create }: { create: AgreementDraftForm }) {
  return (
    <Dialog
      open={create.open}
      onOpenChange={(open) => {
        if (!open) create.closeDialog();
      }}
      title={create.labels.title}
      description={create.labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={create.busy} onClick={create.closeDialog}>{create.labels.cancel}</Button>
          <Button loading={create.busy} disabled={!create.valid} onClick={() => void create.submit()}>{create.labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {create.error ? <p role="alert" className="text-label text-destructive">{create.error}</p> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {create.labels.titleEn}
            <Input value={create.values.titleEn} onChange={(event) => create.setField('titleEn')(event.target.value)} aria-label={create.labels.titleEn} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {create.labels.titleFr}
            <Input value={create.values.titleFr} onChange={(event) => create.setField('titleFr')(event.target.value)} aria-label={create.labels.titleFr} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {create.labels.bodyEn}
          <Textarea rows={6} value={create.values.bodyEn} onChange={(event) => create.setField('bodyEn')(event.target.value)} aria-label={create.labels.bodyEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {create.labels.bodyFr}
          <Textarea rows={6} value={create.values.bodyFr} onChange={(event) => create.setField('bodyFr')(event.target.value)} aria-label={create.labels.bodyFr} />
        </label>
      </div>
    </Dialog>
  );
}
