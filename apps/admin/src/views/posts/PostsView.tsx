import { Clock, Flag, Megaphone } from 'lucide-react';
import { EmptyState, Input, PagedTable, Section, Select, StatCard } from '@mungini/ui-web';
import PostReviewDrawer from '@/components/posts/PostReviewDrawer';
import { usePostQueue } from '@/hooks/posts/usePostQueue';

export default function PostsView() {
  const view = usePostQueue();
  const t = view.labels.t;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section title={t('title')} description={t('subtitle')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard label={t('pendingCount')} value={view.pending} tone="attention" icon={<Clock />} />
          <StatCard label={t('liveCount')} value={view.live} tone="positive" icon={<Megaphone />} />
          <StatCard label={t('openReports')} value={view.openReports} tone="problem" icon={<Flag />} />
        </div>
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-muted-foreground">{view.notice}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Input value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} />
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} />
          <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.setOfferKind} ariaLabel={t('kind')} />
        </div>
        <PagedTable
          rows={view.rows}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={(row) => view.setSelected(row.id)}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={t('title')}
          loading={view.loading}
          emptyState={<EmptyState title={t('empty')} />}
        />
      </Section>
      <PostReviewDrawer offerId={view.selected} onClose={() => view.setSelected(null)} onChanged={view.onChanged} />
    </div>
  );
}
