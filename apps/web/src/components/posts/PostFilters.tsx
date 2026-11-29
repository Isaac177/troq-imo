'use client';

import { Input, Select } from '@mungini/ui-web';
import { usePostFilters } from '@/hooks/posts/usePostFilters';
import type { PublicProduct } from '@/services/guest/offers.server';

type Props = {
  city: string;
  cities: { code: string; name: string }[];
  product: PublicProduct | null;
  initial: { offerKind: string; propertyType: string; q: string; bedroomsMin: string };
};

export default function PostFilters(props: Props) {
  const view = usePostFilters(props);
  return (
    <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
      <Input className="col-span-2 md:col-span-1" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} />
      <Select options={view.cityOptions} value={view.city} onValueChange={view.chooseCity} ariaLabel={view.labels.city} />
      <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.chooseKind} ariaLabel={view.labels.kind} />
      <Select options={view.typeOptions} value={view.propertyType} onValueChange={view.chooseType} ariaLabel={view.labels.type} />
      <Select options={view.bedroomOptions} value={view.bedroomsMin} onValueChange={view.chooseBedrooms} ariaLabel={view.labels.bedrooms} />
    </div>
  );
}
