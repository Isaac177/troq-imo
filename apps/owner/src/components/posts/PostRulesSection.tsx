import { Select, Textarea } from '@mungini/ui-web';
import type { PostStandaloneView } from '@/hooks/posts/usePostStandalone';
import type { usePostLocationLabels } from '@/hooks/posts/usePostLocationLabels';

type Props = { view: PostStandaloneView; labels: ReturnType<typeof usePostLocationLabels> };

export default function PostRulesSection({ view, labels }: Props) {
  const { values, set } = view.profile;
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.houseRulesEn}
          <Textarea rows={3} value={values.houseRulesEn} onChange={(event) => set('houseRulesEn')(event.target.value)} aria-label={labels.houseRulesEn} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.houseRulesFr}
          <Textarea rows={3} value={values.houseRulesFr} onChange={(event) => set('houseRulesFr')(event.target.value)} aria-label={labels.houseRulesFr} />
        </label>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.petsPolicy}
          <Select options={labels.pets} value={values.petsPolicy} onValueChange={set('petsPolicy')} ariaLabel={labels.petsPolicy} />
        </div>
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.smokingPolicy}
          <Select options={labels.smoking} value={values.smokingPolicy} onValueChange={set('smokingPolicy')} ariaLabel={labels.smokingPolicy} />
        </div>
      </div>
    </div>
  );
}
