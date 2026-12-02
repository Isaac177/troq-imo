import { Button, Dialog, Input, SearchableSelect, Switch } from '@mungini/ui-web';
import { useReasonCategories } from '@/hooks/reportReasons/useReasonCategories';
import { useReportReasonFormLabels } from '@/hooks/reportReasons/useReportReasonFormLabels';
import { ALL_CATEGORIES } from '@/types/reportReasons/reportReasons';
import type { AdminReportReasonsView } from '@/hooks/reportReasons/useAdminReportReasons';

type Props = { view: AdminReportReasonsView };

export default function ReportReasonFormDialog({ view }: Props) {
  const editor = view.editor;
  const labels = useReportReasonFormLabels(editor.isEdit);
  const categories = useReasonCategories(view.locale, editor.open);
  const draft = editor.draft;
  const selectedLabel = draft.categoryId === ALL_CATEGORIES ? labels.allCategories.label : draft.categoryLabel;
  return (
    <Dialog
      open={editor.open}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={labels.title}
      description={labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{labels.f('cancel')}</Button>
          <Button loading={editor.saving} onClick={() => void editor.save()}>{labels.f('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameEn')}
            <Input value={draft.nameEn} onChange={(event) => editor.patch({ nameEn: event.target.value })} maxLength={120} aria-label={labels.f('nameEn')} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('nameFr')}
            <Input value={draft.nameFr} onChange={(event) => editor.patch({ nameFr: event.target.value })} maxLength={120} aria-label={labels.f('nameFr')} />
          </label>
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('category')}
          <SearchableSelect
            options={[labels.allCategories, ...categories.options]}
            value={draft.categoryId}
            onValueChange={(value) => editor.patch({ categoryId: value, categoryLabel: categories.options.find((option) => option.value === value)?.detail ?? '' })}
            placeholder={labels.f('categoryPlaceholder')}
            searchPlaceholder={labels.f('categorySearch')}
            emptyLabel={labels.f('categoryEmpty')}
            search={categories.search}
            onSearchChange={categories.setSearch}
            loading={categories.loading}
            selectedLabel={selectedLabel}
            ariaLabel={labels.f('category')}
          />
          <span className="text-label">{labels.f('categoryHelp')}</span>
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f('order')}
            <Input type="number" value={draft.position} onChange={(event) => editor.patch({ position: event.target.value })} aria-label={labels.f('order')} />
            <span className="text-label">{labels.f('orderHelp')}</span>
          </label>
          <div className="flex items-center justify-between gap-3 text-body sm:self-start sm:pt-5">
            <span>{labels.f('active')}</span>
            <Switch checked={draft.active} onCheckedChange={(value) => editor.patch({ active: value })} ariaLabel={labels.f('active')} />
          </div>
        </div>
      </div>
    </Dialog>
  );
}
