import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button, EmptyState, Input, PagedTable, Section, Select } from '@mungini/ui-web';
import PostCreateDialog from '@/components/posts/PostCreateDialog';
import PostDrawer from '@/components/posts/PostDrawer';
import { usePosts } from '@/hooks/posts/usePosts';

export default function PostsView() {
  const view = usePosts();
  const t = view.labels.translate;

  if (!view.hasOwner) {
    return (
      <Section title={t('title')} description={t('subtitle')}>
        <EmptyState title={t('noOwner')} action={<Button asChild variant="primary" size="sm"><Link to="/onboarding">{t('noOwnerAction')}</Link></Button>} />
      </Section>
    );
  }

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={t('title')}
        description={t('subtitle')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {view.owners.length > 1 ? (
              <div className="w-full sm:w-[180px]">
                <Select options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={t('title')} />
              </div>
            ) : null}
            <Button variant="primary" size="sm" icon={<Plus />} collapseLabel aria-label={t('newPost')} title={t('newPost')} onClick={() => view.setCreateOpen(true)}>{t('newPost')}</Button>
          </div>
        }
      >
        {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p role="status" className="text-label text-foreground">{view.notice}</p> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <Input value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} />
          <Select options={view.statusOptions} value={view.status} onValueChange={view.setStatus} ariaLabel={t('status')} />
          <Select options={view.kindOptions} value={view.offerKind} onValueChange={view.setOfferKind} ariaLabel={t('kind')} />
        </div>
        <PagedTable
          rows={view.items}
          columns={view.columns}
          getRowId={(row) => row.id}
          onRowClick={view.openAd}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={t('title')}
          loading={view.loading}
          emptyState={<EmptyState title={t('empty')} />}
        />
      </Section>
      <PostCreateDialog open={view.createOpen} onOpenChange={view.setCreateOpen} ownerId={view.ownerId} onCreated={view.onCreated} />
      <PostDrawer post={view.selected} onClose={view.closeAd} onChanged={view.refreshSelected} />
    </div>
  );
}
