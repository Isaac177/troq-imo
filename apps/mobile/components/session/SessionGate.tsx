import { SessionProvider } from '@mungini/session';
import DeviceProvider from '@/components/device/DeviceProvider';
import AuthGateProvider from '@/components/auth/AuthGateProvider';
import AppShell from '@/components/navigation/AppShell';
import ShellCountsProvider from '@/components/notifications/ShellCountsProvider';
import PushRegistration from '@/components/notifications/PushRegistration';
import { useSessionBoot } from '@/hooks/session/useSessionBoot';
import { useSplashRelease } from '@/hooks/session/useSplashRelease';
import { sessionClient } from '@/services/session/sessionClient';

export default function SessionGate() {
  const ready = useSessionBoot();
  useSplashRelease(ready);

  if (!ready) return null;

  return (
    <SessionProvider client={sessionClient}>
      <DeviceProvider>
        <AuthGateProvider>
          <PushRegistration />
          <ShellCountsProvider>
            <AppShell />
          </ShellCountsProvider>
        </AuthGateProvider>
      </DeviceProvider>
    </SessionProvider>
  );
}
