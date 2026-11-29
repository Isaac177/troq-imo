import { useState } from 'react';
import { useConsumptionOwners } from '@/hooks/assistantConsumption/useConsumptionOwners';
import { useConsumptionSummary } from '@/hooks/assistantConsumption/useConsumptionSummary';
import { useCreditAdjust } from '@/hooks/assistantConsumption/useCreditAdjust';
import { useOwnerHistory } from '@/hooks/assistantConsumption/useOwnerHistory';

export const useAssistantConsumption = () => {
  const [reload, setReload] = useState(0);
  const summary = useConsumptionSummary(reload);
  const owners = useConsumptionOwners(reload);
  const history = useOwnerHistory(owners.selected, owners.timezone, reload);
  const adjust = useCreditAdjust(() => setReload((value) => value + 1));
  return { t: summary.labels.t, summary, owners, history, adjust };
};
