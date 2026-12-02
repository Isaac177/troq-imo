import { SearchableSelect, Select } from '@mungini/ui-web';
import { useRegionFormLabels } from '@/hooks/regions/useRegionFormLabels';
import type { AdminRegionsView } from '@/hooks/regions/useAdminRegions';

type Props = { view: AdminRegionsView };

export default function RegionPlaceFields({ view }: Props) {
  const editor = view.editor;
  const labels = useRegionFormLabels(editor.isEdit);
  const draft = editor.draft;
  if (editor.isEdit) {
    return <p className="text-label text-muted-foreground">{labels.f('placeLocked')}</p>;
  }
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('city')}
        <Select options={view.cityOptions} value={draft.cityCode} onValueChange={editor.changeCity} placeholder={labels.f('cityPlaceholder')} ariaLabel={labels.f('city')} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground">
        {labels.f('level')}
        <Select options={view.levelOptions} value={draft.level} onValueChange={editor.changeLevel} ariaLabel={labels.f('level')} />
      </label>
      <label className="flex flex-col gap-1 text-label text-muted-foreground sm:col-span-2">
        {labels.f('parent')}
        <SearchableSelect
          options={view.parents.options}
          value={draft.parentId}
          onValueChange={(value) => editor.patch({ parentId: value })}
          placeholder={labels.f('parentPlaceholder')}
          searchPlaceholder={labels.f('parentSearch')}
          emptyLabel={labels.f('parentEmpty')}
          search={view.parents.search}
          onSearchChange={view.parents.setSearch}
          loading={view.parents.loading}
          ariaLabel={labels.f('parent')}
        />
        <span className="text-label">{labels.f(draft.level === 'COMMUNE' ? 'parentHelpCommune' : 'parentHelpNeighborhood')}</span>
      </label>
    </div>
  );
}
