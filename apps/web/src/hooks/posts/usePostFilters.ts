import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useDebouncedValue } from '@mungini/ui-web';
import { segmentFromCity } from '@/utils/posts/city';
import type { PublicProduct } from '@/services/guest/offers.server';

type Amenity = { code: string; name: string; groupCode: string; icon: string };
type Initial = { offerKind: string; propertyType: string; q: string; bedroomsMin: string; furnished: string; parkingMin: string; minPrice: string; maxPrice: string; amenities: string };

type Props = { city: string; cities: { code: string; name: string }[]; product: PublicProduct | null; amenities: Amenity[]; initial: Initial };

export const usePostFilters = ({ city, cities, product, amenities, initial }: Props) => {
  const router = useRouter();
  const { t, i18n } = useTranslation('guestPosts');
  const translate = t as unknown as (key: string) => string;
  const fr = i18n.language.startsWith('fr');
  const [offerKind, setOfferKind] = useState(initial.offerKind || 'all');
  const [propertyType, setPropertyType] = useState(initial.propertyType || 'all');
  const [bedroomsMin, setBedroomsMin] = useState(initial.bedroomsMin || 'all');
  const [furnished, setFurnished] = useState(initial.furnished || 'all');
  const [parkingMin, setParkingMin] = useState(initial.parkingMin || 'all');
  const [minPrice, setMinPrice] = useState(initial.minPrice);
  const [maxPrice, setMaxPrice] = useState(initial.maxPrice);
  const [selectedAmenities, setSelectedAmenities] = useState<string[]>(initial.amenities ? initial.amenities.split(',') : []);
  const [search, setSearch] = useState(initial.q);
  const q = useDebouncedValue(search, 400);

  const apply = (next: Partial<Initial> & { city?: string }) => {
    const params = new URLSearchParams();
    const values = {
      offerKind, propertyType, bedroomsMin, furnished, parkingMin, minPrice, maxPrice,
      amenities: selectedAmenities.join(','), q,
      ...next,
    };
    if (values.offerKind !== 'all') params.set('offerKind', values.offerKind);
    if (values.propertyType !== 'all') params.set('propertyType', values.propertyType);
    if (values.bedroomsMin !== 'all') params.set('bedroomsMin', values.bedroomsMin);
    if (values.furnished !== 'all') params.set('furnished', values.furnished);
    if (values.parkingMin !== 'all') params.set('parkingMin', values.parkingMin);
    if (values.minPrice.trim()) params.set('minPrice', values.minPrice.trim());
    if (values.maxPrice.trim()) params.set('maxPrice', values.maxPrice.trim());
    if (values.amenities) params.set('amenities', values.amenities);
    if (values.q.trim()) params.set('q', values.q.trim());
    const query = params.toString();
    router.push(`/${segmentFromCity(next.city ?? city)}/posts${query ? `?${query}` : ''}`);
  };

  useEffect(() => {
    if (q.trim() !== initial.q.trim()) apply({ q });
  }, [q]);

  const name = (item: { nameEn: string; nameFr: string }) => (fr ? item.nameFr || item.nameEn : item.nameEn || item.nameFr);
  const toggleAmenity = (code: string) => {
    const next = selectedAmenities.includes(code) ? selectedAmenities.filter((item) => item !== code) : [...selectedAmenities, code];
    setSelectedAmenities(next);
    apply({ amenities: next.join(',') });
  };

  return {
    city, search, setSearch, minPrice, setMinPrice, maxPrice, setMaxPrice, amenities,
    offerKind, propertyType, bedroomsMin, furnished, parkingMin, selectedAmenities,
    chooseCity: (value: string) => apply({ city: value }),
    chooseKind: (value: string) => { setOfferKind(value); apply({ offerKind: value }); },
    chooseType: (value: string) => { setPropertyType(value); apply({ propertyType: value }); },
    chooseBedrooms: (value: string) => { setBedroomsMin(value); apply({ bedroomsMin: value }); },
    chooseFurnished: (value: string) => { setFurnished(value); apply({ furnished: value }); },
    chooseParking: (value: string) => { setParkingMin(value); apply({ parkingMin: value }); },
    applyPrice: () => apply({ minPrice, maxPrice }),
    toggleAmenity,
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    kindOptions: [{ value: 'all', label: translate('anyKind') }, ...(product?.offerKinds ?? []).filter((kind) => kind.code !== 'rent_nightly').map((kind) => ({ value: kind.code, label: name(kind) }))],
    typeOptions: [{ value: 'all', label: translate('anyType') }, ...(product?.propertyTypes ?? []).map((type) => ({ value: type.code, label: name(type) }))],
    bedroomOptions: [{ value: 'all', label: translate('anyBedrooms') }, ...['1', '2', '3', '4', '5'].map((value) => ({ value, label: `${value}+` }))],
    furnishedOptions: [{ value: 'all', label: translate('anyFurnished') }, ...['UNFURNISHED', 'SEMI_FURNISHED', 'FURNISHED'].map((value) => ({ value, label: translate(`furnishedOptions.${value}`) }))],
    parkingOptions: [{ value: 'all', label: translate('anyParking') }, ...['1', '2', '3'].map((value) => ({ value, label: `${value}+` }))],
    labels: { search: translate('searchPlaceholder'), city: translate('city'), kind: translate('kind'), type: translate('propertyType'), bedrooms: translate('bedroomsMin'), furnished: translate('furnished'), parking: translate('parking'), minPrice: translate('minPrice'), maxPrice: translate('maxPrice'), amenities: translate('amenities'), applyPrice: translate('applyPrice') },
  };
};
