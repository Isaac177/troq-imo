import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { listPropertyDrafts } from '@/services/properties/propertyDraft.api';
import { listPostDrafts } from '@/services/posts/posts.api';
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
    void Promise.all([listPropertyDrafts(client, 1, 1), listPostDrafts(client, 1, 1)]).then(([properties, posts]) => {
      if (active) setCount((properties.data?.total ?? 0) + (posts.data?.total ?? 0));
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city, enabled, tick, location.pathname]);

  return count;
};
