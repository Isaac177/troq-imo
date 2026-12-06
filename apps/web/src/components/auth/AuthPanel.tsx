'use client';

import { SegmentedControl, UnderlineTabs } from '@mungini/ui-web';
import AuthForgotPanel from '@/components/auth/AuthForgotPanel';
import AuthLegalNote from '@/components/auth/AuthLegalNote';
import AuthLoginForm from '@/components/auth/AuthLoginForm';
import AuthRegisterForm from '@/components/auth/AuthRegisterForm';
import { useAuthPanel } from '@/hooks/auth/useAuthPanel';

type Props = { onSuccess: () => void; heading?: boolean };

export default function AuthPanel({ onSuccess, heading = false }: Props) {
  const panel = useAuthPanel();

  return (
    <div className="flex flex-col gap-4">
      {heading ? (
        <div>
          <h1 className="text-title font-semibold">{panel.labels.title}</h1>
          <p className="mt-1 text-label text-muted-foreground">{panel.labels.subtitle}</p>
        </div>
      ) : null}
      {panel.forgot ? (
        <AuthForgotPanel onClose={panel.closeForgot} />
      ) : (
        <>
          <UnderlineTabs items={panel.tabs} value={panel.tab} onChange={panel.setTab} ariaLabel={panel.labels.tabs} />
          <div className={panel.channelLocked ? 'hidden' : 'block'}>
            <SegmentedControl items={panel.channels} value={panel.channel} onChange={panel.setChannel} ariaLabel={panel.labels.channels} className="w-full [&>button]:flex-1" />
          </div>
          {panel.tab === 'login' ? <AuthLoginForm onSuccess={onSuccess} onForgot={panel.openForgot} /> : <AuthRegisterForm onSuccess={onSuccess} />}
          <AuthLegalNote legal={panel.legal} />
        </>
      )}
    </div>
  );
}
