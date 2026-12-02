import { Plus, Search, ShieldAlert } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import CitiesTable from '@/components/cities/CitiesTable';
import CityFormDialog from '@/components/cities/CityFormDialog';
import { useAdminCities } from '@/hooks/cities/useAdminCities';

export default function CitiesView() {
  const view = useAdminCities();
  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={<Button icon={<Plus />} collapseLabel aria-label={view.labels.newItem} title={view.labels.newItem} onClick={view.editor.openCreate}>{view.labels.newItem}</Button>}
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
            {view.forbidden ? <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} /> : <CitiesTable view={view} />}
          </FadeIn>
        </div>
      </Section>
      <CityFormDialog view={view} />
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
