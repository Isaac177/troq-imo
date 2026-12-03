import { TextInput } from 'react-native';
import type { BotGuard } from '@/hooks/auth/useBotGuard';

export default function AuthHoneypot({ guard }: { guard: BotGuard }) {
  return (
    <TextInput
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      importantForAutofill="no"
      autoComplete="off"
      tabIndex={-1}
      value={guard.honeypot}
      onChangeText={guard.setHoneypot}
      className="absolute -left-[9999px] top-0 size-px opacity-0"
    />
  );
}
