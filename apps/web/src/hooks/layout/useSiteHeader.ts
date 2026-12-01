import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { usePathname, useRouter } from 'next/navigation';
import { unlinkDevice } from '@/services/device/device.api';
import { useAuthGate } from '@/hooks/auth/useAuthGate';
import { readDeviceId } from '@/utils/device/deviceStore';

const PROTECTED = ['/account', '/favorites', '/trips', '/notifications'];

export const useSiteHeader = () => {
  const { i18n } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const gate = useAuthGate();
  const { client, session, status, logout } = useSession();
  const t = i18n.getFixedT(i18n.language, 'guest') as unknown as (key: string) => string;
  const common = i18n.getFixedT(i18n.language, 'common') as unknown as (key: string) => string;
  const posts = i18n.getFixedT(i18n.language, 'guestPosts') as unknown as (key: string) => string;
  const shell = i18n.getFixedT(i18n.language, 'guestShell') as unknown as (key: string) => string;
  const name = [session?.user.firstName, session?.user.lastName].filter(Boolean).join(' ') || session?.user.email || '';

  return {
    status,
    name,
    avatarUrl: session?.user.avatarUrl ?? null,
    language: i18n.language,
    labels: {
      appName: common('appName'),
      posts: posts('navPosts'),
      account: t('account'),
      signIn: t('signIn'),
      register: t('register'),
      signOut: t('signOut'),
      light: common('switchToLight'),
      dark: common('switchToDark'),
      language: common('language'),
      favorites: shell('favorites'),
      postListing: shell('postListing'),
    },
    changeLanguage: (language: string) => {
      void i18n.changeLanguage(language);
      document.documentElement.lang = language;
      document.cookie = `mungini-language=${language}; path=/; max-age=31536000; samesite=lax`;
      router.refresh();
    },
    logout: async () => {
      const deviceId = readDeviceId();
      if (deviceId) await unlinkDevice(client, deviceId).catch(() => undefined);
      await logout();
      if (PROTECTED.some((prefix) => pathname.startsWith(prefix))) router.replace('/');
    },
    openLogin: () => gate.open({ kind: 'generic', tab: 'login' }),
    openRegister: () => gate.open({ kind: 'generic', tab: 'register' }),
  };
};
