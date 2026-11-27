import { StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { AccountFact } from '@/types/account/account';

type Props = {
  fact: AccountFact;
};

export default function AccountFactRow({ fact }: Props) {
  const colors = useThemeColors();

  return (
    <View
      style={[
        styles.row,
        fact.last ? null : { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
      ]}
    >
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{fact.label}</Text>
      <Text
        style={[styles.value, { color: fact.missing ? colors.mutedForeground : colors.foreground }]}
        numberOfLines={2}
      >
        {fact.value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 36,
  },
  label: {
    fontSize: 11,
  },
  value: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '500',
    textAlign: 'right',
  },
});
