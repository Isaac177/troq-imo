import { Button, Dialog, Select } from '@mungini/ui-web';
import type { TeamTransfersView } from '@/hooks/team/useTeamTransfers';

type Props = {
  view: TeamTransfersView;
};

export default function TeamTransferCreateDialog({ view }: Props) {
  return (
    <Dialog
      open={view.createOpen}
      onOpenChange={(open) => (open ? undefined : view.closeCreate())}
      title={view.labels.createTitle}
      description={view.labels.createDescription}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" disabled={view.busy} onClick={view.closeCreate}>
            {view.labels.cancel}
          </Button>
          <Button variant="primary" disabled={!view.targetId} onClick={view.openConfirmCreate}>
            {view.labels.send}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {view.targetOptions.length === 0 ? (
          <p className="text-body text-muted-foreground">{view.labels.noTargets}</p>
        ) : (
          <>
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {view.labels.target}
              <Select
                options={view.targetOptions}
                value={view.targetId}
                onValueChange={view.setTargetId}
                placeholder={view.labels.targetPlaceholder}
                ariaLabel={view.labels.target}
              />
            </label>
            <label className="flex flex-col gap-1 text-label text-muted-foreground">
              {view.expiryLabel}
              <Select options={view.dayOptions} value={view.days} onValueChange={view.setDays} ariaLabel={view.expiryLabel} />
            </label>
          </>
        )}
      </div>
    </Dialog>
  );
}
