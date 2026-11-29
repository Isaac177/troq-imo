import { AmountInput, Input, Textarea } from '@mungini/ui-web';
import type { PostFieldsView } from '@/hooks/posts/usePostFields';

type Props = {
  fields: PostFieldsView;
  visible: (field: string) => boolean;
  labels: Record<string, string>;
  disabled?: boolean;
};

export default function PostFields({ fields, visible, labels, disabled }: Props) {
  const { values, set } = fields;
  return (
    <div className="flex flex-col gap-3">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.titleEn}
        <Input value={values.titleEn} onChange={(event) => set('titleEn')(event.target.value)} disabled={disabled} maxLength={160} aria-label={labels.titleEn} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.titleFr}
        <Input value={values.titleFr} onChange={(event) => set('titleFr')(event.target.value)} disabled={disabled} maxLength={160} aria-label={labels.titleFr} />
      </label>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.priceField}
        <AmountInput value={values.price} onValueChange={set('price')} disabled={disabled} ariaLabel={labels.priceField} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        {visible('area') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.area}
            <Input inputMode="decimal" value={values.area} onChange={(event) => set('area')(event.target.value)} disabled={disabled} aria-label={labels.area} />
          </label>
        ) : null}
        {visible('plotArea') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.plotArea}
            <Input inputMode="decimal" value={values.plotArea} onChange={(event) => set('plotArea')(event.target.value)} disabled={disabled} aria-label={labels.plotArea} />
          </label>
        ) : null}
        {visible('bedrooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.bedrooms}
            <Input inputMode="numeric" value={values.bedrooms} onChange={(event) => set('bedrooms')(event.target.value)} disabled={disabled} aria-label={labels.bedrooms} />
          </label>
        ) : null}
        {visible('bathrooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.bathrooms}
            <Input inputMode="numeric" value={values.bathrooms} onChange={(event) => set('bathrooms')(event.target.value)} disabled={disabled} aria-label={labels.bathrooms} />
          </label>
        ) : null}
        {visible('rooms') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.rooms}
            <Input inputMode="numeric" value={values.rooms} onChange={(event) => set('rooms')(event.target.value)} disabled={disabled} aria-label={labels.rooms} />
          </label>
        ) : null}
        {visible('documentType') ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.documentType}
            <Input value={values.documentType} onChange={(event) => set('documentType')(event.target.value)} disabled={disabled} maxLength={40} aria-label={labels.documentType} />
          </label>
        ) : null}
      </div>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.descriptionEn}
        <Textarea rows={3} value={values.descriptionEn} onChange={(event) => set('descriptionEn')(event.target.value)} disabled={disabled} aria-label={labels.descriptionEn} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.descriptionFr}
        <Textarea rows={3} value={values.descriptionFr} onChange={(event) => set('descriptionFr')(event.target.value)} disabled={disabled} aria-label={labels.descriptionFr} />
      </label>
    </div>
  );
}
