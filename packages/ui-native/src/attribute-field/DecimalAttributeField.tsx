import { AmountTextInput } from './AmountTextInput';
import { FieldFrame } from './FieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { useNumberField } from './useNumberField';

export const DecimalAttributeField = ({ definition, value, onChange, error, disabled }: ValueFieldProps<number | null>) => {
  const view = useNumberField({ definition, value, onChange });
  return (
    <FieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <AmountTextInput raw={view.raw} onRaw={view.change} fractionDigits={view.fractionDigits} unit={view.unit} accessibilityLabel={definition.label} disabled={disabled} invalid={error !== undefined} />
    </FieldFrame>
  );
};
