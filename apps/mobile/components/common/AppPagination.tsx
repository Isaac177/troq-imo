import { Column, Row, Spacer, Text, TextInput } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import Divider from '@/components/common/Divider';
import { useAppPagination } from '@/hooks/pagination/useAppPagination';
import type { PaginationModel } from '@/types/pagination/pagination';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  pagination: PaginationModel;
};

export default function AppPagination({ pagination }: Props) {
  const view = useAppPagination(pagination);

  return (
    <Column spacing={10} style={{ width: '100%' }}>
      <Divider color={view.colors.border} />
      <Row spacing={6} alignment="center">
        <AppButton
          label={pagination.previousLabel}
          variant="outline"
          disabled={!pagination.canPrevious}
          onPress={pagination.onPrevious}
        />
        <Spacer flexible />
        <Text textStyle={{ color: view.colors.mutedForeground, fontSize: 11, fontFamily: plusJakartaSans['500'] }}>
          {view.pageLabel}
        </Text>
        <Spacer flexible />
        <AppButton label={pagination.nextLabel} variant="outline" disabled={!pagination.canNext} onPress={pagination.onNext} />
      </Row>
      <Row spacing={8} alignment="center">
        <Spacer flexible />
        <Text textStyle={{ color: view.colors.mutedForeground, fontSize: 11, fontFamily: plusJakartaSans['500'] }}>
          {view.jumpLabel}
        </Text>
        <TextInput
          value={view.jumpInput.value}
          onChangeText={view.jumpInput.onChangeText}
          keyboardType="number-pad"
          onSubmitEditing={view.submit}
          editable={!pagination.disabled}
          style={{
            width: 50,
            height: 36,
            borderWidth: 1,
            borderRadius: 8,
            paddingHorizontal: 8,
            borderColor: view.colors.border,
            backgroundColor: view.colors.background,
          }}
          textStyle={{ fontFamily: plusJakartaSans['400'], color: view.colors.foreground, fontSize: 12, textAlign: 'center' }}
        />
        <AppButton label={view.goLabel} variant="outline" disabled={pagination.disabled} onPress={view.submit} />
        <Spacer flexible />
      </Row>
    </Column>
  );
}
