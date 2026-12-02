import { Column, Row, Spacer, Text } from '@expo/ui';
import AppButton from '@/components/common/AppButton';
import Divider from '@/components/common/Divider';
import { useAppHeader } from '@/hooks/navigation/useAppHeader';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { plusJakartaSans } from '@/theme/typography';

export default function AppHeader() {
  const view = useAppHeader();
  const colors = useThemeColors();

  return (
    <Column spacing={0} style={{ width: '100%' }}>
      <Row spacing={12} alignment="center" style={{ paddingHorizontal: 16, paddingVertical: 8 }}>
        <Column spacing={1}>
          <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{view.appName}</Text>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{view.userLine}</Text>
        </Column>
        <Spacer flexible />
        <AppButton label={view.signOutLabel} variant="outline" onPress={view.signOut} />
      </Row>
      <Divider color={colors.border} />
    </Column>
  );
}
