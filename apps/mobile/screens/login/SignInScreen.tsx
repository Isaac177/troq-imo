import { Screen } from '@mungini/ui-native';
import SignInPrompt from '@/components/auth/SignInPrompt';
import type { AuthIntentKind } from '@/types/auth/auth';

export default function SignInScreen({ kind }: { kind: AuthIntentKind }) {
  return (
    <Screen scroll={false}>
      <SignInPrompt kind={kind} auto />
    </Screen>
  );
}
