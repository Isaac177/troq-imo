import { Row, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import { useRecordNumber } from '@/hooks/common/useRecordNumber';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  value: string;
};

export default function RecordNumber({ value }: Props) {
  const colors = useThemeColors();
  const view = useRecordNumber(value);

  return (
    <Row spacing={6} alignment="center" style={{ paddingTop: 2 }}>
      <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.label}</Text>
      <Text textStyle={{ color: colors.foreground, fontSize: 12, fontFamily: view.valueFontFamily }}>
        {value}
      </Text>
      <AppButton label={view.buttonLabel} variant="outline" onPress={view.copy} />
    </Row>
  );
}
