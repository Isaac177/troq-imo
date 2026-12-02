import type { AttributeDefinition, AttributeValues, OptionItem, OptionSets } from '@mungini/types';
import { isEmptyValue } from './emptyValue';

export const sortOptions = (options: OptionItem[]): OptionItem[] => [...options].sort((a, b) => a.position - b.position || a.label.localeCompare(b.label));

export const optionsFor = (definition: AttributeDefinition, optionSets: OptionSets, values: AttributeValues): OptionItem[] => {
  if (!definition.optionSet) return [];
  const all = optionSets[definition.optionSet] ?? [];
  if (!definition.dependsOnKey) return sortOptions(all);
  const parent = values[definition.dependsOnKey];
  if (isEmptyValue(parent) || typeof parent !== 'string') return [];
  return sortOptions(all.filter((option) => option.parentCode === parent));
};

export const hasInlineOptions = (definition: AttributeDefinition, optionSets: OptionSets): boolean =>
  definition.optionSet !== null && optionSets[definition.optionSet] !== undefined;

export const findOption = (options: OptionItem[], code: string): OptionItem | undefined => options.find((option) => option.code === code);

export const optionLabel = (options: OptionItem[], code: string): string => findOption(options, code)?.label ?? code;
