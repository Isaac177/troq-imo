import { Column, Row, Spacer, Text } from '@expo/ui';
import Divider from '@/components/common/Divider';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { AccountFact } from '@/types/account/account';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  fact: AccountFact;
};

export default function AccountFactRow({ fact }: Props) {
  const colors = useThemeColors();

  return (
    <Column spacing={0} style={{ width: '100%' }}>
      <Row spacing={12} alignment="start" style={{ paddingVertical: 10, paddingHorizontal: 12 }}>
        <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{fact.label}</Text>
        <Spacer flexible />
        <Text
          numberOfLines={2}
          textStyle={{
            color: fact.missing ? colors.mutedForeground : colors.foreground,
            fontSize: 12,
            fontFamily: plusJakartaSans['500'],
            textAlign: 'right',
          }}
        >
          {fact.value}
        </Text>
      </Row>
      {fact.last ? null : <Divider color={colors.border} />}
    </Column>
  );
}
