import { useEffect, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { fetchSuggestions } from '@/services/search/suggest.api';
import type { ListingSuggestions, SuggestionGroup, SuggestionItem } from '@/types/search/suggest';
import { categorySlug } from '@/utils/layout/categories';
import { segmentFromCity } from '@/utils/posts/city';

const MIN_LENGTH = 2;

const toItems = (data: ListingSuggestions | null, city: string): SuggestionItem[] => {
  if (!data) return [];
  const segment = segmentFromCity(city);
  return [
    ...data.terms.map<SuggestionItem>((entry) => ({ id: `term-${entry.term}`, group: 'offers', label: entry.term, hint: String(entry.count), href: `/${segment}/posts?q=${encodeURIComponent(entry.term)}` })),
    ...data.regions.map<SuggestionItem>((region) => ({ id: `place-${region.id}`, group: 'places', label: region.label, hint: '', href: `/${segment}/posts?region=${encodeURIComponent(region.id)}` })),
    ...data.categories.map<SuggestionItem>((category) => ({ id: `type-${category.id}`, group: 'types', label: category.label, hint: String(category.listingCount), href: `/${segment}/${categorySlug(category.path)}` })),
  ];
};

export const useSearchSuggestions = (term: string, city: string) => {
  const router = useRouter();
  const { client } = useSession();
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const debounced = useDebouncedValue(term.trim(), 200);
  const [data, setData] = useState<ListingSuggestions | null>(null);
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

  const items = toItems(data, city);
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
