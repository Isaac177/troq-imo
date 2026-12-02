import { Button, Column, Row, Text } from '@expo/ui';
import Divider from '@/components/common/Divider';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { NotificationRowModel } from '@/types/notifications/notifications';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  row: NotificationRowModel;
};

export default function NotificationRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <Column spacing={0} style={{ width: '100%' }}>
      <Button variant="text" disabled={row.read} onPress={row.onPress} style={{ width: '100%', paddingHorizontal: 12, paddingVertical: 10 }}>
        <Row spacing={8} alignment="start">
          <Column style={{ paddingTop: 5 }}>
            <Column style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: row.statusColor }} />
          </Column>
          <Column spacing={2}>
            <Row spacing={8}>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: row.statusColor, fontSize: 11 }}>{row.readLabel}</Text>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.typeLabel}</Text>
              <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.priorityLabel}</Text>
            </Row>
            <Text textStyle={{ color: colors.foreground, fontSize: 12, fontFamily: plusJakartaSans[row.read ? '400' : '600'] }}>{row.title}</Text>
            <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 12 }}>{row.body}</Text>
            <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.timestamp}</Text>
          </Column>
        </Row>
      </Button>
      {row.last ? null : <Divider color={colors.border} />}
    </Column>
  );
}
