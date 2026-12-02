import { Button, Checkbox, Skeleton } from '@mungini/ui-web';
import { amenityIcon } from '@/hooks/amenities/amenityIcons';
import { useCategoryAmenities } from '@/hooks/categoryAmenities/useCategoryAmenities';

type Props = { categoryId: string };

export default function CategoryAmenitiesPanel({ categoryId }: Props) {
  const view = useCategoryAmenities(categoryId);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-title font-semibold">{view.labels.title}</h2>
          <p className="text-label text-muted-foreground">{view.labels.subtitle}</p>
        </div>
        <Button loading={view.saving} disabled={view.loading || !view.dirty} onClick={() => void view.save()}>{view.labels.save}</Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-label text-muted-foreground">
        <p>{view.labels.mode}</p>
        <div className="flex items-center gap-3">
          <span className="tabular-nums">{view.labels.selectedCount}</span>
          <Button variant="ghost" size="sm" disabled={view.selected.size === 0} onClick={view.clear}>{view.labels.clear}</Button>
        </div>
      </div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      {view.loading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {view.groups.map((group) => {
            const picked = group.amenities.filter((amenity) => view.selected.has(amenity.code)).length;
            const state = picked === 0 ? false : picked === group.amenities.length ? true : 'indeterminate';
            return (
              <div key={group.code} className="flex flex-col gap-2 py-3 first:pt-0">
                <div className="flex items-center gap-2">
                  <Checkbox checked={state} onCheckedChange={() => view.toggleGroup(group)} ariaLabel={`${view.labels.selectGroup} ${view.nameOf(group)}`} />
                  <p className="text-body font-medium">{view.nameOf(group)}</p>
                  <span className="text-label tabular-nums text-muted-foreground">{picked}/{group.amenities.length}</span>
                </div>
                <div className="grid grid-cols-1 gap-x-4 gap-y-1 ps-6 sm:grid-cols-2 lg:grid-cols-3">
                  {group.amenities.map((amenity) => {
                    const Icon = amenityIcon(amenity.icon);
                    return (
                      <div key={amenity.code} className="flex min-w-0 items-center gap-2 py-1">
                        <Checkbox checked={view.selected.has(amenity.code)} onCheckedChange={() => view.toggle(amenity.code)} ariaLabel={view.nameOf(amenity)} />
                        <Icon className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                        <span className="truncate text-body">{view.nameOf(amenity)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
