import type { AttributeDefinition, FilterControls, OptionItem } from '@mungini/types';

export type FilterFieldProps = {
  definition: AttributeDefinition;
  controls: FilterControls;
  options?: OptionItem[];
  counts?: Record<string, number>;
};
