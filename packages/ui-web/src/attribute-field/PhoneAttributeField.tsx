import { PhoneField } from '../phone/PhoneField';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { PhoneFieldExtras, ValueFieldProps } from './attributeFieldTypes';

export const PhoneAttributeField = ({ definition, value, onChange, error, disabled, id, detectCountry }: ValueFieldProps<string> & PhoneFieldExtras) => (
  <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'} grouped>
    <PhoneField id={id} value={value} onChange={onChange} detectCountry={detectCountry} disabled={disabled} invalid={error !== undefined} />
  </AttributeFieldFrame>
);
