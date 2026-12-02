import { Clock, Flag, Megaphone } from 'lucide-react';
import { EmptyState, Input, PagedTable, Section, Select, StatCard } from '@mungini/ui-web';
import PostBulkBar from '@/components/posts/PostBulkBar';
import PostBulkDialog from '@/components/posts/PostBulkDialog';
import PostSelectAll from '@/components/posts/PostSelectAll';
import { usePostBulk } from '@/hooks/posts/usePostBulk';
import { usePostQueue } from '@/hooks/posts/usePostQueue';
import { usePostSelection } from '@/hooks/posts/usePostSelection';

export default function PostsView() {
  const view = usePostQueue();
  const picks = usePostSelection(view.rows, view.total, view.query, view.status === 'PENDING');
  const bulk = usePostBulk({
    chosen: picks.chosen,
    onSettled: (succeeded) => {
      picks.remove(succeeded);
      view.reload();
    },
  });
  const t = view.labels.t;
  const formatted = view.labels.format(view.total);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section title={t('title')} description={t('subtitle')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard label={t('pendingCount')} value={view.pending} tone="attention" icon={<Clock />} className="border-0" />
          <StatCard label={t('liveCount')} value={view.live} tone="positive" icon={<Megaphone />} className="border-0" />
          <StatCard label={t('openReports')} value={view.openReports} tone="problem" icon={<Flag />} className="border-0" />
        </div>
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Input value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} />
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} />
          <Select options={view.kindOptions} value={view.listingType} onValueChange={view.setListingType} ariaLabel={t('kind')} />
        </div>
        {picks.canSelectAll ? <PostSelectAll label={t('bulkSelectAll', { total: formatted })} note={t('bulkSelectedPage')} busyLabel={t('bulkGathering')} busy={picks.gathering} onSelect={() => void picks.selectAllMatching()} /> : null}
        <PagedTable
          rows={view.rows}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={view.open}
          selection={picks.selection}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={t('title')}
          loading={view.loading}
          emptyState={<EmptyState title={t('empty')} />}
        />
        <PostBulkBar count={picks.count} onClear={picks.clear} onAction={bulk.open} labels={{ approve: t('bulkApprove'), changes: t('bulkRequestChanges'), reject: t('bulkReject') }} />
      </Section>
      <PostBulkDialog view={bulk} />
    </div>
  );
}
