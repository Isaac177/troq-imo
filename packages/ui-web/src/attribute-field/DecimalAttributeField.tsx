import { AmountInput } from '../form/AmountInput';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { useNumberField } from './useNumberField';

export const DecimalAttributeField = ({ definition, value, onChange, error, disabled, id }: ValueFieldProps<number | null>) => {
  const view = useNumberField({ definition, value, onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <AmountInput id={id} value={view.text} onValueChange={view.change} unit={view.unit} fractionDigits={view.fractionDigits} disabled={disabled} invalid={error !== undefined} ariaLabel={definition.label} />
    </AttributeFieldFrame>
  );
};
