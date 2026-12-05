import { usePathname } from 'next/navigation';
import { Heart, House, Search, User, type LucideIcon } from 'lucide-react';
import { useTranslation } from '@mungini/i18n';
import { segmentFromCity } from '@/utils/posts/city';

type Tab = { key: string; href: string; label: string; icon: LucideIcon; active: boolean };

const HIDDEN_ON = [/^\/login/, /^\/register/, /^\/post(\/|$)/];

export const useBottomNav = (city: string) => {
  const { i18n } = useTranslation();
  const pathname = usePathname();
  const t = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const browse = `/${segmentFromCity(city)}/posts`;

  const make = (key: string, href: string, label: string, icon: LucideIcon, active: boolean): Tab => ({ key, href, label, icon, active });
  const tabs = {
    start: [
      make('home', '/', t('navHome'), House, pathname === '/'),
      make('browse', browse, t('navBrowse'), Search, pathname.startsWith(browse)),
    ],
    end: [
      make('saved', '/favorites', t('favorites'), Heart, pathname.startsWith('/favorites')),
      make('account', '/account', t('navAccount'), User, pathname.startsWith('/account')),
    ],
  };

  return { visible: !HIDDEN_ON.some((pattern) => pattern.test(pathname)), tabs, post: { href: '/post', label: t('navPost') } };
};
