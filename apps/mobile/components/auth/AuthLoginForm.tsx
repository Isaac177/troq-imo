import { View } from 'react-native';
import { Button, TextField } from '@mungini/ui-native';
import AuthContactField from '@/components/auth/AuthContactField';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthLoginForm } from '@/hooks/auth/useAuthLoginForm';

export default function AuthLoginForm({ onSuccess, onForgot }: { onSuccess: () => void; onForgot: () => void }) {
  const form = useAuthLoginForm(onSuccess);

  return (
    <View onStartShouldSetResponderCapture={form.trust} className="gap-3">
      <AuthHoneypot guard={form.guard} />
      <AuthContactField login />
      <TextField
        label={form.labels.password}
        value={form.password}
        onChangeText={form.setPassword}
        secure
        showLabel={form.labels.show}
        hideLabel={form.labels.hide}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        returnKeyType="go"
        onSubmitEditing={form.submit}
      />
      <View className="items-end">
        <Button label={form.labels.forgot} variant="ghost" onPress={onForgot} />
      </View>
      <AuthFormError message={form.error} />
      <Button label={form.labels.submit} onPress={form.submit} loading={form.busy} disabled={form.locked} fullWidth />
    </View>
  );
}
