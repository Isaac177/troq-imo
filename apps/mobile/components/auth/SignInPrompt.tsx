import { View } from 'react-native';
import { Button, Text } from '@mungini/ui-native';
import type { AuthIntentKind } from '@/types/auth/auth';
import { useSignInPrompt } from '@/hooks/auth/useSignInPrompt';

type Props = { kind: AuthIntentKind; auto?: boolean };

export default function SignInPrompt({ kind, auto = false }: Props) {
  const prompt = useSignInPrompt(kind, auto);

  return (
    <View className="flex-1 items-center justify-center gap-4 px-6">
      <View className="items-center gap-1">
        <Text variant="title">{prompt.title}</Text>
        <Text variant="body" color="muted" className="text-center">
          {prompt.message}
        </Text>
      </View>
      <View className="w-full max-w-xs gap-2">
        <Button label={prompt.signIn} onPress={prompt.openLogin} fullWidth />
        <Button label={prompt.register} variant="outline" onPress={prompt.openRegister} fullWidth />
      </View>
    </View>
  );
}
