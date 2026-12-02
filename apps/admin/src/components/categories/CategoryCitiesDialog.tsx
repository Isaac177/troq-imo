import { Button, Dialog, Switch } from '@mungini/ui-web';
import { useTranslation } from '@mungini/i18n';
import type { CategoryCitiesEditor } from '@/hooks/categories/useCategoryCities';

type Props = { editor: CategoryCitiesEditor };

export default function CategoryCitiesDialog({ editor }: Props) {
  const { t } = useTranslation('adminCategories');
  const translate = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  return (
    <Dialog
      open={editor.target !== null}
      onOpenChange={(open) => (open ? undefined : editor.close())}
      title={translate('cities.title', { name: editor.target?.name ?? '' })}
      description={translate('cities.description')}
      size="sm"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" disabled={editor.saving} onClick={editor.close}>{translate('form.cancel')}</Button>
          <Button loading={editor.saving} onClick={() => void editor.save()}>{translate('form.save')}</Button>
        </div>
      }
    >
      <div className="flex flex-col divide-y divide-border">
        {editor.error ? <p role="alert" className="pb-2 text-label text-destructive">{editor.error}</p> : null}
        {editor.cities.map((city) => (
          <div key={city.code} className="flex items-center justify-between gap-3 py-2">
            <p className="text-body font-medium">{city.name}</p>
            <Switch checked={city.enabled} onCheckedChange={(value) => editor.toggle(city.code, value)} ariaLabel={city.name} />
          </div>
        ))}
      </div>
    </Dialog>
  );
}
