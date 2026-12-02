import { Input } from '../form/Input';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';

export const TextAttributeField = ({ definition, value, onChange, error, disabled, id }: ValueFieldProps<string>) => (
  <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
    <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} maxLength={definition.maxLength ?? undefined} disabled={disabled} invalid={error !== undefined} />
  </AttributeFieldFrame>
);
