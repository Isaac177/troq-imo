import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useProduct } from '@/hooks/layout/useProduct';
import { moduleRegistry } from '@/modules/registry';

export const useAppShell = () => {
  const { i18n } = useTranslation();
  const owner = i18n.getFixedT(i18n.language, 'owner') as unknown as (key: string) => string;
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string;
  const { session, city, setCity, logout, client, can } = useSession();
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

  const modules = moduleRegistry.filter((module) => {
    if (module.requires === 'stays' && !stays) return false;
    if (module.permissions?.length) return module.permissions.some((permission) => can(permission));
    return !module.permission || can(module.permission);
  });
  const name = [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') || session?.user.email || session?.user.phone || '';

  return {
    modules,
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
    owner,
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
