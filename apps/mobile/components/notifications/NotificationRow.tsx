import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { NotificationRowModel } from '@/types/notifications/notifications';

type Props = {
  row: NotificationRowModel;
};

export default function NotificationRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.title}. ${row.readLabel}`}
      accessibilityState={{ disabled: row.read }}
      disabled={row.read}
      onPress={row.onPress}
      style={({ pressed }) => [
        styles.row,
        row.last ? null : { borderBottomColor: colors.border, borderBottomWidth: StyleSheet.hairlineWidth },
        pressed && !row.read ? styles.pressed : null,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: row.statusColor }]} />
      <View style={styles.body}>
        <View style={styles.meta}>
          <Text style={[styles.metaText, { color: row.statusColor }]}>{row.readLabel}</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{row.typeLabel}</Text>
          <Text style={[styles.metaText, { color: colors.mutedForeground }]}>{row.priorityLabel}</Text>
        </View>
        <Text style={[styles.title, row.read ? styles.readTitle : null, { color: colors.foreground }]}>
          {row.title}
        </Text>
        <Text style={[styles.bodyText, { color: colors.mutedForeground }]}>{row.body}</Text>
        <Text style={[styles.timestamp, { color: colors.mutedForeground }]}>{row.timestamp}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minHeight: 36,
  },
  pressed: {
    opacity: 0.75,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginTop: 5,
  },
  body: {
    flex: 1,
    gap: 2,
  },
  meta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  metaText: {
    fontSize: 11,
  },
  title: {
    fontSize: 12,
    fontWeight: '600',
  },
  readTitle: {
    fontWeight: '400',
  },
  bodyText: {
    fontSize: 12,
  },
  timestamp: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  },
});
