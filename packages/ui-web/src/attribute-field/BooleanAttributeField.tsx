import { Switch } from '../form/Switch';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';

export const BooleanAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<boolean>) => (
  <AttributeFieldFrame label={definition.label} help={definition.help} error={error} hideLabel>
    <Switch checked={value} onCheckedChange={onChange} label={definition.label} disabled={disabled} />
  </AttributeFieldFrame>
);
