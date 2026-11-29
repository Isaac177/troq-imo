import { Coins } from 'lucide-react';
import { Button, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import ConsumptionChart from '@/components/assistantConsumption/ConsumptionChart';
import ConsumptionOwnersTable from '@/components/assistantConsumption/ConsumptionOwnersTable';
import ConsumptionSummaryCards from '@/components/assistantConsumption/ConsumptionSummaryCards';
import CreditAdjustDialog from '@/components/assistantConsumption/CreditAdjustDialog';
import OwnerHistoryDrawer from '@/components/assistantConsumption/OwnerHistoryDrawer';
import { useAssistantConsumption } from '@/hooks/assistantConsumption/useAssistantConsumption';

export default function AssistantConsumptionView() {
  const view = useAssistantConsumption();
  const t = view.t;
  return (
    <div className="flex flex-col gap-4 md:gap-6">
      {view.adjust.allowed ? (
        <div className="flex justify-end">
          <Button variant="outlinePositive" size="sm" icon={<Coins />} collapseLabel aria-label={t('adjust')} title={t('adjust')} onClick={() => view.adjust.openFor(null)}>{t('adjust')}</Button>
        </div>
      ) : null}
      {view.summary.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.summary.error}</p> : null}
      {view.adjust.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.adjust.notice}</p> : null}
      <ConsumptionSummaryCards view={view.summary} />
      <ConsumptionChart view={view.summary} />
      <ConsumptionOwnersTable view={view.owners} />
      <OwnerHistoryDrawer owners={view.owners} history={view.history} adjust={view.adjust} />
      <CreditAdjustDialog view={view.adjust} />
    </div>
  );
}
