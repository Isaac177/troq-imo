import { useState } from 'react';
import { useConsumptionOwners } from '@/hooks/assistantConsumption/useConsumptionOwners';
import { useConsumptionSummary } from '@/hooks/assistantConsumption/useConsumptionSummary';
import { useCreditAdjust } from '@/hooks/assistantConsumption/useCreditAdjust';

export const useAssistantConsumption = () => {
  const [reload, setReload] = useState(0);
  const summary = useConsumptionSummary(reload);
  const owners = useConsumptionOwners(reload);
  const adjust = useCreditAdjust(() => setReload((value) => value + 1));
  return { t: summary.labels.t, summary, owners, adjust };
};
