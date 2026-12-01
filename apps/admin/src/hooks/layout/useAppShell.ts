import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useChatUnread, useSectionCounts } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useProduct } from '@/hooks/layout/useProduct';
import { moduleRegistry } from '@/modules/registry';
import { adminChatApi } from '@/services/chat/chat.api';
import { loadSectionCounts } from '@/services/notifications/sectionCounts.api';

export const useAppShell = () => {
  const { i18n } = useTranslation();
  const { session, city, setCity, logout, client, can, realtime } = useSession();
  const location = useLocation();
  const { stays } = useProduct();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);
  const admin = i18n.getFixedT(i18n.language, 'admin') as unknown as (key: string) => string;
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string;

  useEffect(() => {
    let active = true;
    void client.api.GET('/api/public/cities').then(({ data }) => {
      if (!active || !data) return;
      setCities(data.data.map((item) => ({ value: item.code, label: item.name })));
    });
    return () => {
      active = false;
    };
  }, [client]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const loadSections = useCallback(() => loadSectionCounts(client), [client]);
  const sectionCounts = useSectionCounts(loadSections, Boolean(session), { source: realtime, rooms: [] });
  const chatApi = useMemo(() => adminChatApi(client), [client]);
  const chatUnread = useChatUnread(chatApi, can('chat.support'), { source: realtime, rooms: ['staff'] });

  const modules = moduleRegistry.filter((module) => (module.requires !== 'stays' || stays) && (!module.permission || can(module.permission)));
  const name = [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') || '';

  const counts = {
    ...Object.fromEntries(modules.filter((module) => module.route !== '/' && module.route !== '/messages').map((module) => [module.id, sectionCounts[module.route] ?? 0])),
    chat: chatUnread.count,
  };

  return {
    modules,
    counts,
    activePath: location.pathname,
    menuOpen,
    toggleMenu: () => setMenuOpen((value) => !value),
    closeMenu: () => setMenuOpen(false),
    city,
    cities,
    setCity: (value: string) => {
      void setCity(value);
    },
    logout: () => {
      void logout();
    },
    name,
    email: session?.user.email || '',
    admin,
    common,
    language: i18n.language,
    changeLanguage: (language: string) => {
      void i18n.changeLanguage(language);
      document.documentElement.lang = language;
      try {
        localStorage.setItem('mungini-language', language);
      } catch {
        return;
      }
    },
  };
};
