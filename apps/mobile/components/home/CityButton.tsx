import { Pressable } from 'react-native';
import { ChevronDown, MapPin, Text } from '@mungini/ui-native';
import { useCityButton } from '@/hooks/home/useCityButton';

type Props = {
  label: string;
  hint: string;
  onPress: () => void;
};

export default function CityButton({ label, hint, onPress }: Props) {
  const button = useCityButton();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={hint}
      hitSlop={4}
      onPress={onPress}
      className="h-11 max-w-[140px] flex-row items-center gap-1 rounded-full bg-muted px-3 duration-200 active:opacity-70"
    >
      <MapPin size={14} color={button.accent} />
      <Text variant="bodyMedium" numberOfLines={1} className="shrink">
        {label}
      </Text>
      <ChevronDown size={14} color={button.muted} />
    </Pressable>
  );
}
