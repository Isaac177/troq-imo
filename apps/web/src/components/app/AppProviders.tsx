'use client';

import { useState, type ReactNode } from 'react';
import { I18nextProvider, createI18n } from '@mungini/i18n';
import { ToastViewport } from '@mungini/ui-web';
import { SessionProvider } from '@mungini/session';
import { sessionClient } from '@/services/session/sessionClient';
import AuthGateProvider from '@/components/auth/AuthGateProvider';
import DeviceProvider from '@/components/app/DeviceProvider';
import UiCopyBridge from '@/components/app/UiCopyBridge';

type AppProvidersProps = {
  children: ReactNode;
  language: 'en' | 'fr';
};

export default function AppProviders({ children, language }: AppProvidersProps) {
  const [i18n] = useState(() => createI18n(language));

  return (
    <I18nextProvider i18n={i18n}>
      <UiCopyBridge>
        <SessionProvider client={sessionClient}>
          <AuthGateProvider>
            <DeviceProvider>{children}</DeviceProvider>
          </AuthGateProvider>
          <ToastViewport />
        </SessionProvider>
      </UiCopyBridge>
    </I18nextProvider>
  );
}
