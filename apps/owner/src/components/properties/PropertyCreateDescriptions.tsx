import { Textarea } from '@mungini/ui-web';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreateDescriptions({ view }: Props) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <PropertyCreateField label={view.labels.descriptionEn} hint={view.assist.hintFor('descriptionEn')}>
        <Textarea rows={4} value={view.descriptionEn} onChange={(event) => view.setDescriptionEn(event.target.value)} aria-label={view.labels.descriptionEn} />
      </PropertyCreateField>
      <PropertyCreateField label={view.labels.descriptionFr} hint={view.assist.hintFor('descriptionFr')}>
        <Textarea rows={4} value={view.descriptionFr} onChange={(event) => view.setDescriptionFr(event.target.value)} aria-label={view.labels.descriptionFr} />
      </PropertyCreateField>
    </div>
  );
}
