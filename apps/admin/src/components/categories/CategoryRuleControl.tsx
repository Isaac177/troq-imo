import { Checkbox, Input, Select } from '@mungini/ui-web';
import { useCategoryRuleLabels } from '@/hooks/categories/useCategoryRuleLabels';
import type { CategoryRulesEditor } from '@/hooks/categories/useCategoryRules';
import type { RuleChoiceName, RuleFieldConfig, RuleListName, RuleNumberName } from '@/types/categories/rules';

type Props = { field: RuleFieldConfig; editor: CategoryRulesEditor; disabled: boolean };

export default function CategoryRuleControl({ field, editor, disabled }: Props) {
  const labels = useCategoryRuleLabels();
  const label = labels.label(field.name);
  if (field.kind === 'list') {
    const name = field.name as RuleListName;
    return (
      <div className="grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2">
        {field.options.map((option) => (
          <Checkbox
            key={option}
            checked={editor.draft.values[name].includes(option)}
            onCheckedChange={(checked) => editor.toggleOption(name, option, checked)}
            label={labels.option(field.name, option)}
            disabled={disabled}
          />
        ))}
      </div>
    );
  }
  if (field.kind === 'number') {
    const name = field.name as RuleNumberName;
    return (
      <Input
        type="number"
        min={field.min}
        max={field.max}
        step={1}
        value={editor.draft.values[name]}
        onChange={(event) => editor.setValue(name, event.target.value)}
        aria-label={label}
        disabled={disabled}
        className="w-full sm:w-[140px]"
      />
    );
  }
  const name = field.name as RuleChoiceName;
  return (
    <div className="w-full sm:w-[240px]">
      <Select
        options={field.options.map((option) => ({ value: option, label: labels.option(field.name, option) }))}
        value={editor.draft.values[name]}
        onValueChange={(value) => editor.setValue(name, value)}
        ariaLabel={label}
        disabled={disabled}
      />
    </div>
  );
}
