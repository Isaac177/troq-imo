import { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useChatUnread, useSectionCounts } from '@mungini/hooks';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { storeLanguage } from '@/utils/language/storedLanguage';
import { useAssistantUsage } from '@/hooks/assistant/useAssistantUsage';
import { useDraftCount } from '@/hooks/drafts/useDraftCount';
import { useProduct } from '@/hooks/layout/useProduct';
import { moduleRegistry } from '@/modules/registry';
import { ownerChatApi } from '@/services/chat/chat.api';
import { loadSectionCounts } from '@/services/notifications/sectionCounts.api';

export const useAppShell = () => {
  const { i18n } = useTranslation();
  const owner = i18n.getFixedT(i18n.language, 'owner') as unknown as (key: string) => string;
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string;
  const { session, city, setCity, logout, client, can, realtime } = useSession();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);
  const { stays } = useProduct();
  const [cities, setCities] = useState<{ value: string; label: string }[]>([]);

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

  const [usageTick, setUsageTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setUsageTick((value) => value + 1), 30000);
    return () => window.clearInterval(timer);
  }, []);
  const ownerId = session?.owners[0]?.ownerId ?? '';
  useEffect(() => {
    setUsageTick((value) => value + 1);
  }, [location.pathname]);
  const usage = useAssistantUsage(can('offers.read') ? ownerId : '', usageTick);
  const draftCount = useDraftCount(can('offers.read'));
  const chatApi = useMemo(() => ownerChatApi(client, ownerId), [client, ownerId]);
  const chatUnread = useChatUnread(chatApi, can('messages.write') && Boolean(ownerId), { source: realtime, rooms: ownerId ? [`owner:${ownerId}`] : [] });

  const loadSections = useCallback(() => loadSectionCounts(client), [client]);
  const sectionCounts = useSectionCounts(loadSections, Boolean(session), { source: realtime, rooms: [] });

  const modules = moduleRegistry.filter((module) => {
    if (module.requires === 'stays' && !stays) return false;
    if (module.permissions?.length) return module.permissions.some((permission) => can(permission));
    return !module.permission || can(module.permission);
  });
  const name = [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') || ''; 

  return {
    usage, showUsage: can('offers.read') && Boolean(ownerId),
    modules,
    counts: {
      ...Object.fromEntries(modules.filter((module) => module.route !== '/' && module.route !== '/messages').map((module) => [module.id, sectionCounts[module.route] ?? 0])),
      drafts: draftCount,
      messages: chatUnread.count,
    },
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
    owner,
    common,
    logoUrl: `${import.meta.env.BASE_URL}brand/mungini-logo.svg`,
    language: i18n.language,
    changeLanguage: (language: string) => {
      void i18n.changeLanguage(language);
      document.documentElement.lang = language;
      storeLanguage(language);
    },
  };
};
