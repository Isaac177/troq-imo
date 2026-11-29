import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Input } from '@mungini/ui-web';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreateIdentity({ view }: Props) {
  const show = view.attempted;
  const error = (missing: boolean) => (show && missing ? view.labels.required : null);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PropertyCreateField label={view.labels.nameEn} required error={error(view.problems.nameEn)}>
          <Input value={view.nameEn} invalid={show && view.problems.nameEn} onChange={(event) => view.setNameEn(event.target.value)} aria-label={view.labels.nameEn} />
        </PropertyCreateField>
        <PropertyCreateField label={view.labels.nameFr} required error={error(view.problems.nameFr)}>
          <Input value={view.nameFr} invalid={show && view.problems.nameFr} onChange={(event) => view.setNameFr(event.target.value)} aria-label={view.labels.nameFr} />
        </PropertyCreateField>
      </div>
      <PropertyCreateField label={view.labels.address} required error={error(view.problems.addressLine)}>
        <Input value={view.addressLine} invalid={show && view.problems.addressLine} onChange={(event) => view.setAddressLine(event.target.value)} aria-label={view.labels.address} />
      </PropertyCreateField>
      <p className="text-label text-muted-foreground">{view.labels.timezone}: <span className={cn(textTones.place, 'text-body')}>{view.timezone || '-'}</span></p>
    </div>
  );
}
