import { Plus, Search, ShieldAlert, X } from 'lucide-react';
import { Button, EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import TemplateEditorDialog from './TemplateEditorDialog';
import { useAdminTemplateEditor } from '@/hooks/catalog/useAdminTemplateEditor';
import type { AdminCatalogView } from '@/hooks/catalog/useAdminCatalog';
import type { CatalogTemplate } from '@/types/catalog/catalog';
import { useCatalogTemplates } from '@/hooks/catalog/useCatalogTemplates';

type Props = { catalog: AdminCatalogView };

export default function TemplateCatalogSection({ catalog }: Props) {
  const view = useCatalogTemplates({
    timezone: catalog.timezone,
    ownerNameOf: catalog.ownerNameOf,
    categoryNameOf: catalog.categoryNameOf,
    ownerFilterOptions: catalog.ownerFilterOptions,
    categoryFilterOptions: catalog.categoryFilterOptions,
  });
  const editor = useAdminTemplateEditor({
    ownerChoices: catalog.ownerChoices,
    categories: catalog.categories,
    ownerNameOf: catalog.ownerNameOf,
    french: catalog.french,
    onSaved: view.afterSave,
  });

  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <Button icon={<Plus />} collapseLabel aria-label={view.labels.newTemplate} title={view.labels.newTemplate} onClick={editor.openCreate}>
            {view.labels.newTemplate}
          </Button>
        }
      >
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex w-full items-center gap-2 lg:w-80">
            <Input
              type="search"
              value={view.search}
              onChange={(event) => view.setSearch(event.target.value)}
              placeholder={view.labels.search}
              aria-label={view.labels.search}
              leadingIcon={<Search />}
            />
            {view.hasFilters ? (
              <Button size="icon" variant="ghost" aria-label={view.labels.clearFilters} title={view.labels.clearFilters} onClick={view.clearFilters}>
                <X />
              </Button>
            ) : null}
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            <Select options={view.ownerFilterOptions} value={view.ownerId} onValueChange={view.setOwner} ariaLabel={view.labels.owner} />
            <Select options={view.categoryFilterOptions} value={view.categoryCode} onValueChange={view.setCategory} ariaLabel={view.labels.category} />
            <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={view.labels.status} />
          </div>
        </div>
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        {view.forbidden ? (
          <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
        ) : (
          <PagedTable
            rows={view.rows}
            columns={view.columns}
            getRowId={(row) => row.id}
            page={view.page}
            pageSize={view.pageSize}
            total={view.total}
            onPageChange={view.setPage}
            ariaLabel={view.labels.title}
            loading={view.loading}
            error={view.error}
            onRowClick={(row: CatalogTemplate) => editor.openEdit(row)}
            emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
          />
        )}
      </Section>
      <TemplateEditorDialog view={editor} onMediaChanged={view.reload} />
    </>
  );
}
