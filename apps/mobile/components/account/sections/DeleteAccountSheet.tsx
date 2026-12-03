import { Pressable, View } from 'react-native';
import { Button, Check, Sheet, Text, TextField, useNativeTheme } from '@mungini/ui-native';
import type { PrivacyScreenView } from '@/hooks/account/usePrivacyScreen';

export default function DeleteAccountSheet({ view, show, hide }: { view: PrivacyScreenView; show: string; hide: string }) {
  const colors = useNativeTheme();
  const { labels } = view;

  return (
    <Sheet
      visible={view.open}
      title={labels.dialogTitle}
      closeLabel={labels.close}
      onClose={view.close}
      footer={
        <View className="gap-2 px-4 pt-2">
          <Button label={labels.confirm} variant="destructive" loading={view.busy} disabled={!view.canSubmit} onPress={view.submit} fullWidth />
          <Button label={labels.cancel} variant="ghost" disabled={view.busy} onPress={view.close} fullWidth />
        </View>
      }
    >
      <View className="gap-4 px-4 py-3">
        <Text variant="body" color="muted">
          {labels.dialogDescription}
        </Text>
        <TextField label={labels.password} value={view.password} onChangeText={view.setPassword} secure showLabel={show} hideLabel={hide} autoComplete="current-password" autoCapitalize="none" />
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: view.understood }} onPress={view.toggleUnderstood} className="flex-row items-start gap-3 active:opacity-70">
          <View className={`mt-0.5 size-5 items-center justify-center rounded border duration-200 ${view.understood ? 'border-primary bg-primary' : 'border-border bg-background'}`}>
            {view.understood ? <Check size={14} color={colors.primaryForeground} /> : null}
          </View>
          <Text variant="body" className="flex-1">
            {labels.understand}
          </Text>
        </Pressable>
        {view.error ? (
          <Text variant="label" color="destructive" accessibilityRole="alert">
            {view.error}
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}
