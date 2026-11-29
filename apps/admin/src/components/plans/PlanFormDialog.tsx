import { AmountInput, Button, Dialog, Input, Select } from '@mungini/ui-web';
import { usePlanForm } from '@/hooks/plans/usePlanForm';
import type { Plan } from '@/types/plans/plans';

type Props = { open: boolean; plan: Plan | null; onClose: () => void; onSaved: () => void };

export default function PlanFormDialog({ open, plan, onClose, onSaved }: Props) {
  const view = usePlanForm({ open, plan, onSaved });
  const t = view.labels.t;
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => { if (!next) onClose(); }}
      title={view.isEdit ? t('editPlan') : t('newPlan')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={onClose}>{t('close')}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.ready} onClick={() => void view.submit()}>{view.isEdit ? t('save') : t('create')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.locked ? <p className="text-label text-muted-foreground">{t('freeNote')}</p> : null}
        {!view.isEdit ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('code')}
            <Input value={view.code} onChange={(event) => view.setCode(event.target.value)} maxLength={32} aria-label={t('code')} />
          </label>
        ) : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('nameEn')}
          <Input value={view.nameEn} onChange={(event) => view.setNameEn(event.target.value)} maxLength={80} aria-label={t('nameEn')} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('nameFr')}
          <Input value={view.nameFr} onChange={(event) => view.setNameFr(event.target.value)} maxLength={80} aria-label={t('nameFr')} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('limit')}
          <Input inputMode="numeric" value={view.limit} onChange={(event) => view.setLimit(event.target.value.replace(/\D/g, ''))} aria-label={t('limit')} />
        </label>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('price')}
          <AmountInput value={view.price} onValueChange={view.setPrice} disabled={view.locked} ariaLabel={t('price')} />
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('period')}
          <Input inputMode="numeric" value={view.period} onChange={(event) => view.setPeriod(event.target.value.replace(/\D/g, ''))} disabled={view.locked} aria-label={t('period')} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('position')}
          <Input inputMode="numeric" value={view.position} onChange={(event) => view.setPosition(event.target.value.replace(/\D/g, ''))} aria-label={t('position')} />
        </label>
        {view.isEdit ? (
          <div className="flex flex-col gap-1 text-label text-muted-foreground">
            {t('status')}
            <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} disabled={view.locked} ariaLabel={t('status')} />
          </div>
        ) : null}
      </div>
    </Dialog>
  );
}
