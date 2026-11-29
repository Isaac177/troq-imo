import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Dialog, Input, Select, Switch } from '@mungini/ui-web';
import CategoryIcon from './CategoryIcon';
import type { CategoryEditorView } from '@/hooks/catalog/useCategoryEditor';

type Props = { view: CategoryEditorView };

export default function CategoryEditorDialog({ view }: Props) {
  return (
    <Dialog
      open={view.open}
      onOpenChange={(open) => (open ? undefined : view.closeDialog())}
      title={view.target ? view.labels.editTitle : view.labels.createTitle}
      description={view.labels.formHint}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={view.busy} onClick={view.closeDialog}>{view.labels.cancel}</Button>
          <Button variant="primary" loading={view.busy} disabled={!view.canSubmit} onClick={view.submit}>{view.labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.formError ? <p role="alert" className="text-label text-destructive">{view.formError}</p> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.nameEn}
            <Input value={view.nameEn} onChange={(event) => view.setNameEn(event.target.value)} maxLength={80} aria-label={view.labels.nameEn} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.nameFr}
            <Input value={view.nameFr} onChange={(event) => view.setNameFr(event.target.value)} maxLength={80} aria-label={view.labels.nameFr} />
          </label>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            <span className="flex items-center gap-1.5">
              {view.labels.icon}
              <CategoryIcon name={view.icon} className="size-3.5" />
            </span>
            <Select options={view.iconOptions} value={view.icon} onValueChange={view.setIcon} ariaLabel={view.labels.icon} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.sortOrder}
            <Input inputMode="numeric" value={view.sortOrder} onChange={(event) => view.setSortOrder(event.target.value)} placeholder={view.labels.sortOrderHint} aria-label={view.labels.sortOrder} />
          </label>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
          <div className="min-w-0">
            <p className={cn(textTones.identity, 'text-body')}>{view.labels.active}</p>
            <p className="text-label text-muted-foreground">{view.labels.activeHint}</p>
          </div>
          <Switch checked={view.active} onCheckedChange={view.setActive} ariaLabel={view.labels.active} />
        </div>
        <div className="border-t border-border pt-3">
          <p className="text-label text-muted-foreground">{view.labels.code}</p>
          {view.target ? (
            <>
              <p className={cn(textTones.identity, 'text-body font-medium tabular-nums')}>{view.target.code}</p>
              <p className="text-label text-muted-foreground">{view.labels.codeReadOnly}</p>
            </>
          ) : (
            <p className="text-label text-muted-foreground">{view.labels.codeGenerated}</p>
          )}
        </div>
      </div>
    </Dialog>
  );
}
