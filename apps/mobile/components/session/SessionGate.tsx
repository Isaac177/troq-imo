import { SessionProvider } from '@mungini/session';
import AuthGateProvider from '@/components/auth/AuthGateProvider';
import AppShell from '@/components/navigation/AppShell';
import { useSessionBoot } from '@/hooks/session/useSessionBoot';
import BootScreen from '@/screens/boot/BootScreen';
import { sessionClient } from '@/services/session/sessionClient';

export default function SessionGate() {
  const ready = useSessionBoot();

  if (!ready) return <BootScreen />;

  return (
    <SessionProvider client={sessionClient}>
      <AuthGateProvider>
        <AppShell />
      </AuthGateProvider>
    </SessionProvider>
  );
}
