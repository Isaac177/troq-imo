import { View } from 'react-native';
import { Button } from '@mungini/ui-native';
import AuthContactField from '@/components/auth/AuthContactField';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterContactStep() {
  const form = useAuthRegisterForm();

  return (
    <View onStartShouldSetResponderCapture={form.trust} className="gap-3">
      <AuthHoneypot guard={form.guard} />
      <AuthContactField />
      <AuthFormError message={form.error} />
      <Button label={form.labels.sendCode} onPress={() => void form.register.sendCode()} loading={form.register.busy} disabled={form.locked} fullWidth />
    </View>
  );
}
