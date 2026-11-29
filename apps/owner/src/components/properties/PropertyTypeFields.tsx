import { Button, Input, Select } from '@mungini/ui-web';
import FieldEvidence from '@/components/assistant/FieldEvidence';
import type { FieldBadgeFor } from '@/hooks/assistant/useFieldEvidence';
import type { PropertyTypeFieldsView } from '@/hooks/properties/usePropertyTypeFields';

type Props = { view: PropertyTypeFieldsView; badges?: FieldBadgeFor; attempted?: boolean; typeMessage?: string };

export default function PropertyTypeFields({ view, badges, attempted, typeMessage }: Props) {
  const typeMissing = Boolean(attempted && view.propertyTypeRequired);
  const documentMissing = Boolean(attempted && view.missingDocument);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{view.labels.propertyType}<span className="text-destructive" aria-hidden="true"> *</span></span>
          <Select options={view.options} value={view.propertyType} onValueChange={view.chooseType} ariaLabel={view.labels.propertyType} placeholder={view.labels.selectType} invalid={typeMissing} />
          {typeMissing ? <span role="alert" className="text-destructive">{typeMessage}</span> : null}
          <FieldEvidence badges={badges} field="propertyType" value={view.propertyType} />
        </div>
        {view.showDocument ? (
          <div className="flex flex-col gap-1 text-label text-muted-foreground">
            <span>{view.labels.documentType}{view.documentRequired ? <span className="text-destructive" aria-hidden="true"> *</span> : null}</span>
            <Select options={view.documentOptions} value={view.documentType ?? ''} onValueChange={view.chooseDocument} ariaLabel={view.labels.documentType} placeholder={view.labels.selectDocument} invalid={documentMissing} />
            {documentMissing ? <span role="alert" className="text-destructive">{view.labels.documentRequired}</span> : null}
            <FieldEvidence badges={badges} field="documentType" value={view.documentType ?? ''} />
          </div>
        ) : null}
      </div>
      {view.catalogError ? <p role="alert" className="text-label text-destructive">{view.labels.catalogError}</p> : null}
      {view.incompatible ? (
        <div className="flex flex-col items-start gap-2 text-label text-destructive">
          <p>{view.labels.incompatible}</p>
          <Button type="button" variant="outline" size="sm" onClick={view.clearIncompatible}>{view.labels.clearIncompatible}</Button>
        </div>
      ) : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {view.fields.map((field) => (
          <label key={field.key} className="flex flex-col gap-1 text-label text-muted-foreground">
            <span>{field.label}{field.required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}</span>
            <Input inputMode={field.inputMode} value={field.value} onChange={(event) => field.onChange(event.target.value)} aria-label={field.label} required={field.required} invalid={field.invalid || Boolean(attempted && field.required && !field.value.trim())} />
            {field.invalid ? <span className="text-destructive">{view.labels.invalidNumber}</span> : null}
            <FieldEvidence badges={badges} field={field.key} value={field.value} />
          </label>
        ))}
      </div>
    </div>
  );
}
