import { Link } from 'react-router-dom';
import { Button, SearchableSelect } from '@mungini/ui-web';
import type { usePostCreate } from '@/hooks/posts/usePostCreate';

type Props = { view: ReturnType<typeof usePostCreate>; locked: boolean; labels: { property: string; propertyPlaceholder: string; propertySearch: string; propertyEmpty: string; addProperty: string; inheritedNote: string }; summary: string };

export default function PostPropertySection({ view, locked, labels, summary }: Props) {
  return (
    <div className="flex flex-col gap-1 text-label text-muted-foreground">
      {labels.property}
      <SearchableSelect
        options={view.propertyOptions}
        value={view.propertyId}
        onValueChange={view.choose}
        placeholder={labels.propertyPlaceholder}
        searchPlaceholder={labels.propertySearch}
        emptyLabel={labels.propertyEmpty}
        search={view.search}
        onSearchChange={view.setSearch}
        loading={view.propertyLoading}
        ariaLabel={labels.property}
        disabled={locked}
      />
      {summary ? <p className="text-label text-foreground">{summary}</p> : null}
      {view.hasProperty ? <p>{labels.inheritedNote}</p> : null}
      {locked ? null : <Button asChild variant="link" size="sm" className="self-start"><Link to="/properties/new">{labels.addProperty}</Link></Button>}
    </div>
  );
}
