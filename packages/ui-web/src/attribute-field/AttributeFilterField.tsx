import { BooleanFilterField } from './BooleanFilterField';
import { EqualsFilterField } from './EqualsFilterField';
import { MultiFilterField } from './MultiFilterField';
import { RangeFilterField } from './RangeFilterField';
import type { FilterFieldProps } from './filterFieldTypes';

export const AttributeFilterField = (props: FilterFieldProps) => {
  switch (props.definition.filterable) {
    case 'EQUALS':
      return <EqualsFilterField {...props} />;
    case 'MULTI':
      return <MultiFilterField {...props} />;
    case 'RANGE':
      return <RangeFilterField {...props} />;
    case 'BOOLEAN':
      return <BooleanFilterField {...props} />;
    default:
      return null;
  }
};
