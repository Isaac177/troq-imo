import { AmountInput, Input, Select, Switch, Textarea, type SelectOption } from '@mungini/ui-web';
import FieldEvidence from '@/components/assistant/FieldEvidence';
import type { FieldBadgeFor } from '@/hooks/assistant/useFieldEvidence';
import type { PostFieldsView } from '@/hooks/posts/usePostFields';
import type { InheritedHints } from '@/hooks/posts/postInherited';
import type { FormHint } from '@/hooks/properties/useFormAssist';
import AiFieldHint from '@/components/properties/AiFieldHint';

type Props = {
  fields: PostFieldsView;
  visible: (field: string) => boolean;
  labels: Record<string, string>;
  disabled?: boolean;
  badges?: FieldBadgeFor;
  documentOptions: SelectOption[];
  documentPlaceholder: string;
  inherited?: InheritedHints;
  hints?: Partial<Record<'titleEn' | 'titleFr' | 'descriptionEn' | 'descriptionFr', FormHint | null>>;
};

export default function PostFields({ fields, visible, labels, disabled, badges, documentOptions, documentPlaceholder, inherited = {}, hints = {} }: Props) {
  const { values, set } = fields;
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.titleEn}
        <Input value={values.titleEn} onChange={(event) => set('titleEn')(event.target.value)} disabled={disabled} maxLength={160} aria-label={labels.titleEn} />
        {hints.titleEn ? <AiFieldHint text={hints.titleEn.text} busy={hints.titleEn.busy} onClick={hints.titleEn.onClick} /> : null}
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.titleFr}
        <Input value={values.titleFr} onChange={(event) => set('titleFr')(event.target.value)} disabled={disabled} maxLength={160} aria-label={labels.titleFr} />
        {hints.titleFr ? <AiFieldHint text={hints.titleFr.text} busy={hints.titleFr.busy} onClick={hints.titleFr.onClick} /> : null}
      </label>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        <Switch checked={values.priceOnRequest} onCheckedChange={fields.setPriceOnRequest} label={labels.priceOnRequest} disabled={disabled} />
        {values.priceOnRequest ? null : <AmountInput value={values.price} onValueChange={set('price')} disabled={disabled} ariaLabel={labels.priceField} />}
        <FieldEvidence badges={badges} field="price" value={values.price} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {visible('area') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.area}
            <Input inputMode="decimal" value={values.area} onChange={(event) => set('area')(event.target.value)} disabled={disabled} aria-label={labels.area} />
            {inherited.area ? <span className="text-label text-muted-foreground">{inherited.area}</span> : null}
            <FieldEvidence badges={badges} field="area" value={values.area} />
          </label>
        ) : null}
        {visible('plotArea') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.plotArea}
            <Input inputMode="decimal" value={values.plotArea} onChange={(event) => set('plotArea')(event.target.value)} disabled={disabled} aria-label={labels.plotArea} />
            {inherited.plotArea ? <span className="text-label text-muted-foreground">{inherited.plotArea}</span> : null}
            <FieldEvidence badges={badges} field="plotArea" value={values.plotArea} />
          </label>
        ) : null}
        {visible('bedrooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.bedrooms}
            <Input inputMode="numeric" value={values.bedrooms} onChange={(event) => set('bedrooms')(event.target.value)} disabled={disabled} aria-label={labels.bedrooms} />
            {inherited.bedrooms ? <span className="text-label text-muted-foreground">{inherited.bedrooms}</span> : null}
            <FieldEvidence badges={badges} field="bedrooms" value={values.bedrooms} />
          </label>
        ) : null}
        {visible('bathrooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.bathrooms}
            <Input inputMode="numeric" value={values.bathrooms} onChange={(event) => set('bathrooms')(event.target.value)} disabled={disabled} aria-label={labels.bathrooms} />
            {inherited.bathrooms ? <span className="text-label text-muted-foreground">{inherited.bathrooms}</span> : null}
            <FieldEvidence badges={badges} field="bathrooms" value={values.bathrooms} />
          </label>
        ) : null}
        {visible('rooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.rooms}
            <Input inputMode="numeric" value={values.rooms} onChange={(event) => set('rooms')(event.target.value)} disabled={disabled} aria-label={labels.rooms} />
            {inherited.rooms ? <span className="text-label text-muted-foreground">{inherited.rooms}</span> : null}
            <FieldEvidence badges={badges} field="rooms" value={values.rooms} />
          </label>
        ) : null}
        {visible('documentType') ? (
          <div className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.documentType}
            <Select options={documentOptions} value={values.documentType} onValueChange={set('documentType')} placeholder={documentPlaceholder} ariaLabel={labels.documentType} disabled={disabled} />
            {inherited.documentType ? <span className="text-label text-muted-foreground">{inherited.documentType}</span> : null}
            <FieldEvidence badges={badges} field="documentType" value={values.documentType} />
          </div>
        ) : null}
      </div>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.descriptionEn}
        <Textarea rows={3} value={values.descriptionEn} onChange={(event) => set('descriptionEn')(event.target.value)} disabled={disabled} aria-label={labels.descriptionEn} />
        {hints.descriptionEn ? <AiFieldHint text={hints.descriptionEn.text} busy={hints.descriptionEn.busy} onClick={hints.descriptionEn.onClick} /> : null}
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.descriptionFr}
        <Textarea rows={3} value={values.descriptionFr} onChange={(event) => set('descriptionFr')(event.target.value)} disabled={disabled} aria-label={labels.descriptionFr} />
        {hints.descriptionFr ? <AiFieldHint text={hints.descriptionFr.text} busy={hints.descriptionFr.busy} onClick={hints.descriptionFr.onClick} /> : null}
      </label>
    </div>
  );
}
