'use client';

import AuthPanel from '@/components/auth/AuthPanel';
import AuthPattern from '@/components/auth/AuthPattern';
import type { AuthTab } from '@/types/auth/auth';
import { useAuthPage } from '@/hooks/auth/useAuthPage';

type Props = { returnTo?: string; tab: AuthTab };

export default function LoginView({ returnTo, tab }: Props) {
  const page = useAuthPage(tab, returnTo);

  if (page.authenticated) return null;

  return (
    <main className="relative isolate flex w-full flex-1 justify-center overflow-hidden px-3 py-8 md:px-6 md:py-14">
      <AuthPattern />
      <div className="w-full md:w-[420px]">
        <AuthPanel onSuccess={page.onSuccess} heading />
      </div>
    </main>
  );
}
