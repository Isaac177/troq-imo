import { Link } from 'react-router-dom';
import { Button, EmptyState, PagedTable, Section, Select } from '@mungini/ui-web';
import SettlementDrawer from '@/components/settlements/SettlementDrawer';
import { useOwnerSettlements } from '@/hooks/settlements/useOwnerSettlements';

export default function SettlementsView() {
  const view = useOwnerSettlements();

  if (!view.hasOwner) {
    return (
      <Section title={view.labels.title} description={view.labels.subtitle}>
        <EmptyState
          title={view.labels.noOwner}
          action={<Button asChild variant="primary" size="sm"><Link to="/onboarding">{view.labels.noOwnerAction}</Link></Button>}
        />
      </Section>
    );
  }

  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          view.owners.length > 1 ? (
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
              <div className="w-full sm:w-[180px]">
                <Select options={view.owners} value={view.ownerId} onValueChange={view.setOwnerId} ariaLabel={view.labels.owner} />
              </div>
            </div>
          ) : null
        }
      >
        {view.forbidden ? (
          <EmptyState title={view.labels.forbidden} />
        ) : view.error ? (
          <div role="alert"><EmptyState title={view.error} /></div>
        ) : (
          <PagedTable
            rows={view.rows}
            columns={view.columns}
            getRowId={(row) => row.id}
            page={view.page}
            pageSize={view.pageSize}
            total={view.total}
            onPageChange={view.setPage}
            ariaLabel={view.labels.title}
            loading={view.loading}
            onRowClick={(row) => view.openSettlement(row.id)}
            emptyState={<EmptyState title={view.labels.empty} />}
          />
        )}
      </Section>
      <SettlementDrawer settlementId={view.selected} ownerId={view.ownerId} onClose={view.closeSettlement} />
    </>
  );
}
