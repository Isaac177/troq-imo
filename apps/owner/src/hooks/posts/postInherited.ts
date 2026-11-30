import { formatNumber } from '@mungini/utils';
import type { PostFieldValues } from '@/hooks/posts/usePostFields';

export type InheritedSource = {
  areaSqm?: number | null;
  plotAreaSqm?: number | null;
  bedrooms?: number | null;
  bathrooms?: number | null;
  rooms?: number | null;
  documentType?: string | null;
};

export type InheritedKey = 'area' | 'plotArea' | 'bedrooms' | 'bathrooms' | 'rooms' | 'documentType';
export type InheritedHints = Partial<Record<InheritedKey, string>>;

const SOURCE: Array<[InheritedKey, keyof InheritedSource]> = [
  ['area', 'areaSqm'],
  ['plotArea', 'plotAreaSqm'],
  ['bedrooms', 'bedrooms'],
  ['bathrooms', 'bathrooms'],
  ['rooms', 'rooms'],
  ['documentType', 'documentType'],
];

export const inheritedHints = (
  values: PostFieldValues,
  source: InheritedSource,
  language: string,
  fromProperty: string,
  documentLabel: (code: string) => string,
): InheritedHints => {
  const hints: InheritedHints = {};
  for (const [key, field] of SOURCE) {
    const raw = source[field];
    if (values[key].trim() !== '' || raw === null || raw === undefined || raw === '') continue;
    const text = key === 'documentType' ? documentLabel(String(raw)) : formatNumber(raw, language);
    hints[key] = `${fromProperty}: ${text}`;
  }
  return hints;
};
