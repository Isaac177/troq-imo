import { Image, StyleSheet, Text, View } from 'react-native';
import RecordNumber from '@/components/common/RecordNumber';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { TripRowModel } from '@/types/trips/trips';

type Props = {
  row: TripRowModel;
};

export default function TripRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <View style={[styles.row, row.last ? null : { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth }]}>
      <Text style={[styles.number, { color: colors.mutedForeground }]}>{row.number}</Text>
      {row.coverUrl ? (
        <Image source={{ uri: row.coverUrl }} accessibilityLabel={row.coverLabel} style={styles.cover} />
      ) : null}
      <View style={styles.body}>
        <Text style={[styles.name, { color: colors.foreground }]}>{row.name}</Text>
        <Text style={[styles.status, { color: row.statusColor }]}>{row.status}</Text>
        <Text style={[styles.unit, { color: colors.mutedForeground }]}>{row.unit}</Text>
        <RecordNumber value={row.recordNumber} />
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{row.stay}</Text>
        <Text style={[styles.meta, { color: colors.mutedForeground }]}>{row.dates}</Text>
        <Text style={[styles.total, { color: colors.foreground }]}>{row.total}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  number: {
    width: 18,
    textAlign: 'right',
    fontSize: 11,
    paddingTop: 2,
  },
  cover: {
    width: 64,
    height: 64,
    borderRadius: 8,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  name: {
    fontSize: 14,
    fontWeight: '600',
  },
  status: {
    fontSize: 11,
    fontWeight: '600',
  },
  unit: {
    fontSize: 11,
  },
  meta: {
    fontSize: 11,
  },
  total: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 2,
  },
});
