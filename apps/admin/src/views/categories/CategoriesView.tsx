import { Search, ShieldAlert } from 'lucide-react';
import { ConfirmDialog, EmptyState, FadeIn, Input, Section, Select } from '@mungini/ui-web';
import CategoriesTable from '@/components/categories/CategoriesTable';
import CategoryCitiesDialog from '@/components/categories/CategoryCitiesDialog';
import CategoryFormDialog from '@/components/categories/CategoryFormDialog';
import { useAdminCategories } from '@/hooks/categories/useAdminCategories';

export default function CategoriesView() {
  const view = useAdminCategories();
  return (
    <>
      <Section title={view.labels.title} description={view.labels.subtitle}>
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="w-full sm:w-[260px]">
              <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
            </div>
            <div className="w-full sm:w-[170px]">
              <Select options={view.statusOptions} value={view.status} onValueChange={view.changeStatus} ariaLabel={view.labels.status} />
            </div>
          </div>
          <p className="text-label text-muted-foreground">{view.labels.rootHint}</p>
          <FadeIn swapKey={`${view.flat}-${view.page}`}>
            {view.forbidden ? (
              <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
            ) : (
              <CategoriesTable view={view} />
            )}
          </FadeIn>
        </div>
      </Section>
      <CategoryFormDialog editor={view.editor} />
      <CategoryCitiesDialog editor={view.cities} />
      <ConfirmDialog
        open={view.actions.retiring !== null}
        onOpenChange={(open) => (open ? undefined : view.actions.cancelRetire())}
        title={view.labels.retireTitle}
        description={view.labels.retireBody}
        confirmLabel={view.labels.retireConfirm}
        destructive
        loading={view.actions.busy}
        onConfirm={() => void view.actions.confirmRetire()}
      />
    </>
  );
}
