import { Search, ShieldAlert, Trash2 } from 'lucide-react';
import { ConfirmDialog, EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import PurgeDialog from '@/components/trash/PurgeDialog';
import { useAdminTrash } from '@/hooks/trash/useAdminTrash';

export default function TrashView() {
  const view = useAdminTrash();
  const t = view.t;
  return (
    <>
      <Section title={t('title')} description={t('subtitle')}>
        {view.allowed ? (
          <div className="flex flex-col gap-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="w-full sm:w-[260px]">
                <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} leadingIcon={<Search />} />
              </div>
              <div className="w-full sm:w-[180px]"><Select options={view.kindOptions} value={view.kind} onValueChange={view.setKind} ariaLabel={t('columns.kind')} /></div>
            </div>
            <PagedTable
              rows={view.rows}
              columns={view.columns}
              getRowId={(row) => `${row.kind}-${row.id}`}
              page={view.page}
              pageSize={view.pageSize}
              total={view.total}
              onPageChange={view.setPage}
              ariaLabel={t('title')}
              loading={view.loading}
              error={view.error}
              rowActions={view.rowActions}
              emptyState={<EmptyState title={t('empty')} description={t('emptyHint')} icon={<Trash2 />} />}
            />
          </div>
        ) : (
          <EmptyState title={t('forbidden')} description={t('forbiddenHint')} icon={<ShieldAlert />} />
        )}
      </Section>
      <PurgeDialog flow={view.purge} t={t} />
      <ConfirmDialog
        open={view.restoring !== null}
        onOpenChange={(open) => (open ? undefined : view.cancelRestore())}
        title={t('restoreTitle')}
        description={view.restoreBody}
        confirmLabel={t('actions.restore')}
        loading={view.busy}
        onConfirm={() => void view.confirmRestore()}
      />
    </>
  );
}
