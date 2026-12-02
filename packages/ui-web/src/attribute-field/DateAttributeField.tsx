import { DatePicker } from '../date/DatePicker';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';

export const DateAttributeField = ({ definition, value, onChange, error, disabled, id }: ValueFieldProps<string | null>) => (
  <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
    <DatePicker id={id} value={value} onChange={onChange} clearable={definition.required === 'NEVER'} ariaLabel={definition.label} disabled={disabled} invalid={error !== undefined} />
  </AttributeFieldFrame>
);
