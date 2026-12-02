import { Input, SearchableSelect, Select } from '@mungini/ui-web';
import { useDefinitionLabels } from '@/hooks/attributes/useDefinitionLabels';
import type { DefinitionEditor } from '@/hooks/attributes/useDefinitionEditor';
import type { useDefinitionOptions } from '@/hooks/attributes/useDefinitionOptions';
import { isChoiceType, isNumericType, isTextType } from '@/utils/attributes/definitionDraft';
import { UNITS } from '@/types/attributes/definitions';

type Props = { editor: DefinitionEditor; options: ReturnType<typeof useDefinitionOptions> };

export default function DefinitionTypeFields({ editor, options }: Props) {
  const labels = useDefinitionLabels();
  const draft = editor.draft;
  if (isNumericType(draft.valueType)) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground sm:col-span-2">
          {labels.f('unit')}
          <Select
            options={[{ value: 'none', label: labels.f('noUnit') }, ...UNITS.map((unit) => ({ value: unit, label: labels.unit(unit) }))]}
            value={draft.unit === '' ? 'none' : draft.unit}
            onValueChange={(value) => editor.patch({ unit: value === 'none' ? '' : value })}
            ariaLabel={labels.f('unit')}
          />
        </label>
        {(['min', 'max', 'step'] as const).map((name) => (
          <label key={name} className="flex flex-col gap-1 text-label text-muted-foreground">
            {labels.f(name)}
            <Input type="number" value={draft[name]} onChange={(event) => editor.patch({ [name]: event.target.value })} aria-label={labels.f(name)} />
          </label>
        ))}
      </div>
    );
  }
  if (isTextType(draft.valueType)) {
    return (
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('maxLength')}
          <Input type="number" min={1} step={1} value={draft.maxLength} onChange={(event) => editor.patch({ maxLength: event.target.value })} aria-label={labels.f('maxLength')} />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('pattern')}
          <Input value={draft.pattern} onChange={(event) => editor.patch({ pattern: event.target.value })} maxLength={200} aria-label={labels.f('pattern')} />
        </label>
      </div>
    );
  }
  if (isChoiceType(draft.valueType)) {
    return (
      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('optionSet')}
          <SearchableSelect
            options={options.optionSets}
            value={draft.optionSetKey}
            onValueChange={(value) => editor.patch({ optionSetKey: value })}
            placeholder={labels.f('optionSetPlaceholder')}
            searchPlaceholder={labels.f('optionSetSearch')}
            emptyLabel={labels.f('nothingFound')}
            selectedLabel={draft.optionSetKey || undefined}
            search={options.optionSetSearch}
            onSearchChange={options.setOptionSetSearch}
            ariaLabel={labels.f('optionSet')}
          />
        </label>
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('dependsOn')}
          <SearchableSelect
            options={[{ value: 'none', label: labels.f('noParent') }, ...options.parents.filter((item) => item.value !== draft.key)]}
            value={draft.dependsOnKey === '' ? 'none' : draft.dependsOnKey}
            onValueChange={(value) => editor.patch({ dependsOnKey: value === 'none' ? '' : value })}
            placeholder={labels.f('noParent')}
            searchPlaceholder={labels.f('parentSearch')}
            emptyLabel={labels.f('nothingFound')}
            selectedLabel={draft.dependsOnKey || labels.f('noParent')}
            search={options.parentSearch}
            onSearchChange={options.setParentSearch}
            ariaLabel={labels.f('dependsOn')}
          />
          <span className="text-label">{labels.f('dependsOnHelp')}</span>
        </label>
      </div>
    );
  }
  return null;
}
