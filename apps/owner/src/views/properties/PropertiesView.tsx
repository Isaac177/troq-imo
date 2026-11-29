import { Plus, Search } from 'lucide-react';
import { Button, EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import { usePropertyListNavigation } from '@/hooks/properties/usePropertyListNavigation';

export default function PropertiesView() {
  const view = usePropertyListNavigation();

  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            {view.owners.length > 1 ? (
              <div className="w-full sm:w-[180px]">
                <Select
                  options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))}
                  value={view.ownerId}
                  onValueChange={view.setOwnerId}
                  ariaLabel={view.labels.title}
                />
              </div>
            ) : null}
            <div className="w-full sm:w-[220px]">
              <Input
                type="search"
                value={view.search}
                onChange={(event) => view.setSearch(event.target.value)}
                placeholder={view.labels.search}
                aria-label={view.labels.search}
                leadingIcon={<Search />}
              />
            </div>
            <Button variant="primary" size="sm" icon={<Plus />} collapseLabel aria-label={view.labels.newProperty} title={view.labels.newProperty} disabled={!view.timezone} onClick={view.openCreatePage}>{view.labels.newProperty}</Button>
          </div>
        }
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <PagedTable
          rows={view.items}
          columns={view.columns}
          getRowId={(row) => row.id}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={view.labels.title}
          loading={view.loading}
          onRowClick={view.openProperty}
          emptyState={<EmptyState title={view.labels.empty} />}
        />
      </Section>
    </>
  );
}
