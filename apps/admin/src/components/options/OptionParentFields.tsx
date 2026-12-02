import { SearchableSelect } from '@mungini/ui-web';
import { useOptionFormLabels } from '@/hooks/options/useOptionFormLabels';
import type { AdminOptionsView } from '@/hooks/options/useAdminOptions';

type Props = { view: AdminOptionsView };

export default function OptionParentFields({ view }: Props) {
  const editor = view.editor;
  const labels = useOptionFormLabels(editor.isEdit);
  const parents = view.parents;
  const draft = editor.draft;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('parentSet')}
        <SearchableSelect
          options={[labels.noParentOption, ...parents.sets]}
          value={draft.parentSet}
          onValueChange={editor.changeParentSet}
          placeholder={labels.f('parentSetPlaceholder')}
          searchPlaceholder={labels.f('parentSetSearch')}
          search={parents.setSearch}
          onSearchChange={parents.setSetSearch}
          selectedLabel={draft.parentSet === labels.noParentOption.value ? labels.noParentOption.label : draft.parentSet}
          ariaLabel={labels.f('parentSet')}
        />
      </label>
      {editor.hasParent ? (
        <label className="flex flex-col gap-1 text-label text-muted-foreground">
          {labels.f('parentOption')}
          <SearchableSelect
            options={parents.options}
            value={draft.parentCode}
            onValueChange={(value) => editor.patch({ parentCode: value })}
            placeholder={labels.f('parentOptionPlaceholder')}
            searchPlaceholder={labels.f('parentOptionSearch')}
            emptyLabel={labels.f('parentOptionEmpty')}
            search={parents.optionSearch}
            onSearchChange={parents.setOptionSearch}
            loading={parents.optionsLoading}
            selectedLabel={draft.parentCode}
            ariaLabel={labels.f('parentOption')}
          />
        </label>
      ) : null}
    </div>
  );
}
