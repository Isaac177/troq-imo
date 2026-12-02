import { Column, Row, Spacer, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import Divider from '@/components/common/Divider';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { SavedItemRowModel } from '@/types/favorites/favorites';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  row: SavedItemRowModel;
};

export default function SavedItemRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <Column spacing={0} style={{ width: '100%' }}>
      <Row spacing={8} alignment="center" style={{ paddingVertical: 12, paddingHorizontal: 12 }}>
        <Column spacing={2}>
          <Text textStyle={{ color: colors.foreground, fontSize: 14, fontFamily: plusJakartaSans['600'] }}>{row.name}</Text>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.meta}</Text>
        </Column>
        <Spacer flexible />
        <AppButton
          label={row.removeLabel}
          variant="outline"
          busy={row.removing}
          disabled={row.removing}
          onPress={row.onRemove}
        />
      </Row>
      {row.last ? null : <Divider color={colors.border} />}
    </Column>
  );
}
