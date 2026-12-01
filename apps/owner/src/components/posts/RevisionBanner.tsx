import { Button, ConfirmDialog, RecordNumber } from '@mungini/ui-web';
import { GitCompare } from 'lucide-react';
import RevisionCompareDialog from '@/components/posts/RevisionCompareDialog';
import type { useRevisionCompare } from '@/hooks/posts/useRevisionCompare';

type Props = { view: ReturnType<typeof useRevisionCompare> };

export default function RevisionBanner({ view }: Props) {
  if (!view.pending) return null;
  return (
    <div className="rounded-lg bg-muted px-3 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-body font-medium text-tone-attention">{view.revision?.submittedAt ? view.labels.pending : view.labels.draft}</p>
          {view.revision ? <RecordNumber value={view.revision.recordNumber} /> : null}
          {view.revision?.decisionGuidance ? <p className="text-label text-tone-problem">{view.labels.feedback}: {view.revision.decisionGuidance}</p> : null}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" icon={<GitCompare />} disabled={!view.revision} onClick={() => view.setOpen(true)}>{view.labels.title}</Button>
          <Button variant="outlineDanger" size="sm" disabled={!view.revision || view.busy} onClick={() => view.setConfirmCancel(true)}>{view.labels.cancel}</Button>
        </div>
      </div>
      <RevisionCompareDialog view={view} />
      <ConfirmDialog
        open={view.confirmCancel}
        onOpenChange={view.setConfirmCancel}
        title={view.labels.confirmTitle}
        description={view.labels.confirmBody}
        confirmLabel={view.labels.cancel}
        cancelLabel={view.labels.close}
        destructive
        loading={view.busy}
        onConfirm={() => void view.cancel()}
      />
    </div>
  );
}
