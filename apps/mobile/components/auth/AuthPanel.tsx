import { View } from 'react-native';
import { SegmentedControl, UnderlineTabs } from '@mungini/ui-native';
import AuthForgotPanel from '@/components/auth/AuthForgotPanel';
import AuthLegalNote from '@/components/auth/AuthLegalNote';
import AuthLoginForm from '@/components/auth/AuthLoginForm';
import AuthRegisterForm from '@/components/auth/AuthRegisterForm';
import { useAuthPanel } from '@/hooks/auth/useAuthPanel';

type Props = { onSuccess: () => void };

export default function AuthPanel({ onSuccess }: Props) {
  const panel = useAuthPanel();

  return (
    <View className="gap-4 px-2 pb-2 pt-1">
      {panel.forgot ? (
        <AuthForgotPanel onClose={panel.closeForgot} />
      ) : (
        <>
        <UnderlineTabs items={panel.tabs} value={panel.tab} onChange={panel.setTab} label={panel.labels.tabs} />
        {panel.channelLocked ? null : <SegmentedControl items={panel.channels} value={panel.channel} onChange={panel.setChannel} label={panel.labels.channels} />}
        {panel.tab === 'login' ? <AuthLoginForm onSuccess={onSuccess} onForgot={panel.openForgot} /> : <AuthRegisterForm onSuccess={onSuccess} />}
        <AuthLegalNote />
        </>
      )}
    </View>
  );
}
