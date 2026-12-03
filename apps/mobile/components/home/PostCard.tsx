import { Pressable, View } from 'react-native';
import { RemoteImage, Text } from '@mungini/ui-native';
import FavoriteButton from '@/components/favorites/FavoriteButton';
import type { HomeCard } from '@/types/home/home';

type Props = {
  card: HomeCard;
  noPhoto: string;
  onPress: () => void;
};

export default function PostCard({ card, noPhoto, onPress }: Props) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={card.title} onPress={onPress} className="w-full gap-2 px-1.5 pb-5 duration-200 active:opacity-80">
      <View>
        <RemoteImage uri={card.coverUrl} label={card.title} fallback={noPhoto} className="aspect-square w-full rounded-card" />
        <FavoriteButton listingId={card.id} className="absolute right-2 top-2" />
      </View>
      <View className="gap-0.5">
        <Text variant="bodyStrong" numberOfLines={2}>
          {card.title}
        </Text>
        <Text variant="bodySemibold" color="gold">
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
    </Pressable>
  );
}
