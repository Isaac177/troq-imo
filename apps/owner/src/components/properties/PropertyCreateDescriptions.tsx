import { Textarea } from '@mungini/ui-web';
import AiRefineBox from '@/components/properties/AiRefineBox';
import PropertyCreateField from '@/components/properties/PropertyCreateField';
import type { PropertyCreateView } from '@/hooks/properties/usePropertyCreate';

type Props = { view: PropertyCreateView };

export default function PropertyCreateDescriptions({ view }: Props) {
  const descriptions = view.assist.refineBox('description');
  const rules = view.assist.refineBox('rules');
  const refine = view.refineLabels;
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PropertyCreateField label={view.labels.descriptionEn} hint={view.assist.hintFor('descriptionEn')}>
          <Textarea rows={6} value={view.descriptionEn} onChange={(event) => view.setDescriptionEn(event.target.value)} aria-label={view.labels.descriptionEn} />
        </PropertyCreateField>
        <PropertyCreateField label={view.labels.descriptionFr} hint={view.assist.hintFor('descriptionFr')}>
          <Textarea rows={6} value={view.descriptionFr} onChange={(event) => view.setDescriptionFr(event.target.value)} aria-label={view.labels.descriptionFr} />
        </PropertyCreateField>
      </div>
      {descriptions.visible ? <AiRefineBox label={refine.label} placeholder={refine.placeholder} submitLabel={refine.submitLabel} value={descriptions.instruction} busy={descriptions.busy} onChange={descriptions.setInstruction} onSubmit={descriptions.submit} /> : null}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <PropertyCreateField label={view.labels.houseRulesEn} hint={view.assist.hintFor('houseRulesEn')}>
          <Textarea rows={3} value={view.profile.values.houseRulesEn} onChange={(event) => view.profile.set('houseRulesEn')(event.target.value)} aria-label={view.labels.houseRulesEn} />
        </PropertyCreateField>
        <PropertyCreateField label={view.labels.houseRulesFr} hint={view.assist.hintFor('houseRulesFr')}>
          <Textarea rows={3} value={view.profile.values.houseRulesFr} onChange={(event) => view.profile.set('houseRulesFr')(event.target.value)} aria-label={view.labels.houseRulesFr} />
        </PropertyCreateField>
      </div>
      {rules.visible ? <AiRefineBox label={refine.label} placeholder={refine.placeholder} submitLabel={refine.submitLabel} value={rules.instruction} busy={rules.busy} onChange={rules.setInstruction} onSubmit={rules.submit} /> : null}
    </div>
  );
}
