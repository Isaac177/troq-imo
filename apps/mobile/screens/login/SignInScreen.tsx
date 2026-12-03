import { Screen } from '@mungini/ui-native';
import SignInPrompt from '@/components/auth/SignInPrompt';
import ScreenHeader from '@/components/navigation/ScreenHeader';
import type { AuthIntentKind } from '@/types/auth/auth';

type Props = {
  kind: AuthIntentKind;
  title: string;
  onOpenNotifications?: () => void;
};

export default function SignInScreen({ kind, title, onOpenNotifications }: Props) {
  return (
    <Screen scroll={false}>
      <ScreenHeader title={title} onOpenNotifications={onOpenNotifications} />
      <SignInPrompt kind={kind} auto />
    </Screen>
  );
}
