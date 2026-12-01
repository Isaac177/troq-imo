import { useCallback, useEffect, useState } from 'react';
import { useSession } from '@mungini/session';
import { getAccount } from '@/services/account/account.api';
import type { AccountData } from '@/types/account/account';

export const useAccountData = () => {
  const { client, status } = useSession();
  const [account, setAccount] = useState<AccountData | null>(null);
  const [failed, setFailed] = useState(false);

  const refresh = useCallback(async () => {
    try {
      setAccount(await getAccount(client));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, [client]);

  useEffect(() => {
    if (status === 'authenticated') void refresh();
  }, [status, refresh]);

  return { account, failed, refresh };
};
