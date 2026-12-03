import { View } from 'react-native';
import { Button, Text, TextField } from '@mungini/ui-native';
import type { PasswordFormView } from '@/hooks/account/usePasswordForm';

export default function PasswordForm({ view, showLabel, hideLabel }: { view: PasswordFormView; showLabel: string; hideLabel: string }) {
  const { labels } = view;

  return (
    <View className="gap-3 px-4 py-3">
      <Text variant="body" color="muted">
        {labels.hint}
      </Text>
      <TextField label={labels.current} value={view.current} onChangeText={view.setCurrent} secure showLabel={showLabel} hideLabel={hideLabel} autoComplete="current-password" autoCapitalize="none" />
      <TextField label={labels.next} value={view.next} onChangeText={view.setNext} secure showLabel={showLabel} hideLabel={hideLabel} autoComplete="new-password" autoCapitalize="none" />
      <TextField label={labels.confirm} value={view.confirm} onChangeText={view.setConfirm} secure showLabel={showLabel} hideLabel={hideLabel} autoComplete="new-password" autoCapitalize="none" />
      {view.error ? (
        <Text variant="label" color="destructive" accessibilityRole="alert">
          {view.error}
        </Text>
      ) : null}
      {view.notice ? (
        <Text variant="label" color="primary">
          {view.notice}
        </Text>
      ) : null}
      <Button label={view.busy ? labels.saving : labels.submit} loading={view.busy} onPress={view.save} fullWidth />
    </View>
  );
}
