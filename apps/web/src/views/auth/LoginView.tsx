'use client';

import { WavePattern } from '@mungini/ui-web';
import AuthPanel from '@/components/auth/AuthPanel';
import type { AuthTab } from '@/types/auth/auth';
import { useAuthPage } from '@/hooks/auth/useAuthPage';

type Props = { returnTo?: string; tab: AuthTab };

export default function LoginView({ returnTo, tab }: Props) {
  const page = useAuthPage(tab, returnTo);

  if (page.authenticated) return null;

  return (
    <main className="relative isolate flex w-full flex-1 items-center justify-center overflow-hidden px-3 py-8 md:px-6 md:py-14">
      <WavePattern />
      <div className="w-full rounded-card bg-card p-4 md:w-[440px] md:p-8">
        <img src="/brand/mungini-logo.svg" alt="" className="mb-5 h-10 w-auto" />
        <AuthPanel onSuccess={page.onSuccess} heading />
      </div>
    </main>
  );
}
