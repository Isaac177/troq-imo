import { Text, View } from 'react-native';
import type { CardAttribute } from '@mungini/types';
import { useNativeTheme } from '../theme/useNativeTheme';

type CardAttributesProps = {
  items: CardAttribute[];
  limit?: number;
};

export const CardAttributes = ({ items, limit = 3 }: CardAttributesProps) => {
  const colors = useNativeTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
      {items
        .filter((item) => item.display !== '')
        .slice(0, limit)
        .map((item, index) => (
          <View key={item.key} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexShrink: 1 }}>
            {index > 0 ? <View style={{ width: 1, height: 12, backgroundColor: colors.border }} /> : null}
            <Text numberOfLines={1} style={{ fontSize: 11, color: colors.mutedForeground, flexShrink: 1 }}>
              {item.display}
            </Text>
          </View>
        ))}
    </View>
  );
};
