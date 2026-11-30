import { Input, PhoneField, Select, Textarea } from '@mungini/ui-web';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import type { FormHint } from '@/hooks/properties/useFormAssist';
import type { PropertyProfileFieldsView } from '@/hooks/properties/usePropertyProfileFields';

type Props = {
  profile: PropertyProfileFieldsView;
  labels: { contactPrivacy: string; guestContactPhone: string; guestContactEmail: string; invalidEmail: string; houseRulesEn: string; houseRulesFr: string; petsPolicy: string; smokingPolicy: string };
  petsOptions: { value: string; label: string }[];
  smokingOptions: { value: string; label: string }[];
  hints?: Record<string, FormHint | null>;
  showRules?: boolean;
};

export default function PropertyContactSection({ profile, labels, petsOptions, smokingOptions, hints, showRules = false }: Props) {
  const { values, set, emailValid } = profile;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-muted-foreground">{labels.contactPrivacy}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{labels.guestContactPhone}</span>
          <PhoneField value={values.guestContactPhone} onChange={set('guestContactPhone')} />
        </div>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.guestContactEmail}
          <Input type="email" value={values.guestContactEmail} onChange={(event) => set('guestContactEmail')(event.target.value)} aria-label={labels.guestContactEmail} invalid={!emailValid} />
          {!emailValid ? <span role="alert" className="text-label text-destructive">{labels.invalidEmail}</span> : null}
        </label>
      </div>
      {showRules ? <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PropertyCreateField label={labels.houseRulesEn} hint={hints?.houseRulesEn}>
          <Textarea rows={2} value={values.houseRulesEn} onChange={(event) => set('houseRulesEn')(event.target.value)} aria-label={labels.houseRulesEn} />
        </PropertyCreateField>
        <PropertyCreateField label={labels.houseRulesFr} hint={hints?.houseRulesFr}>
          <Textarea rows={2} value={values.houseRulesFr} onChange={(event) => set('houseRulesFr')(event.target.value)} aria-label={labels.houseRulesFr} />
        </PropertyCreateField>
      </div> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.petsPolicy}
          <Select options={petsOptions} value={values.petsPolicy} onValueChange={set('petsPolicy')} ariaLabel={labels.petsPolicy} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.smokingPolicy}
          <Select options={smokingOptions} value={values.smokingPolicy} onValueChange={set('smokingPolicy')} ariaLabel={labels.smokingPolicy} />
        </label>
      </div>
    </div>
  );
}
