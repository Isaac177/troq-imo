import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { readHostOwner, writeHostOwner } from '@/storage/hostOwner';

export const useOwnerContext = () => {
  const { session, can } = useSession();
  const owners = session?.owners ?? [];
  const [storedId, setStoredId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void readHostOwner().then((value) => {
      if (active) setStoredId(value);
    });
    return () => {
      active = false;
    };
  }, []);

  const owner = owners.find((item) => item.ownerId === storedId) ?? owners.find((item) => item.isPrimary) ?? owners[0] ?? null;

  const selectOwner = useCallback((ownerId: string) => {
    setStoredId(ownerId);
    writeHostOwner(ownerId);
  }, []);

  const ownerId = owner?.ownerId ?? null;

  return {
    owners,
    owner,
    ownerId,
    isOwner: owner !== null,
    canRead: ownerId !== null && can('offers.read', ownerId),
    canWrite: ownerId !== null && can('offers.write', ownerId),
    canPublish: ownerId !== null && can('offers.publish', ownerId),
    selectOwner,
  };
};
