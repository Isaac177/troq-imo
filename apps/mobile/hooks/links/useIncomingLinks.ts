import { useEffect } from 'react';
import { Linking } from 'react-native';
import { requestShellTarget } from '@/utils/notifications/shellNavigation';
import { resolveIncomingUrl } from '@/utils/links/webLink';

export const useIncomingLinks = () => {
  useEffect(() => {
    const open = (url: string | null) => {
      const target = resolveIncomingUrl(url);
      if (target) requestShellTarget(target);
    };
    void Linking.getInitialURL().then(open);
    const subscription = Linking.addEventListener('url', (event) => open(event.url));
    return () => subscription.remove();
  }, []);
};
