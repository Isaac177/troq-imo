import type { AttributeDefinition, OptionItem, RangeValue } from '@mungini/types';

export type FieldCommonProps = {
  definition: AttributeDefinition;
  error?: string;
  disabled?: boolean;
};

export type ValueFieldProps<V> = FieldCommonProps & {
  value: V;
  onChange: (value: V) => void;
};

export type OptionLookupProps = {
  options: OptionItem[];
  selectedLabel?: string;
  search?: string;
  onSearchChange?: (search: string) => void;
  loading?: boolean;
};

export type ChoiceFieldProps = ValueFieldProps<string | null> & OptionLookupProps;

export type DependentChoiceFieldProps = ChoiceFieldProps & {
  parentLabel: string;
  parentSelected: boolean;
};

export type MultiChoiceFieldProps = ValueFieldProps<string[]> & { options: OptionItem[]; groupLabels?: Record<string, string> };

export type RangeFieldProps = ValueFieldProps<RangeValue | null>;

export type PickerOption = {
  value: string;
  label: string;
};
