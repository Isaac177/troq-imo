import type { components } from '@mungini/api';

export type ListingSuggestions = components['schemas']['SuggestResponse'];

export type SuggestionItem = {
  id: string;
  group: 'offers' | 'places' | 'types';
  label: string;
  hint: string;
  href: string;
};

export type SuggestionGroup = { key: SuggestionItem['group']; title: string; items: SuggestionItem[] };
