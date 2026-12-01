import { useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import type { FilterOption } from '@/types/filters/filters';

const VISIBLE = 6;

export const useFacetChecks = (options: FilterOption[]) => {
  const { i18n } = useTranslation();
  const t = i18n.getFixedT(i18n.language, 'guestFilters') as unknown as (key: string) => string;
  const [expanded, setExpanded] = useState(false);
  const pinned = options.filter((option) => option.selected && options.indexOf(option) >= VISIBLE);
  const visible = expanded ? options : [...options.slice(0, VISIBLE), ...pinned];

  return {
    visible,
    canExpand: options.length > VISIBLE,
    expanded,
    toggle: () => setExpanded((current) => !current),
    labels: { more: t('showMore'), less: t('showLess') },
  };
};
