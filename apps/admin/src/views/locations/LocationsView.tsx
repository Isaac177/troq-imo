import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import CityFormDialog from '@/components/cities/CityFormDialog';
import LocationsTable from '@/components/locations/LocationsTable';
import RegionFormDialog from '@/components/regions/RegionFormDialog';
import { useAdminLocations } from '@/hooks/locations/useAdminLocations';

export default function LocationsView() {
  const view = useAdminLocations();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={<Button icon={<Plus />} collapseLabel aria-label={view.labels.newCity} title={view.labels.newCity} onClick={view.cityEditor.openCreate}>{view.labels.newCity}</Button>}
      >
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[160px]">
              <Select options={view.stateOptions} value={view.active || 'all'} onValueChange={(value) => view.changeActive(value === 'all' ? '' : value)} ariaLabel={view.labels.status} />
            </div>
          </div>
          <FadeIn swapKey={String(view.page)}>
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <LocationsTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <CityFormDialog view={{ editor: view.cityEditor }} />
      <RegionFormDialog view={view.regionForm} />
      <ConfirmDialog
        open={view.deactivating !== null}
        onOpenChange={(open) => (open ? undefined : view.cancelDeactivate())}
        title={view.labels.deactivateTitle}
        description={view.labels.deactivateBody}
        confirmLabel={view.labels.deactivateConfirm}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmDeactivate()}
      />
    </>
  );
}
