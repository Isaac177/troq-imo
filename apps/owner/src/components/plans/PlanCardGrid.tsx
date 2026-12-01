import { EmptyState } from '@mungini/ui-web';
import PlanCard from '@/components/plans/PlanCard';
import type { OwnerPlanView } from '@/hooks/plans/useOwnerPlan';

type Props = { view: OwnerPlanView };

export default function PlanCardGrid({ view }: Props) {
  if (view.planCards.length === 0 && !view.loading) return <EmptyState title={view.labels.emptyPlans} />;
  return (
    <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {view.planCards.map((card) => <PlanCard key={card.id} view={view} card={card} />)}
    </ul>
  );
}
