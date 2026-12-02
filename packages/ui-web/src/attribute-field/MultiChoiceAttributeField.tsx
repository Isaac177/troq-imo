import { AttributeFieldFrame } from './AttributeFieldFrame';
import { OptionChip } from './OptionChip';
import type { MultiChoiceFieldProps } from './attributeFieldTypes';
import { useMultiChoiceField } from './useMultiChoiceField';

export const MultiChoiceAttributeField = ({ definition, value, onChange, options, groupLabels, error, disabled }: MultiChoiceFieldProps) => {
  const view = useMultiChoiceField({ value, onChange, options, groupLabels });
  return (
    <AttributeFieldFrame label={definition.label} help={definition.help} error={error} required={definition.required !== 'NEVER'} grouped>
      <div className="flex flex-col gap-3">
        {view.sections.map((section) => (
          <div key={section.key} className="flex flex-col gap-1.5">
            {section.label ? <p className="text-label font-medium text-muted-foreground">{section.label}</p> : null}
            <div className="flex flex-wrap gap-1.5">
              {section.items.map((item) => (
                <OptionChip key={item.code} label={item.label} icon={item.icon} selected={view.isSelected(item.code)} onToggle={() => view.toggle(item.code)} disabled={disabled} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </AttributeFieldFrame>
  );
};
