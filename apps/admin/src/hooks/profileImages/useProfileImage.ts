import { useEffect, useSyncExternalStore } from 'react';
import { useSession } from '@mungini/session';
import { imageKey, readProfileImage, requestProfileImage, subscribeProfileImages, type ProfileImageKind } from '@/hooks/profileImages/profileImageStore';

export const useProfileImage = (kind: ProfileImageKind, id: string | null | undefined, provided?: string | null): string | null => {
  const { client } = useSession();
  const key = id ? imageKey(kind, id) : '';
  const needed = Boolean(id) && !provided;
  useEffect(() => {
    if (needed && id) requestProfileImage(client, kind, id);
  }, [client, kind, id, needed]);
  const stored = useSyncExternalStore(subscribeProfileImages, () => (key ? readProfileImage(key) : null));
  return provided ?? stored;
};
