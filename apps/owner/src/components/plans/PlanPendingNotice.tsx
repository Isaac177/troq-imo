import { Clock } from 'lucide-react';
import { Button } from '@mungini/ui-web';
import type { OwnerPlanView } from '@/hooks/plans/useOwnerPlan';

type Props = { view: OwnerPlanView };

export default function PlanPendingNotice({ view }: Props) {
  if (!view.pending) return null;
  return (
    <div className="flex flex-col gap-2 rounded-lg bg-muted px-3 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-2">
        <Clock className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-body font-medium text-foreground">{view.labels.pendingTitle}: {view.pendingPlan}</p>
          <p className="text-label text-muted-foreground">{view.labels.pendingBody}</p>
        </div>
      </div>
      <Button variant="outlineDanger" size="sm" loading={view.busy} onClick={() => void view.cancelPending()}>{view.labels.cancelRequest}</Button>
    </div>
  );
}
