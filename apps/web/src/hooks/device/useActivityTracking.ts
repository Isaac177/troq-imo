import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { configureActivity, flushActivity, trackActivity, useSession } from '@mungini/session';
import { screenName } from '@/utils/device/screenName';

export const useActivityTracking = (deviceId: string | null) => {
  const { client } = useSession();
  const pathname = usePathname();
  const params = useSearchParams();
  const opened = useRef(false);
  const lastSearch = useRef('');
  const query = params.get('q')?.trim() ?? '';

  useEffect(() => {
    if (!deviceId) return;
    configureActivity({ client, deviceId });
    if (!opened.current) {
      opened.current = true;
      trackActivity({ kind: 'app_open', screen: screenName(pathname) });
    }
    return () => configureActivity(null);
  }, [client, deviceId, pathname]);

  useEffect(() => {
    if (!deviceId) return;
    trackActivity({ kind: 'screen_view', screen: screenName(pathname) });
  }, [deviceId, pathname]);

  useEffect(() => {
    if (!deviceId || !query || query === lastSearch.current) return;
    lastSearch.current = query;
    trackActivity({ kind: 'search', screen: screenName(pathname), query });
  }, [deviceId, pathname, query]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flushActivity();
    };
    document.addEventListener('visibilitychange', onHide);
    return () => document.removeEventListener('visibilitychange', onHide);
  }, []);
};
