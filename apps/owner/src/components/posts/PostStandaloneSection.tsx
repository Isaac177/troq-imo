import { Select } from '@mungini/ui-web';
import PropertyLocationSection from '@/components/properties/PropertyLocationSection';
import type { PostStandaloneView } from '@/hooks/posts/usePostStandalone';
import type { usePostLocationLabels } from '@/hooks/posts/usePostLocationLabels';

type Props = { view: PostStandaloneView; city: string; labels: ReturnType<typeof usePostLocationLabels>; hint: string };

export default function PostStandaloneSection({ view, city, labels, hint }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-label text-muted-foreground">{hint}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="flex flex-col gap-1 text-label text-muted-foreground">
          <span>{labels.propertyType}<span className="text-destructive" aria-hidden="true"> *</span></span>
          <Select options={view.typeOptions} value={view.propertyType} onValueChange={view.setPropertyType} ariaLabel={labels.propertyType} placeholder={labels.selectType} />
        </div>
      </div>
      <PropertyLocationSection profile={view.profile} city={city} labels={labels} />
    </div>
  );
}
