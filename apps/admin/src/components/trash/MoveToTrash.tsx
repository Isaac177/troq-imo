import { Trash2 } from 'lucide-react';
import { Button, Dialog, Input, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { useMoveToTrash } from '@/hooks/trash/useMoveToTrash';
import type { TrashKind } from '@/types/trash/trash';

type Props = { kind: TrashKind; id: string; name: string; backTo: string };

export default function MoveToTrash({ kind, id, name, backTo }: Props) {
  const view = useMoveToTrash(kind, id, name, backTo);
  const t = view.t;
  if (!view.allowed) return null;
  return (
    <>
      <Button variant="outlineDanger" size="sm" icon={<Trash2 />} collapseLabel aria-label={t('move.action')} title={t('move.action')} onClick={() => view.change(true)}>{t('move.action')}</Button>
      <Dialog
        open={view.open}
        onOpenChange={view.change}
        title={t('move.title')}
        description={view.body}
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="outline" disabled={view.busy} onClick={() => view.change(false)}>{t('cancel')}</Button>
            <Button variant="outlineDanger" loading={view.busy} disabled={!view.ready} onClick={view.submit}>{t('move.action')}</Button>
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('move.reason')}
            <Input value={view.reason} onChange={(event) => view.setReason(event.target.value)} aria-label={t('move.reason')} />
          </label>
        </div>
      </Dialog>
    </>
  );
}
