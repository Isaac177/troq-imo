import { Platform, StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/common/AppButton';
import { useRecordNumber } from '@/hooks/common/useRecordNumber';
import { useThemeColors } from '@/hooks/theme/useThemeColors';

type Props = {
  value: string;
};

export default function RecordNumber({ value }: Props) {
  const colors = useThemeColors();
  const view = useRecordNumber(value);

  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: colors.mutedForeground }]}>{view.label}</Text>
      <Text selectable style={[styles.value, { color: colors.foreground }]}>
        {value}
      </Text>
      <AppButton
        label={view.buttonLabel}
        variant="outline"
        onPress={view.copy}
        accessibilityLabel={view.buttonLabel}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
  },
  label: {
    fontSize: 11,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
  },
});
