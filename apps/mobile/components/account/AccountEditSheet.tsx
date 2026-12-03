import { View } from 'react-native';
import { Button, Sheet, Text, TextField } from '@mungini/ui-native';
import type { AccountPageView } from '@/hooks/account/useAccountPage';

export default function AccountEditSheet({ view }: { view: AccountPageView }) {
  const { profile } = view;

  return (
    <Sheet
      visible={view.editOpen}
      title={view.labels.editProfile}
      closeLabel={view.labels.close}
      onClose={view.closeEdit}
      footer={
        <View className="px-4 pt-2">
          <Button label={profile.busy ? profile.labels.saving : profile.labels.save} loading={profile.busy} onPress={profile.save} fullWidth />
        </View>
      }
    >
      <View className="gap-3 px-4 py-3">
        <TextField label={profile.labels.firstName} value={profile.firstName} onChangeText={profile.changeFirstName} autoCapitalize="words" autoComplete="given-name" maxLength={80} />
        <TextField label={profile.labels.lastName} value={profile.lastName} onChangeText={profile.changeLastName} autoCapitalize="words" autoComplete="family-name" maxLength={80} />
        {profile.error ? (
          <Text variant="label" color="destructive">
            {profile.error}
          </Text>
        ) : null}
        {profile.saved ? (
          <Text variant="label" color="muted">
            {profile.savedLabel}
          </Text>
        ) : null}
      </View>
    </Sheet>
  );
}
