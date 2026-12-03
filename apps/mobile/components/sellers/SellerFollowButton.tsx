import { Bell, BellRing, Button, Text } from '@mungini/ui-native';
import { View } from 'react-native';
import type { SellerScreenView } from '@/hooks/sellers/useSellerScreen';

export default function SellerFollowButton({ follow }: { follow: SellerScreenView['follow'] }) {
  return (
    <View className="gap-1">
      <Button
        label={follow.following ? follow.labels.following : follow.labels.follow}
        variant={follow.following ? 'outline' : 'primary'}
        icon={follow.following ? BellRing : Bell}
        loading={follow.busy}
        onPress={follow.toggle}
        fullWidth
      />
      {follow.failed ? (
        <Text variant="label" color="destructive">
          {follow.labels.failed}
        </Text>
      ) : null}
    </View>
  );
}
