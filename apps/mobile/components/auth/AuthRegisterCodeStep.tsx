import { View } from 'react-native';
import { Button, Text, TextField } from '@mungini/ui-native';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterCodeStep() {
  const form = useAuthRegisterForm();
  const { register } = form;
  const waiting = register.resendSeconds > 0;

  return (
    <View onStartShouldSetResponderCapture={form.trust} className="gap-3">
      <AuthHoneypot guard={form.guard} />
      <Text variant="label" color="muted">
        {form.codeHint}
      </Text>
      <TextField
        label={form.labels.code}
        value={register.code}
        onChangeText={register.setCode}
        keyboardType="number-pad"
        autoComplete="one-time-code"
        textContentType="oneTimeCode"
        maxLength={6}
        centered
        autoFocus
        returnKeyType="done"
        onSubmitEditing={() => void register.verify()}
      />
      <AuthFormError message={form.error} />
      <Button label={form.labels.verify} onPress={() => void register.verify()} loading={register.busy} disabled={form.locked} fullWidth />
      <View className="flex-row items-center justify-between">
        <Button label={form.labels.changeContact} variant="ghost" onPress={register.changeContact} />
        <Button label={waiting ? form.labels.resendIn : form.labels.resend} variant="ghost" disabled={waiting || register.busy} onPress={() => void register.resendCode()} />
      </View>
    </View>
  );
}
