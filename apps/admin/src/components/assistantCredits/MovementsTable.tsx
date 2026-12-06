import { EmptyState, PagedTable, Select } from '@mungini/ui-web';
import type { CreditMovementsView } from '@/hooks/assistantCredits/useCreditMovements';

type Props = { view: CreditMovementsView };

export default function MovementsTable({ view }: Props) {
  return (
    <div className="flex flex-col gap-3">
      <div className="w-full sm:w-[200px]"><Select options={view.kindOptions} value={view.kind} onValueChange={view.setKind} ariaLabel={view.t('movement')} /></div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
      <PagedTable
        rows={view.rows}
        columns={view.columns}
        getRowId={(row) => row.id}
        onRowClick={view.open}
        page={view.page}
        pageSize={view.pageSize}
        total={view.total}
        onPageChange={view.setPage}
        ariaLabel={view.t('tabMovements')}
        loading={view.loading}
        emptyState={<EmptyState title={view.t('emptyMovements')} />}
      />
    </div>
  );
}
