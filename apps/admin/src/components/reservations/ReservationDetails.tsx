import { cn, Num, RecordNumber } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Drawer, Pagination } from '@mungini/ui-web';
import { useReservationDetails } from '@/hooks/reservations/useReservationDetails';
import NameCell from '@/components/table/NameCell';

type Props = { id: string | null; onClose: () => void };

export default function ReservationDetails({ id, onClose }: Props) {
  const view = useReservationDetails(id);
  return (
    <Drawer open={id !== null} onOpenChange={(open) => { if (!open) onClose(); }} title={view.labels.title}>
      {view.loading ? <p className="text-body text-muted-foreground">{view.labels.loading}</p> : null}
      {view.error ? <p className="text-body text-destructive">{view.labels.error}</p> : null}
      {view.detail ? (
        <div className="space-y-5">
          <RecordNumber value={view.detail.recordNumber} />
          <dl className="grid grid-cols-1 gap-3 text-body sm:grid-cols-2">
            <div><dt className="text-label text-muted-foreground">{view.labels.property}</dt><dd className={textTones.identity}>{view.french ? view.detail.propertyNameFr || view.detail.propertyNameEn : view.detail.propertyNameEn || view.detail.propertyNameFr}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.owner}</dt><dd className={textTones.people}><NameCell name={view.detail.operatorName} ownerId={view.detail.operatorId} className="font-normal" /></dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.status}</dt><dd>{view.state(view.detail.state)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.amount}</dt><dd className={cn(textTones.count, 'tabular-nums')}>{view.money(view.detail.totalAmount)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.commission}</dt><dd className={cn(textTones.count, 'tabular-nums')}>{view.money(view.detail.commissionAmount)}</dd></div>
            <div><dt className="text-label text-muted-foreground">{view.labels.net}</dt><dd className={cn(textTones.positive, 'tabular-nums')}>{view.money(view.detail.operatorNetAmount)}</dd></div>
          </dl>

          <section className="border-t border-border pt-3">
            <h3 className="text-body font-semibold">{view.labels.stays} (<Num value={view.detail.items.total} />)</h3>
            {view.detail.items.items.length ? (
              <ul className="divide-y divide-border">
                {view.detail.items.items.map((item) => (
                  <li key={item.id} className="space-y-1 py-3 text-body">
                    <p>{view.french ? item.unitTypeNameFr || item.unitTypeNameEn : item.unitTypeNameEn || item.unitTypeNameFr}</p>
                    <p className="tabular-nums text-muted-foreground">{view.day(item.checkIn)} – {view.day(item.checkOut)}</p>
                    <p>{view.labels.quantity}: <Num value={item.quantity} /> · {view.labels.adults}: <Num value={item.adultCount} /> · {view.labels.children}: <Num value={item.childCount} /></p>
                    <p className="tabular-nums">{view.money(item.subtotalAmount)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-body text-muted-foreground">{view.labels.empty}</p>}
          </section>

          <section className="border-t border-border pt-3">
            <h3 className="text-body font-semibold">{view.labels.guests} (<Num value={view.detail.guests.total} />)</h3>
            {view.detail.guests.items.length ? (
              <ul className="divide-y divide-border">
                {view.detail.guests.items.map((guest, index) => (
                  <li key={`${guest.itemId}-${index}`} className="py-2 text-body">
                    <p>{guest.fullName}</p>
                    <p className="text-label text-muted-foreground">{guest.contactEmail || guest.contactPhone}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-body text-muted-foreground">{view.labels.empty}</p>}
          </section>

          <section className="border-t border-border pt-3">
            <h3 className="text-body font-semibold">{view.labels.cases} (<Num value={view.detail.cases.total} />)</h3>
            {view.detail.cases.items.length ? (
              <ul className="divide-y divide-border">
                {view.detail.cases.items.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body">
                    <span className="flex flex-wrap items-center gap-2">{view.caseType(item.caseType)}<RecordNumber value={item.recordNumber} /></span>
                    <span className="text-label text-muted-foreground">{view.caseState(item.state)} · {view.labels.caseDeadline}: <span className="tabular-nums">{view.datetime(item.deadlineAt)}</span></span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-body text-muted-foreground">{view.labels.noCases}</p>}
          </section>

          <section className="border-t border-border pt-3">
            <h3 className="text-body font-semibold">{view.labels.amendments} (<Num value={view.detail.amendments.total} />)</h3>
            {view.detail.amendments.items.length ? (
              <ul className="divide-y divide-border">
                {view.detail.amendments.items.map((item) => (
                  <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-body">
                    <span className="flex flex-wrap items-center gap-2 tabular-nums">{view.labels.amendmentDelta}: {view.money(item.deltaAmount)}<RecordNumber value={item.recordNumber} /></span>
                    <span className="text-label text-muted-foreground">{view.amendmentState(item.state)} · {view.labels.amendmentExpires}: <span className="tabular-nums">{view.datetime(item.expiresAt)}</span></span>
                  </li>
                ))}
              </ul>
            ) : <p className="text-body text-muted-foreground">{view.labels.noAmendments}</p>}
          </section>

          <section className="border-t border-border pt-3">
            <h3 className="text-body font-semibold">{view.labels.timeline} (<Num value={view.detail.timeline.total} />)</h3>
            {view.detail.timeline.items.length ? (
              <ul className="divide-y divide-border">
                {view.detail.timeline.items.map((item) => (
                  <li key={item.id} className="space-y-0.5 py-2 text-body">
                    <p>{view.actionLabel(item.action)}</p>
                    {item.reason ? <p className="text-label text-muted-foreground">{item.reason}</p> : null}
                    <p className="text-label tabular-nums text-muted-foreground">{view.datetime(item.createdAt)}</p>
                  </li>
                ))}
              </ul>
            ) : <p className="text-body text-muted-foreground">{view.labels.noTimeline}</p>}
          </section>

          {view.pageCount > 1 ? (
            <Pagination page={view.page} pageSize={1} total={view.pageCount} onPageChange={view.setPage} disabled={view.loading} showTotal={false} />
          ) : null}
        </div>
      ) : null}
    </Drawer>
  );
}
