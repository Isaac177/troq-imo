import { Button, Dialog, Input, SearchableSelect, SegmentedControl, Select, Switch } from '@mungini/ui-web';
import { useMountFormLabels } from '@/hooks/categories/useMountFormLabels';
import type { MountEditor } from '@/hooks/categories/useMountEditor';
import type { MountRequired, MountTarget } from '@/types/categories/mounts';

type Props = { editor: MountEditor };

export default function MountFormDialog({ editor }: Props) {
  const labels = useMountFormLabels(editor.isEdit);
  const draft = editor.draft;
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.title}
      description={labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.cancel}</Button>
          <Button loading={editor.saving} onClick={() => void editor.save()}>{labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        {editor.isEdit ? (
          <p className="text-body font-medium">{draft.label || draft.attributeKey || draft.groupKey}</p>
        ) : (
          <div className="flex flex-col gap-2">
            <SegmentedControl items={labels.targetItems} value={draft.target} onChange={(value) => editor.patch({ target: value as MountTarget })} ariaLabel={labels.target} size="sm" />
            {draft.target === 'attribute' ? (
              <SearchableSelect
                options={editor.attributeOptions}
                value={draft.attributeKey}
                onValueChange={(value) => editor.patch({ attributeKey: value })}
                placeholder={labels.attributePlaceholder}
                searchPlaceholder={labels.attributeSearch}
                emptyLabel={labels.attributeEmpty}
                search={editor.attributeSearch}
                onSearchChange={editor.setAttributeSearch}
                loading={editor.attributesLoading}
                ariaLabel={labels.attribute}
              />
            ) : (
              <Select options={editor.groupOptions} value={draft.groupKey} onValueChange={(value) => editor.patch({ groupKey: value })} placeholder={labels.groupPlaceholder} ariaLabel={labels.group} />
            )}
          </div>
        )}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.required}
          <Select options={labels.requiredOptions} value={draft.required} onValueChange={(value) => editor.patch({ required: value as MountRequired })} ariaLabel={labels.required} />
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.position}
            <Input type="number" min={0} step={1} value={draft.position} onChange={(event) => editor.patch({ position: event.target.value })} aria-label={labels.position} />
            <span className="text-label">{labels.positionHelp}</span>
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.filterPosition}
            <Input type="number" min={0} step={1} value={draft.filterPosition} onChange={(event) => editor.patch({ filterPosition: event.target.value })} aria-label={labels.filterPosition} />
            <span className="text-label">{labels.filterHelp}</span>
          </label>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-body">{labels.showOnCard}</p>
          <Switch checked={draft.showOnCard} onCheckedChange={(value) => editor.patch({ showOnCard: value })} ariaLabel={labels.showOnCard} />
        </div>
        {draft.showOnCard ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.cardPosition}
            <Select options={labels.cardPositionOptions} value={draft.cardPosition} onValueChange={(value) => editor.patch({ cardPosition: value })} ariaLabel={labels.cardPosition} />
          </label>
        ) : null}
        <div className="flex items-center justify-between gap-3">
          <p className="text-body">{labels.showOnDetail}</p>
          <Switch checked={draft.showOnDetail} onCheckedChange={(value) => editor.patch({ showOnDetail: value })} ariaLabel={labels.showOnDetail} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-body">{labels.excluded}</p>
            <p className="text-label text-muted-foreground">{labels.excludedHelp}</p>
          </div>
          <Switch checked={draft.excluded} onCheckedChange={(value) => editor.patch({ excluded: value })} ariaLabel={labels.excluded} />
        </div>
      </div>
    </Dialog>
  );
}
