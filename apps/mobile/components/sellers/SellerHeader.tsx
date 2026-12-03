import { View } from 'react-native';
import { BadgeCheck, Building2, RemoteImage, Text, UserRound } from '@mungini/ui-native';
import SellerFollowButton from '@/components/sellers/SellerFollowButton';
import { useSellerHeader } from '@/hooks/sellers/useSellerHeader';
import type { SellerScreenView } from '@/hooks/sellers/useSellerScreen';

export default function SellerHeader({ view }: { view: SellerScreenView }) {
  const header = view.header;
  const style = useSellerHeader();
  if (!header) return null;
  const Icon = header.business ? Building2 : UserRound;

  return (
    <View className="gap-4 px-4 pb-4 pt-2">
      <View className="flex-row items-center gap-4">
        {header.logoUrl ? (
          <RemoteImage uri={header.logoUrl} label={header.name} fallback="" className="size-20 rounded-full" />
        ) : (
          <View className="size-20 items-center justify-center rounded-full bg-muted">
            <Icon size={34} color={style.iconColor} />
          </View>
        )}
        <View className="min-w-0 flex-1 gap-1">
          <Text variant="title" numberOfLines={2}>
            {header.name}
          </Text>
          <View className="flex-row flex-wrap items-center gap-x-3 gap-y-0.5">
            <Text variant="label" color="muted">
              {header.kind}
            </Text>
            {header.verified ? (
              <View className="flex-row items-center gap-1">
                <BadgeCheck size={13} color={style.verifiedColor} />
                <Text variant="labelMedium" color="primary">
                  {view.labels.verified}
                </Text>
              </View>
            ) : null}
          </View>
          <Text variant="label" color="muted">
            {view.labels.memberSince} {header.since}
          </Text>
        </View>
      </View>
      <View className="flex-row gap-3">
        <View className="flex-1 rounded-card bg-muted px-3 py-2">
          <Text variant="title">{header.live}</Text>
          <Text variant="label" color="muted">
            {view.labels.liveOffers}
          </Text>
        </View>
        <View className="flex-1 rounded-card bg-muted px-3 py-2">
          <Text variant="title">{header.followers}</Text>
          <Text variant="label" color="muted">
            {view.labels.followers}
          </Text>
        </View>
      </View>
      <SellerFollowButton follow={view.follow} />
      <Text variant="title" className="pt-2" numberOfLines={2}>
        {view.labels.postsTitle}
      </Text>
    </View>
  );
}
