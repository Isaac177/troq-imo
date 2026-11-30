import { Select } from '@mungini/ui-web';
import type { PostStandaloneView } from '@/hooks/posts/usePostStandalone';
import type { usePostLocationLabels } from '@/hooks/posts/usePostLocationLabels';

type Props = { view: PostStandaloneView; labels: ReturnType<typeof usePostLocationLabels> };

export default function PostRulesSection({ view, labels }: Props) {
  const { values, set } = view.profile;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.petsPolicy}
        <Select options={labels.pets} value={values.petsPolicy} onValueChange={set('petsPolicy')} ariaLabel={labels.petsPolicy} />
      </div>
      <div className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.smokingPolicy}
        <Select options={labels.smoking} value={values.smokingPolicy} onValueChange={set('smokingPolicy')} ariaLabel={labels.smokingPolicy} />
      </div>
    </div>
  );
}
