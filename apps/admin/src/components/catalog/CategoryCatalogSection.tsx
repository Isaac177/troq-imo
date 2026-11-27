import { Plus, Search, ShieldAlert, X } from 'lucide-react';
import { Button, EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import CategoryEditorDialog from './CategoryEditorDialog';
import { useCategoryCatalog } from '@/hooks/catalog/useCategoryCatalog';
import { useCategoryEditor } from '@/hooks/catalog/useCategoryEditor';

type Props = { timezone: string; onCatalogChanged: () => void };

export default function CategoryCatalogSection({ timezone, onCatalogChanged }: Props) {
  const view = useCategoryCatalog(timezone, onCatalogChanged);
  const editor = useCategoryEditor(view.afterSave);

  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <Button icon={<Plus />} collapseLabel aria-label={view.labels.newCategory} title={view.labels.newCategory} onClick={editor.openCreate}>
            {view.labels.newCategory}
          </Button>
        }
      >
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
          <div className="flex w-full items-center gap-2 md:w-80">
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
          <div className="w-full sm:w-[180px]">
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
            getRowId={(row) => row.code}
            page={view.page}
            pageSize={view.pageSize}
            total={view.total}
            onPageChange={view.setPage}
            ariaLabel={view.labels.title}
            loading={view.loading}
            error={view.error}
            onRowClick={editor.openEdit}
            emptyState={<EmptyState title={view.labels.empty} description={view.labels.emptyHint} />}
          />
        )}
      </Section>
      <CategoryEditorDialog view={editor} />
    </>
  );
}
