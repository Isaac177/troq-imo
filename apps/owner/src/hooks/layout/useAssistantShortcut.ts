import { matchPath, useLocation } from 'react-router-dom';
import { useSession } from '@mungini/session';
import { useTranslation } from '@mungini/i18n';

export const useAssistantShortcut = () => {
  const { pathname } = useLocation();
  const { can } = useSession();
  const { t } = useTranslation('ownerAssistant');
  const property = matchPath('/properties/:propertyId/*', pathname)?.params.propertyId;
  const post = matchPath('/posts/:postId/*', pathname)?.params.postId;
  const query = post && post !== 'new' ? `?post=${encodeURIComponent(post)}` : property && property !== 'new' ? `?property=${encodeURIComponent(property)}` : '';
  return {
    visible: can('offers.read') && !pathname.startsWith('/assistant'),
    href: `/assistant${query}`,
    label: (t as unknown as (key: string) => string)('askAi'),
  };
};
