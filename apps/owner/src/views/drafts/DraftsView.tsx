import { FilePen, Plus } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, Pagination, Section, Skeleton, UnderlineTabs } from '@mungini/ui-web';
import DraftRow from '@/components/drafts/DraftRow';
import { useDrafts } from '@/hooks/drafts/useDrafts';

export default function DraftsView() {
  const view = useDrafts();
  const labels = view.labels;

  return (
    <>
      <Section
        title={labels.title}
        description={labels.subtitle}
        actions={<Button variant="primary" size="sm" icon={<Plus />} collapseLabel aria-label={labels.newProperty} title={labels.newProperty} onClick={view.create}>{labels.newProperty}</Button>}
      >
        <UnderlineTabs items={view.tabs} value={view.tab} onChange={view.chooseTab} ariaLabel={labels.tabsAria} className="px-3 md:px-4" />
        {view.error ? <p role="alert" className="px-3 pt-3 text-label text-destructive md:px-4">{view.error}</p> : null}
        {view.notice ? <p role="status" className="px-3 pt-3 text-label text-muted-foreground md:px-4">{view.notice}</p> : null}
        {view.loading && view.rows.length === 0 ? (
          <ul className="divide-y divide-border">
            {[0, 1, 2].map((index) => (
              <li key={index} className="flex items-center gap-3 px-3 py-3 md:px-4">
                <Skeleton className="size-14 rounded-lg md:size-16" />
                <div className="flex flex-1 flex-col gap-2"><Skeleton className="h-3 w-1/2" /><Skeleton className="h-3 w-1/3" /></div>
              </li>
            ))}
          </ul>
        ) : view.rows.length === 0 ? (
          <EmptyState
            icon={<FilePen />}
            title={labels.emptyTitle}
            description={labels.emptyDescription}
            action={<Button variant="primary" size="sm" icon={<Plus />} onClick={view.create}>{labels.newProperty}</Button>}
          />
        ) : (
          <ul className="divide-y divide-border">
            {view.rows.map((row) => (
              <DraftRow
                key={row.id}
                title={row.title}
                meta={row.meta}
                progress={row.progress}
                progressLabel={row.progressLabel}
                photosLabel={row.photosLabel}
                updatedLabel={row.updatedLabel}
                coverUrl={row.coverUrl}
                continueLabel={labels.continue}
                discardLabel={labels.discard}
                onOpen={row.open}
                onDiscard={row.discard}
              />
            ))}
          </ul>
        )}
        {view.total > view.pageSize ? <Pagination page={view.page} pageSize={view.pageSize} total={view.total} onPageChange={view.setPage} /> : null}
      </Section>
      <ConfirmDialog
        open={Boolean(view.target)}
        onOpenChange={(open) => { if (!open) view.cancelDiscard(); }}
        title={labels.discardTitle}
        description={labels.discardBody}
        confirmLabel={labels.discardConfirm}
        destructive
        loading={view.busy}
        onConfirm={() => void view.confirmDiscard()}
      />
    </>
  );
}
