import { Outlet } from 'react-router-dom';
import { useRequireSession } from '@/hooks/layout/useRequireSession';

export default function RequireSession() {
  const { ready } = useRequireSession();

  if (!ready) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-muted text-body text-muted-foreground">
        <span className="animate-fade-in">…</span>
      </main>
    );
  }

  return <Outlet />;
}
