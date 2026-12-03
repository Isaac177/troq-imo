import { Pressable } from 'react-native';
import { haptic, Heart } from '@mungini/ui-native';
import { useFavoriteButton } from '@/hooks/favorites/useFavoriteButton';

type Props = {
  listingId: string;
  className?: string;
};

export default function FavoriteButton({ listingId, className }: Props) {
  const favorite = useFavoriteButton(listingId);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={favorite.label}
      accessibilityState={{ selected: favorite.active, disabled: !favorite.ready }}
      disabled={!favorite.ready}
      hitSlop={6}
      onPress={() => {
        void haptic.toggle();
        favorite.toggle();
      }}
      className={`size-9 items-center justify-center rounded-full bg-card/90 duration-200 active:opacity-70 ${className ?? ''}`}
    >
      <Heart size={18} color={favorite.color} fill={favorite.active ? favorite.color : 'transparent'} />
    </Pressable>
  );
}
