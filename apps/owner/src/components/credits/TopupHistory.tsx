import { EmptyState, PagedTable } from '@mungini/ui-web';
import type { TopupPanelView } from '@/hooks/credits/useTopupPanel';

type Props = { panel: TopupPanelView };

export default function TopupHistory({ panel }: Props) {
  const history = panel.history;

  return (
    <div className="flex flex-col gap-2">
      {history.error ? <p role="alert" className="text-label text-destructive">{history.error}</p> : null}
      <PagedTable
        rows={history.rows}
        columns={history.columns}
        getRowId={(row) => row.id}
        page={history.page}
        pageSize={history.pageSize}
        total={history.total}
        onPageChange={history.setPage}
        ariaLabel={history.t('topup.historyTitle')}
        loading={history.loading}
        emptyState={<EmptyState title={history.t('topup.historyEmpty')} />}
      />
    </div>
  );
}
