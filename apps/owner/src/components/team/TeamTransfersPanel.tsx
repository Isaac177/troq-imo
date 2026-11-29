import { Check, UserRoundPlus, X } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState, Section, Skeleton, StatusDot } from '@mungini/ui-web';
import type { TeamTransfersView } from '@/hooks/team/useTeamTransfers';
import TeamTransferCreateDialog from './TeamTransferCreateDialog';

type Props = {
  view: TeamTransfersView;
};

export default function TeamTransfersPanel({ view }: Props) {
  if (!view.visible) return null;
  return (
    <Section
      title={view.labels.title}
      description={view.labels.description}
      actions={
        view.canCreate ? (
          <Button
            variant="outline"
            size="sm"
            icon={<UserRoundPlus />}
            collapseLabel
            aria-label={view.labels.create}
            title={view.labels.create}
            onClick={view.openCreate}
          >
            {view.labels.create}
          </Button>
        ) : undefined
      }
    >
      {view.failed ? <p role="alert" className="text-label text-destructive">{view.labels.error}</p> : null}
      {view.loading && view.empty ? (
        <div className="flex flex-col gap-2">
          <Skeleton shape="row" />
          <Skeleton shape="row" />
        </div>
      ) : null}
      {!view.loading && !view.failed && view.empty ? <EmptyState title={view.labels.empty} /> : null}
      {view.rows.length > 0 ? (
        <div className="divide-y divide-border">
          {view.rows.map((row) => (
            <div key={row.transfer.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 flex-col gap-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <StatusDot tone={row.tone} label={row.statusLabel} />
                  <span className="truncate text-label text-muted-foreground">
                    {view.labels.from} {row.fromName}
                  </span>
                  <span className="truncate text-label text-muted-foreground">
                    {view.labels.to} {row.toName}
                  </span>
                </div>
                <p className="flex flex-wrap gap-x-3 text-label text-muted-foreground tabular-nums">
                  <span className="hidden sm:inline">
                    {view.labels.requested} {row.requestedLabel}
                  </span>
                  <span>
                    {view.labels.expiresAt} {row.expiresLabel}
                  </span>
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                {row.canAccept ? (
                  <Button
                    variant="outline"
                    size="sm"
                    icon={<Check />}
                    collapseLabel
                    aria-label={view.labels.accept}
                    title={view.labels.accept}
                    onClick={() => view.openAccept(row.transfer)}
                  >
                    {view.labels.accept}
                  </Button>
                ) : null}
                {row.canCancel ? (
                  <Button
                    variant="ghostDanger"
                    size="sm"
                    icon={<X />}
                    collapseLabel
                    aria-label={view.labels.cancelRequest}
                    title={view.labels.cancelRequest}
                    disabled={view.busy}
                    onClick={() => void view.cancel(row.transfer)}
                  >
                    {view.labels.cancelRequest}
                  </Button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      ) : null}
      <TeamTransferCreateDialog view={view} />
      <ConfirmDialog
        open={view.confirmCreateOpen}
        onOpenChange={(open) => (open ? undefined : view.closeConfirmCreate())}
        title={view.labels.confirmTitle}
        description={view.confirmCreateBody}
        confirmLabel={view.labels.confirmSend}
        cancelLabel={view.labels.cancel}
        loading={view.busy}
        onConfirm={() => void view.submitCreate()}
      />
      <ConfirmDialog
        open={view.acceptTarget !== null}
        onOpenChange={(open) => (open ? undefined : view.closeAccept())}
        title={view.labels.acceptTitle}
        description={view.acceptBody}
        confirmLabel={view.labels.acceptConfirm}
        cancelLabel={view.labels.cancel}
        loading={view.busy}
        onConfirm={() => void view.confirmAccept()}
      />
    </Section>
  );
}
