import { Button, ConfirmDialog, EmptyState, Section, Skeleton, StatusDot } from '@mungini/ui-web';
import type { TeamAgreementPanelView } from '@/hooks/team/useTeamAgreement';

type Props = {
  view: TeamAgreementPanelView;
};

export default function TeamAgreementPanel({ view }: Props) {
  if (!view.visible) return null;
  return (
    <Section title={view.labels.title} description={view.labels.description}>
      {view.loading ? <Skeleton shape="block" /> : null}
      {view.failed ? <p role="alert" className="text-label text-destructive">{view.labels.error}</p> : null}
      {!view.loading && !view.failed && !view.current ? <EmptyState title={view.labels.emptyTitle} description={view.labels.emptyBody} /> : null}
      {view.current ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-body font-medium text-foreground">{view.title}</p>
              <p className="text-label text-muted-foreground">{view.versionLabel}</p>
              {view.publishedLabel ? <p className="text-label text-muted-foreground">{view.publishedLabel}</p> : null}
            </div>
            {view.canAccept ? (
              <Button variant="outlinePositive" size="sm" onClick={view.openConfirm}>
                {view.labels.accept}
              </Button>
            ) : null}
          </div>
          <p className="whitespace-pre-line text-body text-foreground">{view.body}</p>
          <div className="border-t border-border pt-3">
            <StatusDot tone={view.accepted ? 'success' : 'warning'} label={view.accepted ? view.acceptedLabel : view.labels.notAccepted} />
          </div>
        </div>
      ) : null}
      <ConfirmDialog
        open={view.confirmOpen}
        onOpenChange={(open) => (open ? undefined : view.closeConfirm())}
        title={view.labels.acceptTitle}
        description={view.acceptBody}
        confirmLabel={view.labels.accept}
        cancelLabel={view.labels.cancel}
        loading={view.busy}
        onConfirm={() => void view.confirm()}
      />
    </Section>
  );
}
