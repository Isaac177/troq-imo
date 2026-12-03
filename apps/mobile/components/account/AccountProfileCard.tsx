import { View } from 'react-native';
import { Button, Text, UserRound } from '@mungini/ui-native';
import type { AccountPageView } from '@/hooks/account/useAccountPage';

export default function AccountProfileCard({ view }: { view: AccountPageView }) {
  if (view.signedIn) {
    return (
      <View className="mx-4 flex-row items-center gap-4 rounded-2xl bg-card p-4">
        <View className="size-16 items-center justify-center rounded-full bg-primary">
          <Text variant="title" color="onPrimary" className="text-[22px]">
            {view.initials}
          </Text>
        </View>
        <View className="min-w-0 flex-1 gap-0.5">
          <Text variant="title" numberOfLines={1}>
            {view.displayName}
          </Text>
          {view.contact && view.contact !== view.displayName ? (
            <Text variant="body" color="muted" numberOfLines={1}>
              {view.contact}
            </Text>
          ) : null}
        </View>
      </View>
    );
  }

  return (
    <View className="mx-4 items-center gap-4 rounded-2xl bg-card p-5">
      <View className="size-16 items-center justify-center rounded-full bg-muted">
        <UserRound size={30} color={view.iconColor} />
      </View>
      <View className="items-center gap-1">
        <Text variant="title">{view.labels.guestTitle}</Text>
        <Text variant="body" color="muted" className="text-center">
          {view.labels.guestText}
        </Text>
      </View>
      <View className="w-full gap-2">
        <Button label={view.labels.signIn} onPress={view.openLogin} fullWidth />
        <Button label={view.labels.register} variant="outline" onPress={view.openRegister} fullWidth />
      </View>
    </View>
  );
}
