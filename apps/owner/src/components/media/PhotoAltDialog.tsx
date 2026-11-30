import { Button, Dialog, Input } from '@mungini/ui-web';
import type { PhotoManagerView } from '@/types/media/media';

type Props = { view: PhotoManagerView };

export default function PhotoAltDialog({ view }: Props) {
  return (
    <Dialog
      open={view.altTarget !== null}
      onOpenChange={(open) => (open ? undefined : view.closeAlt())}
      title={view.labels.altTitle}
      description={view.labels.altDescription}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={view.closeAlt}>{view.labels.altCancel}</Button>
          <Button variant="primary" onClick={view.saveAlt}>{view.labels.altSave}</Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        <Input value={view.altDraft.altEn} onChange={(event) => view.setAltDraft('altEn', event.target.value)} aria-label={view.labels.altEn} placeholder={view.labels.altEn} />
        <Input value={view.altDraft.altFr} onChange={(event) => view.setAltDraft('altFr', event.target.value)} aria-label={view.labels.altFr} placeholder={view.labels.altFr} />
      </div>
    </Dialog>
  );
}
