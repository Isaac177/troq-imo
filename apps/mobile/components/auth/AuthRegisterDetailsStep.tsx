import { View } from 'react-native';
import { Button, FieldFrame, PickerField, TextField } from '@mungini/ui-native';
import AuthFormError from '@/components/auth/AuthFormError';
import AuthHoneypot from '@/components/auth/AuthHoneypot';
import { useAuthRegisterForm } from '@/hooks/auth/useAuthRegisterForm';

export default function AuthRegisterDetailsStep({ onSuccess }: { onSuccess: () => void }) {
  const form = useAuthRegisterForm();
  const { register, draft } = form;

  return (
    <View onStartShouldSetResponderCapture={form.trust} className="gap-3">
      <AuthHoneypot guard={form.guard} />
      <View className="flex-row gap-2">
        <View className="flex-1">
          <TextField label={form.labels.firstName} value={register.firstName} onChangeText={register.setFirstName} autoComplete="given-name" maxLength={80} />
        </View>
        <View className="flex-1">
          <TextField label={form.labels.lastName} value={register.lastName} onChangeText={register.setLastName} autoComplete="family-name" maxLength={80} />
        </View>
      </View>
      <FieldFrame label={form.labels.city}>
        <PickerField
          options={register.cities.map((item) => ({ value: item.code, label: item.name }))}
          value={register.city}
          onChange={register.setCity}
          placeholder={form.labels.city}
          accessibilityLabel={form.labels.city}
        />
      </FieldFrame>
      <TextField
        label={form.labels.password}
        help={form.labels.passwordHint}
        value={draft.password}
        onChangeText={draft.setPassword}
        secure
        showLabel={form.labels.show}
        hideLabel={form.labels.hide}
        autoCapitalize="none"
        autoComplete="new-password"
      />
      <TextField
        label={form.labels.confirmPassword}
        value={register.confirm}
        onChangeText={register.setConfirm}
        secure
        showLabel={form.labels.show}
        hideLabel={form.labels.hide}
        autoCapitalize="none"
        autoComplete="new-password"
        returnKeyType="go"
        onSubmitEditing={() => void register.finish(onSuccess)}
      />
      <AuthFormError message={form.error} />
      <Button label={form.labels.createAccount} onPress={() => void register.finish(onSuccess)} loading={register.busy} disabled={form.locked} fullWidth />
    </View>
  );
}
