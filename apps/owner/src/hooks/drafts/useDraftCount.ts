import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { listPropertyDrafts } from '@/services/properties/propertyDraft.api';
import { onDraftsChanged } from '@/utils/properties/draftEvents';

export const useDraftCount = (enabled: boolean) => {
  const { client, city } = useSession();
  const location = useLocation();
  const [count, setCount] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => onDraftsChanged(() => setTick((value) => value + 1)), []);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return;
    }
    let active = true;
    void listPropertyDrafts(client, 1, 1).then((result) => {
      if (active && result.data) setCount(result.data.total);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city, enabled, tick, location.pathname]);

  return count;
};
