import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { ChevronRight, Text, type LucideIcon } from '@mungini/ui-native';
import { useSettingsRow } from '@/hooks/account/useSettingsRow';

type Props = {
  label: string;
  icon?: LucideIcon;
  value?: string;
  muted?: boolean;
  trailing?: ReactNode;
  onPress?: () => void;
};

export default function SettingsRow({ label, icon: Icon, value, muted = false, trailing, onPress }: Props) {
  const row = useSettingsRow();

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={value ? `${label}, ${value}` : label}
      disabled={!onPress}
      onPress={onPress}
      className="min-h-12 flex-row items-center gap-3 px-4 py-3 duration-200 active:bg-muted"
    >
      {Icon ? <Icon size={18} color={row.iconColor} /> : null}
      <Text variant="bodyMedium" className="shrink-0">
        {label}
      </Text>
      <View className="min-w-0 flex-1 items-end">
        {trailing ?? (
          <Text variant="body" color={muted ? 'muted' : 'default'} numberOfLines={1}>
            {value}
          </Text>
        )}
      </View>
      {onPress ? <ChevronRight size={16} color={row.chevronColor} /> : null}
    </Pressable>
  );
}
