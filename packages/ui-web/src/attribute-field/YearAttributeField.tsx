import { Input } from '../form/Input';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { ValueFieldProps } from './attributeFieldTypes';
import { useYearField } from './useYearField';

export const YearAttributeField = ({ definition, value, onChange, error, disabled, id }: ValueFieldProps<number | null>) => {
  const view = useYearField({ value, onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'}>
      <Input id={id} inputMode="numeric" autoComplete="off" maxLength={4} value={view.text} onChange={view.change} disabled={disabled} invalid={error !== undefined} className="tabular-nums" />
    </AttributeFieldFrame>
  );
};
