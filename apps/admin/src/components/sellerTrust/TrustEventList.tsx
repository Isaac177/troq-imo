import { Undo2 } from 'lucide-react';
import { Button, EmptyState, Select, StatusDot } from '@mungini/ui-web';
import type { AdminSellerTrustView } from '@/hooks/sellerTrust/useAdminSellerTrust';
import type { TrustEvent } from '@/types/sellerTrust/sellerTrust';

type Props = { view: AdminSellerTrustView };

const eventTone = (event: TrustEvent) => (event.revokedAt ? 'muted' : event.kind === 'STRIKE' ? 'danger' : event.kind === 'LIMIT' ? 'warning' : 'info');

export default function TrustEventList({ view }: Props) {
  const { detail, translate, day, actions } = view;
  const pages = Math.max(1, Math.ceil(detail.total / detail.pageSize));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-body font-medium">{translate('history')}</p>
        <div className="w-[150px]">
          <Select options={view.kindOptions} value={detail.kind} onValueChange={detail.changeKind} ariaLabel={translate('historyFilter')} />
        </div>
      </div>
      {detail.events.length === 0 ? (
        <EmptyState title={translate('noEvents')} description={translate('noEventsHint')} />
      ) : (
        <ul className="flex flex-col divide-y divide-border transition-opacity duration-200 ease-in-out">
          {detail.events.map((event) => (
            <li key={event.id} className="flex items-start justify-between gap-3 py-2">
              <div className="flex min-w-0 flex-col gap-0.5">
                <StatusDot tone={eventTone(event)} label={translate(`kindsEvent.${event.kind}`)} />
                <p className="text-label text-muted-foreground">
                  {[event.kind === 'VERIFICATION' && event.level ? translate(`levels.${event.level}`) : null, event.reasonCode, event.expiresAt ? translate('until', { date: day(event.expiresAt) }) : null, event.revokedAt ? translate('revokedOn', { date: day(event.revokedAt) }) : null].filter(Boolean).join(' · ')}
                </p>
                {event.note ? <p className="break-words text-label">{event.note}</p> : null}
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-label text-muted-foreground">{day(event.createdAt)}</span>
                {event.kind === 'STRIKE' && !event.revokedAt ? (
                  <Button size="sm" variant="outline" icon={<Undo2 />} collapseLabel aria-label={translate('actions.revoke')} title={translate('actions.revoke')} onClick={() => actions.askRevoke(event.id)}>{translate('actions.revoke')}</Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
      {pages > 1 ? (
        <div className="flex items-center justify-between text-label text-muted-foreground">
          <Button size="sm" variant="outline" disabled={detail.page <= 1} onClick={() => detail.setPage(detail.page - 1)}>{translate('previous')}</Button>
          <span>{translate('pageOf', { page: detail.page, pages })}</span>
          <Button size="sm" variant="outline" disabled={detail.page >= pages} onClick={() => detail.setPage(detail.page + 1)}>{translate('next')}</Button>
        </div>
      ) : null}
    </div>
  );
}
