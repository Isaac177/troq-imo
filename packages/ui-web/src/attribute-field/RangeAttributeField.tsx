import { AmountInput } from '../form/AmountInput';
import { AttributeFieldFrame } from './AttributeFieldFrame';
import type { RangeFieldProps } from './attributeFieldTypes';
import { useCatalogCopy } from './useCatalogCopy';
import { useRangeField } from './useRangeField';

export const RangeAttributeField = ({ definition, value, onChange, error, disabled, id }: RangeFieldProps) => {
  const copy = useCatalogCopy();
  const view = useRangeField({ definition, value, onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'} grouped>
      <div className="grid grid-cols-2 gap-2">
        <AmountInput id={id} value={view.min} onValueChange={view.setMin} unit={view.unit} placeholder={copy.from} ariaLabel={`${definition.label} ${copy.from}`} disabled={disabled} invalid={error !== undefined} />
        <AmountInput value={view.max} onValueChange={view.setMax} unit={view.unit} placeholder={copy.to} ariaLabel={`${definition.label} ${copy.to}`} disabled={disabled} invalid={error !== undefined} />
      </div>
    </AttributeFieldFrame>
  );
};
