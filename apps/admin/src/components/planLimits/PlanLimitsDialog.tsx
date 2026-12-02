import { Trash2 } from 'lucide-react';
import { Button, Dialog, EmptyState, Input, SearchableSelect, Skeleton } from '@mungini/ui-web';
import { useReasonCategories } from '@/hooks/reportReasons/useReasonCategories';
import { usePlanLimitsEditor } from '@/hooks/planLimits/usePlanLimitsEditor';
import { MAX_ACTIVE_LIMIT, MAX_WEIGHT } from '@/types/planLimits/planLimits';
import type { Plan } from '@/types/plans/plans';

type Props = { plan: Plan | null; planName: string; onClose: () => void; onSaved: () => void };

export default function PlanLimitsDialog({ plan, planName, onClose, onSaved }: Props) {
  const editor = usePlanLimitsEditor({ plan, onSaved });
  const categories = useReasonCategories(editor.french ? 'fr' : 'en', plan !== null);
  const t = editor.translate;
  return (
    <Dialog
      open={plan !== null}
      onOpenChange={(open) => (open ? undefined : onClose())}
      title={t('title', { plan: planName })}
      description={t('description')}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={onClose}>{t('cancel')}</Button>
          <Button loading={editor.saving} disabled={!editor.dirty || editor.loading} onClick={() => void editor.save()}>{t('save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        {editor.error ? <p role="alert" className="text-label text-destructive">{editor.error}</p> : null}
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {t('addCategory')}
          <SearchableSelect
            options={categories.options}
            value=""
            onValueChange={(value) => {
              const option = categories.options.find((item) => item.value === value);
              if (option) editor.add(option.value, option.detail ?? option.label, option.label);
            }}
            placeholder={t('categoryPlaceholder')}
            searchPlaceholder={t('categorySearch')}
            emptyLabel={t('categoryEmpty')}
            search={categories.search}
            onSearchChange={categories.setSearch}
            loading={categories.loading}
            ariaLabel={t('addCategory')}
          />
          <span className="text-label">{t('help')}</span>
        </label>
        {editor.loading ? <Skeleton className="h-20 w-full" /> : null}
        {!editor.loading && editor.rows.length === 0 ? <EmptyState title={t('empty')} description={t('emptyHint')} /> : null}
        <ul className="flex flex-col divide-y divide-border">
          {editor.rows.map((row) => (
            <li key={row.categoryId} className="flex flex-col gap-2 py-3">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate text-body font-medium">{editor.nameOf(row)}</p>
                  <p className="truncate text-label text-muted-foreground">{row.path}</p>
                </div>
                <Button size="sm" variant="outline" icon={<Trash2 />} collapseLabel aria-label={t('remove')} title={t('remove')} onClick={() => editor.remove(row.categoryId)}>{t('remove')}</Button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {t('weight')}
                  <Input type="number" min={0} max={MAX_WEIGHT} step={0.01} value={row.weight} onChange={(event) => editor.patch(row.categoryId, { weight: event.target.value })} aria-label={t('weight')} />
                </label>
                <label className="flex flex-col gap-1 text-label text-muted-foreground">
                  {t('limit')}
                  <Input type="number" min={0} max={MAX_ACTIVE_LIMIT} step={1} value={row.limit} placeholder={t('noCap')} onChange={(event) => editor.patch(row.categoryId, { limit: event.target.value })} aria-label={t('limit')} />
                </label>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  );
}
