import { Search } from 'lucide-react';
import { EmptyState, Input, PagedTable, Section, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import BusinessTermsDialog from '@/components/assistantPricing/BusinessTermsDialog';
import type { BusinessTermsView } from '@/hooks/assistantPricing/useBusinessTerms';

type Props = { view: BusinessTermsView };

export default function BusinessTermsPanel({ view }: Props) {
  const t = view.t;
  if (!view.visible) return null;
  return (
    <Section
      title={t('termsTitle')}
      description={t('termsSubtitle')}
      actions={<div className="w-full sm:w-[240px]"><Input leadingIcon={<Search className="size-4" />} value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('searchTerms')} aria-label={t('searchTerms')} /></div>}
    >
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      {view.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.notice}</p> : null}
      <PagedTable
        rows={view.rows}
        columns={view.columns}
        getRowId={(row) => row.ownerId}
        onRowClick={view.open}
        page={view.page}
        pageSize={view.pageSize}
        total={view.total}
        onPageChange={view.setPage}
        ariaLabel={t('termsTitle')}
        loading={view.loading}
        emptyState={<EmptyState title={t('empty')} />}
      />
      <BusinessTermsDialog view={view} />
    </Section>
  );
}
