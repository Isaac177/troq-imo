import { Button, Input, Select } from '@mungini/ui-web';
import FieldEvidence from '@/components/assistant/FieldEvidence';
import type { FieldBadgeFor } from '@/hooks/assistant/useFieldEvidence';
import type { PropertyTypeFieldsView } from '@/hooks/properties/usePropertyTypeFields';

type Props = { view: PropertyTypeFieldsView; badges?: FieldBadgeFor };

export default function PropertyTypeFields({ view, badges }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        <span>{view.labels.propertyType}</span>
        <Select options={view.options} value={view.propertyType} onValueChange={view.chooseType} ariaLabel={view.labels.propertyType} placeholder={view.labels.selectType} />
        <FieldEvidence badges={badges} field="propertyType" value={view.propertyType} />
      </div>
      {view.catalogError ? <p role="alert" className="text-label text-destructive">{view.labels.catalogError}</p> : null}
      {view.incompatible ? (
        <div className="flex flex-col items-start gap-2 text-label text-destructive">
          <p>{view.labels.incompatible}</p>
          <Button type="button" variant="outline" size="sm" onClick={view.clearIncompatible}>{view.labels.clearIncompatible}</Button>
        </div>
      ) : null}
      {view.missingDocument ? <p role="alert" className="text-label text-destructive">{view.labels.documentRequired}</p> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {view.fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-1 text-label text-muted-foreground">
            {field.label}
            <Input inputMode={field.inputMode} value={field.value} onChange={(event) => field.onChange(event.target.value)} aria-label={field.label} required={field.required} invalid={field.invalid} />
            {field.invalid ? <span className="text-destructive">{view.labels.invalidNumber}</span> : null}
            <FieldEvidence badges={badges} field={field.key} value={field.value} />
          </label>
        ))}
      </div>
    </div>
  );
}
