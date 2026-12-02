import { AttributeFieldFrame } from './AttributeFieldFrame';
import { OptionChip } from './OptionChip';
import type { MultiChoiceFieldProps } from './attributeFieldTypes';
import { useMultiChoiceField } from './useMultiChoiceField';

export const MultiChoiceAttributeField = ({ definition, value, onChange, options, error, disabled }: MultiChoiceFieldProps) => {
  const view = useMultiChoiceField({ value, onChange });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'} grouped>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <OptionChip key={option.code} label={option.label} selected={view.isSelected(option.code)} onToggle={() => view.toggle(option.code)} disabled={disabled} />
        ))}
      </div>
    </AttributeFieldFrame>
  );
};
