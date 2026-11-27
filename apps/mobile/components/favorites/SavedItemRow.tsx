import { StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/common/AppButton';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { SavedItemRowModel } from '@/types/favorites/favorites';

type Props = {
  row: SavedItemRowModel;
};

export default function SavedItemRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.row,
        row.last ? null : { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
      ]}
    >
      <View style={styles.body}>
        <Text style={[styles.name, { color: colors.foreground }]}>{row.name}</Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{row.meta}</Text>
      </View>
      <AppButton
        label={row.removeLabel}
        variant="outline"
        busy={row.removing}
        disabled={row.removing}
        onPress={row.onRemove}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
  },
  meta: {
    fontSize: 11,
  },
});
