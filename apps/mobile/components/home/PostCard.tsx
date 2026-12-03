import { View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import type { HomeCard } from '@/types/home/home';

type Props = {
  card: HomeCard;
  noPhoto: string;
};

export default function PostCard({ card, noPhoto }: Props) {
  return (
    <View className="w-full gap-2 px-1.5 pb-5">
      <RemoteImage uri={card.coverUrl} label={card.title} fallback={noPhoto} className="aspect-square w-full rounded-card" />
      <View className="gap-0.5">
        <Text variant="bodyStrong" numberOfLines={2}>
          {card.title}
        </Text>
        <Text variant="bodySemibold" color="count">
          {card.price}
        </Text>
        <Text variant="label" color="muted" numberOfLines={1}>
          {card.place}
        </Text>
        {card.facts ? (
          <Text variant="label" color="muted" numberOfLines={1}>
            {card.facts}
          </Text>
        ) : null}
        {card.posted ? (
          <Text variant="label" color="muted" numberOfLines={1}>
            {card.posted}
          </Text>
        ) : null}
      </View>
    </View>
  );
}
