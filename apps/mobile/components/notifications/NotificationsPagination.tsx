import { StyleSheet, Text, View } from 'react-native';
import AppButton from '@/components/common/AppButton';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { NotificationsPaginationModel } from '@/types/notifications/notifications';

type Props = {
  pagination: NotificationsPaginationModel;
};

export default function NotificationsPagination({ pagination }: Props) {
  const colors = useThemeColors();

  return (
    <View style={[styles.bar, { borderTopColor: colors.border }]}>
      <AppButton
        label={pagination.previousLabel}
        variant="outline"
        disabled={!pagination.canPrevious}
        onPress={pagination.onPrevious}
      />
      <Text style={[styles.page, { color: colors.mutedForeground }]}>
        {pagination.pageLabel} {pagination.page}
      </Text>
      <AppButton
        label={pagination.nextLabel}
        variant="outline"
        disabled={!pagination.canNext}
        onPress={pagination.onNext}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 12,
  },
  page: {
    fontSize: 11,
    fontWeight: '500',
  },
});
