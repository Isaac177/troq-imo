import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useDebouncedValue } from '@mungini/ui-web';
import { segmentFromCity } from '@/utils/posts/city';
import type { PublicProduct } from '@/services/guest/offers.server';

type Props = {
  city: string;
  cities: { code: string; name: string }[];
  product: PublicProduct | null;
  initial: { offerKind: string; propertyType: string; q: string; bedroomsMin: string };
};

export const usePostFilters = ({ city, cities, product, initial }: Props) => {
  const router = useRouter();
  const { t, i18n } = useTranslation('guestPosts');
  const translate = t as unknown as (key: string) => string;
  const fr = i18n.language.startsWith('fr');
  const [offerKind, setOfferKind] = useState(initial.offerKind || 'all');
  const [propertyType, setPropertyType] = useState(initial.propertyType || 'all');
  const [bedroomsMin, setBedroomsMin] = useState(initial.bedroomsMin || 'all');
  const [search, setSearch] = useState(initial.q);
  const q = useDebouncedValue(search, 400);

  const apply = (next: { city?: string; offerKind?: string; propertyType?: string; bedroomsMin?: string; q?: string }) => {
    const params = new URLSearchParams();
    const kind = next.offerKind ?? offerKind;
    const type = next.propertyType ?? propertyType;
    const bedrooms = next.bedroomsMin ?? bedroomsMin;
    const text = next.q ?? q;
    if (kind !== 'all') params.set('offerKind', kind);
    if (type !== 'all') params.set('propertyType', type);
    if (bedrooms !== 'all') params.set('bedroomsMin', bedrooms);
    if (text.trim()) params.set('q', text.trim());
    const query = params.toString();
    router.push(`/${segmentFromCity(next.city ?? city)}/posts${query ? `?${query}` : ''}`);
  };

  useEffect(() => {
    if (q.trim() !== initial.q.trim()) apply({ q });
  }, [q]);

  const name = (item: { nameEn: string; nameFr: string }) => (fr ? item.nameFr || item.nameEn : item.nameEn || item.nameFr);

  return {
    city, search, setSearch,
    offerKind, propertyType, bedroomsMin,
    chooseCity: (value: string) => apply({ city: value }),
    chooseKind: (value: string) => { setOfferKind(value); apply({ offerKind: value }); },
    chooseType: (value: string) => { setPropertyType(value); apply({ propertyType: value }); },
    chooseBedrooms: (value: string) => { setBedroomsMin(value); apply({ bedroomsMin: value }); },
    cityOptions: cities.map((item) => ({ value: item.code, label: item.name })),
    kindOptions: [{ value: 'all', label: translate('anyKind') }, ...(product?.offerKinds ?? []).filter((kind) => kind.code !== 'rent_nightly').map((kind) => ({ value: kind.code, label: name(kind) }))],
    typeOptions: [{ value: 'all', label: translate('anyType') }, ...(product?.propertyTypes ?? []).map((type) => ({ value: type.code, label: name(type) }))],
    bedroomOptions: [{ value: 'all', label: translate('anyBedrooms') }, ...['1', '2', '3', '4', '5'].map((value) => ({ value, label: `${value}+` }))],
    labels: { search: translate('searchPlaceholder'), city: translate('city'), kind: translate('kind'), type: translate('propertyType'), bedrooms: translate('bedroomsMin') },
  };
};
