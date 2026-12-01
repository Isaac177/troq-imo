import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { fetchSuggestions } from '@/services/search/suggest.api';
import type { OfferSuggestions, SuggestionGroup, SuggestionItem } from '@/types/search/suggest';
import { categorySlug } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';
import { pick } from '@/utils/posts/format';
import { postSlug } from '@/utils/posts/slug';

const MIN_LENGTH = 2;

const toItems = (data: OfferSuggestions | null, city: string, language: string): SuggestionItem[] => {
  if (!data) return [];
  const segment = segmentFromCity(city);
  return [
    ...data.offers.map<SuggestionItem>((offer) => {
      const label = pick(language, offer.titleFr, offer.titleEn);
      return { id: `offer-${offer.id}`, group: 'offers', label, hint: offer.neighborhood, href: `/${segment}/posts/${postSlug(offer.titleEn || offer.titleFr, offer.id)}` };
    }),
    ...data.neighborhoods.map<SuggestionItem>((place) => ({ id: `place-${place.value}`, group: 'places', label: place.value, hint: String(place.count), href: `/${segment}/posts?neighborhood=${encodeURIComponent(place.value)}` })),
    ...data.propertyTypes.map<SuggestionItem>((type) => ({ id: `type-${type.code}`, group: 'types', label: pick(language, type.nameFr, type.nameEn), hint: String(type.count), href: `/${segment}/${categorySlug(type.code)}` })),
  ];
};

export const useSearchSuggestions = (term: string, city: string) => {
  const router = useRouter();
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const debounced = useDebouncedValue(term.trim(), 200);
  const [data, setData] = useState<OfferSuggestions | null>(null);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);

  useEffect(() => {
    if (debounced.length < MIN_LENGTH) {
      setData(null);
      return;
    }
    let live = true;
    void fetchSuggestions(client, debounced)
      .then((result) => {
        if (live) setData(result);
      })
      .catch(() => {
        if (live) setData(null);
      });
    return () => {
      live = false;
    };
  }, [client, debounced, city]);

  useEffect(() => {
    setActive(-1);
  }, [data]);

  const items = toItems(data, city, i18n.language);
  const titles: Record<SuggestionItem['group'], string> = { offers: t('suggestOffers'), places: t('suggestPlaces'), types: t('suggestTypes') };
  const groups: SuggestionGroup[] = (['offers', 'places', 'types'] as const)
    .map((key) => ({ key, title: titles[key], items: items.filter((item) => item.group === key) }))
    .filter((group) => group.items.length > 0);
  const open = focused && term.trim().length >= MIN_LENGTH && items.length > 0;

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!open) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (current + 1) % items.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (current <= 0 ? items.length - 1 : current - 1));
    } else if (event.key === 'Escape') {
      setFocused(false);
    } else if (event.key === 'Enter' && active >= 0 && items[active]) {
      event.preventDefault();
      setFocused(false);
      router.push(items[active].href);
    }
  };

  return {
    groups,
    open,
    active: active >= 0 ? items[active]?.id : undefined,
    onKeyDown,
    onFocus: () => setFocused(true),
    close: () => setFocused(false),
  };
};
