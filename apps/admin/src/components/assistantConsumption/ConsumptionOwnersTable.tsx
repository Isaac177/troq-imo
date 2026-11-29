import { Search } from 'lucide-react';
import { EmptyState, Input, PagedTable, Section, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import type { ConsumptionOwnersView } from '@/hooks/assistantConsumption/useConsumptionOwners';

type Props = { view: ConsumptionOwnersView };

export default function ConsumptionOwnersTable({ view }: Props) {
  const t = view.t;
  return (
    <Section
      title={t('title')}
      description={t('subtitle')}
      actions={<div className="w-full sm:w-[240px]"><Input leadingIcon={<Search className="size-4" />} value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={t('search')} aria-label={t('search')} /></div>}
    >
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      <PagedTable
        rows={view.rows}
        columns={view.columns}
        getRowId={(row) => row.ownerId}
        onRowClick={view.open}
        sort={view.sort}
        onSortChange={view.setSort}
        page={view.page}
        pageSize={view.pageSize}
        total={view.total}
        onPageChange={view.setPage}
        ariaLabel={t('title')}
        loading={view.loading}
        emptyState={<EmptyState title={t('empty')} />}
      />
    </Section>
  );
}
