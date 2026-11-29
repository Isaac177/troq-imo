import { StyleSheet, Text, TextInput, View } from 'react-native';
import AppButton from '@/components/common/AppButton';
import { useAppPagination } from '@/hooks/pagination/useAppPagination';
import type { PaginationModel } from '@/types/pagination/pagination';

type Props = {
  pagination: PaginationModel;
};

export default function AppPagination({ pagination }: Props) {
  const view = useAppPagination(pagination);

  return (
    <View style={[styles.bar, { borderTopColor: view.colors.border }]}>
      <View style={styles.navigation}>
        <AppButton label={pagination.previousLabel} variant="outline" disabled={!pagination.canPrevious} onPress={pagination.onPrevious} />
        <Text style={[styles.page, { color: view.colors.mutedForeground }]}>{pagination.pageLabel} {pagination.page} {view.pageCountLabel}</Text>
        <AppButton label={pagination.nextLabel} variant="outline" disabled={!pagination.canNext} onPress={pagination.onNext} />
      </View>
      <View style={styles.jump}>
        <Text style={[styles.page, { color: view.colors.mutedForeground }]}>{view.jumpLabel}</Text>
        <TextInput accessibilityLabel={view.jumpLabel} keyboardType="number-pad" returnKeyType="done" value={view.draft} onChangeText={view.changeDraft} onSubmitEditing={view.submit} editable={!pagination.disabled} style={[styles.input, { color: view.colors.foreground, borderColor: view.colors.border }]} />
        <AppButton label={view.goLabel} variant="outline" disabled={pagination.disabled} onPress={view.submit} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 10, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
  navigation: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
  jump: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  page: { fontSize: 11, fontWeight: '500' },
  input: { minWidth: 50, height: 36, borderWidth: 1, borderRadius: 8, paddingHorizontal: 8, textAlign: 'center', fontSize: 12 },
});
