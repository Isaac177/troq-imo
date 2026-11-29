import { CalendarCheck, CircleDollarSign, Star, Users } from 'lucide-react';
import { DateRangePicker, EmptyState, PagedTable, Section, Skeleton, StatCard, Num } from '@mungini/ui-web';
import { useReports } from '@/hooks/reports/useReports';

export default function ReportsView() {
  const view = useReports();
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><h2 className="text-title font-semibold text-foreground">{view.labels.title}</h2><p className="text-body text-muted-foreground">{view.labels.subtitle}</p></div>
        <div className="w-full sm:w-[240px]"><DateRangePicker value={view.range} onChange={view.setRange} ariaLabel={view.labels.dates} clearable /></div>
      </div>
      {view.error ? <p role="alert" className="text-label text-destructive">{view.labels.error}</p> : null}
      {view.loading && !view.summary ? <Skeleton className="h-[100px]" /> : view.summary ? (
        <>
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-3">
            <StatCard label={view.labels.revenue} value={view.revenue} tone="positive" icon={<CircleDollarSign />} />
            <StatCard label={view.labels.reservations} value={view.summary.reservations} tone="count" icon={<CalendarCheck />} />
            <StatCard label={view.labels.reviews} value={view.summary.approvedReviews} tone="people" icon={<Users />} />
            <StatCard label={view.labels.rating} value={view.rating} tone="attention" icon={<Star />} />
          </div>
          <Section title={view.labels.reservations}>
            <dl className="divide-y divide-border text-body">
              <div className="flex justify-between gap-3 py-2"><dt>{view.labels.confirmed}</dt><dd className="tabular-nums"><Num value={view.summary.confirmed} /></dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>{view.labels.checkedIn}</dt><dd className="tabular-nums"><Num value={view.summary.checkedIn} /></dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>{view.labels.checkedOut}</dt><dd className="tabular-nums"><Num value={view.summary.checkedOut} /></dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>{view.labels.cancelled}</dt><dd className="tabular-nums"><Num value={view.summary.cancelled} /></dd></div>
              <div className="flex justify-between gap-3 py-2"><dt>{view.labels.noShow}</dt><dd className="tabular-nums"><Num value={view.summary.noShow} /></dd></div>
            </dl>
          </Section>
        </>
      ) : null}
      <Section title={view.labels.ownersTitle} description={view.labels.ownersSubtitle}>
        <PagedTable
          rows={view.ownerRows}
          columns={view.ownerColumns}
          getRowId={(row) => row.ownerId}
          page={view.ownerPage}
          pageSize={view.ownerPageSize}
          total={view.ownerTotal}
          onPageChange={view.setOwnerPage}
          ariaLabel={view.labels.ownersTitle}
          loading={view.ownersLoading}
          error={view.ownersError ? view.labels.ownersError : null}
          emptyState={<EmptyState title={view.labels.ownersEmpty} />}
        />
      </Section>
    </div>
  );
}
