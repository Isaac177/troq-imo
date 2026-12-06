import { Ban, Gavel, ShieldCheck } from 'lucide-react';
import { Button, Dialog, Num, Skeleton } from '@mungini/ui-web';
import TrustEventList from '@/components/sellerTrust/TrustEventList';
import type { AdminSellerTrustView } from '@/hooks/sellerTrust/useAdminSellerTrust';
import NameCell from '@/components/table/NameCell';

type Props = { view: AdminSellerTrustView };

export default function TrustDetailDialog({ view }: Props) {
  const { detail, selected, translate, actions, day } = view;
  const summary = detail.summary;
  return (
    <Dialog
      open={selected !== null}
      onOpenChange={(open) => (open ? undefined : view.closeDetail())}
      title={selected?.displayName ?? ''}
      description={translate('detailDescription')}
    >
      {detail.error ? <p role="alert" className="text-label text-destructive">{translate('errors.generic')}</p> : null}
      {!summary ? (
        <Skeleton className="h-24 w-full" />
      ) : (
        <div className="flex flex-col gap-4">
          {selected ? <NameCell name={selected.displayName} ownerId={selected.ownerId} /> : null}
          <dl className="grid grid-cols-2 gap-3 text-body">
            <div className="flex flex-col gap-0.5">
              <dt className="text-label text-muted-foreground">{translate('columns.level')}</dt>
              <dd>{translate(`levels.${summary.verificationLevel}`)}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-label text-muted-foreground">{translate('columns.strikes')}</dt>
              <dd className="tabular-nums"><Num value={summary.activeStrikes} /></dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-label text-muted-foreground">{translate('columns.limit')}</dt>
              <dd>{summary.limitedUntil ? translate('limitedUntil', { date: day(summary.limitedUntil) }) : translate('notLimited')}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-label text-muted-foreground">{translate('columns.response')}</dt>
              <dd className="tabular-nums">{summary.responseRate === null || summary.responseRate === undefined ? translate('noResponseData') : translate('responseValue', { rate: Math.round(summary.responseRate), sample: summary.responseSample })}</dd>
            </div>
          </dl>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" icon={<ShieldCheck />} collapseLabel aria-label={translate('actions.level')} title={translate('actions.level')} onClick={() => actions.open('level')}>{translate('actions.level')}</Button>
            <Button size="sm" variant="outline" icon={<Gavel />} collapseLabel aria-label={translate('actions.strike')} title={translate('actions.strike')} onClick={() => actions.open('strike')}>{translate('actions.strike')}</Button>
            <Button size="sm" variant="outline" icon={<Ban />} collapseLabel aria-label={translate('actions.limit')} title={translate('actions.limit')} onClick={() => actions.open('limit')}>{translate('actions.limit')}</Button>
            {summary.limitedUntil ? <Button size="sm" variant="outline" loading={actions.busy} onClick={() => void actions.clearLimit()}>{translate('actions.clearLimit')}</Button> : null}
          </div>
          <TrustEventList view={view} />
        </div>
      )}
    </Dialog>
  );
}
