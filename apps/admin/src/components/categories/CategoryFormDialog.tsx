import { Button, Dialog, Input, Select } from '@mungini/ui-web';
import ImageSelector from '@/components/catalogImages/ImageSelector';
import AmenityIconPicker from '@/components/amenities/AmenityIconPicker';
import CategoryTranslationFields from './CategoryTranslationFields';
import { useCategoryFormLabels } from '@/hooks/categories/useCategoryFormLabels';
import type { CategoryEditor } from '@/hooks/categories/useCategoryEditor';
import type { CategoryStatus } from '@/types/categories/categories';

type Props = { editor: CategoryEditor };

export default function CategoryFormDialog({ editor }: Props) {
  const labels = useCategoryFormLabels(editor.isEdit);
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.title}
      description={labels.dialogDescription}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.cancel}</Button>
          <Button loading={editor.saving} disabled={editor.loading} onClick={() => void editor.save()}>{labels.save}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        {editor.loading ? <p role="status" className="text-label text-muted-foreground">{labels.loading}</p> : null}
        <CategoryTranslationFields editor={editor} labels={labels} />
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.slug}
          <Input
            value={editor.draft.slug}
            onChange={(event) => editor.changeSlug(event.target.value)}
            readOnly={editor.isEdit}
            maxLength={60}
            aria-label={labels.slug}
          />
          <span className="text-label">{editor.isEdit ? labels.slugLocked : labels.slugHelp}</span>
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.status}
          <Select
            options={labels.statusOptions}
            value={editor.draft.status}
            onValueChange={(value) => editor.patch({ status: value as CategoryStatus })}
            ariaLabel={labels.status}
            disabled={editor.loading}
          />
        </label>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.image}
          <ImageSelector draft={editor.draft} icon={editor.draft.icon} onPick={editor.pickFile} onDrop={editor.dropFile} disabled={editor.saving} />
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.icon}
          <AmenityIconPicker
            value={editor.draft.icon}
            onChange={(icon) => editor.patch({ icon })}
            caption={labels.iconCaption}
            searchLabel={labels.iconSearch}
            emptyLabel={labels.iconEmpty}
          />
        </div>
      </div>
    </Dialog>
  );
}
