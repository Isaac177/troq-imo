'use client';

import { Button, Input, Select } from '@mungini/ui-web';
import { usePostFilters } from '@/hooks/posts/usePostFilters';
import type { PublicProduct } from '@/services/guest/offers.server';

type Props = {
  city: string;
  cities: { code: string; name: string }[];
  product: PublicProduct | null;
  amenities: { code: string; name: string; groupCode: string; icon: string }[];
  initial: { offerKind: string; propertyType: string; q: string; bedroomsMin: string; furnished: string; parkingMin: string; minPrice: string; maxPrice: string; amenities: string };
};

export default function PostFilters(props: Props) {
  const view = usePostFilters(props);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
        <Input className="col-span-2 md:col-span-1" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} />
        <Select options={view.cityOptions} value={view.city} onValueChange={view.chooseCity} ariaLabel={view.labels.city} />
        <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.chooseKind} ariaLabel={view.labels.kind} />
        <Select options={view.typeOptions} value={view.propertyType} onValueChange={view.chooseType} ariaLabel={view.labels.type} />
        <Select options={view.bedroomOptions} value={view.bedroomsMin} onValueChange={view.chooseBedrooms} ariaLabel={view.labels.bedrooms} />
        <Select options={view.furnishedOptions} value={view.furnished} onValueChange={view.chooseFurnished} ariaLabel={view.labels.furnished} />
        <Select options={view.parkingOptions} value={view.parkingMin} onValueChange={view.chooseParking} ariaLabel={view.labels.parking} />
        <Input inputMode="numeric" value={view.minPrice} onChange={(event) => view.setMinPrice(event.target.value)} placeholder={view.labels.minPrice} aria-label={view.labels.minPrice} />
        <Input inputMode="numeric" value={view.maxPrice} onChange={(event) => view.setMaxPrice(event.target.value)} placeholder={view.labels.maxPrice} aria-label={view.labels.maxPrice} />
        <Button type="button" variant="outline" onClick={view.applyPrice}>{view.labels.applyPrice}</Button>
      </div>
      <div className="flex flex-wrap gap-1">
        {view.amenities.map((amenity) => (
          <button key={amenity.code} type="button" role="checkbox" aria-checked={view.selectedAmenities.includes(amenity.code)} onClick={() => view.toggleAmenity(amenity.code)} className={view.selectedAmenities.includes(amenity.code) ? 'rounded-md bg-primary px-2 py-1 text-label text-primary-foreground' : 'rounded-md bg-muted px-2 py-1 text-label text-muted-foreground'}>
            {amenity.name}
          </button>
        ))}
      </div>
    </div>
  );
}
