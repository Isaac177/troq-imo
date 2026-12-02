import { Column, Row, Text } from '@expo/ui';
import Divider from '@/components/common/Divider';
import RecordNumber from '@/components/common/RecordNumber';
import RemoteImage from '@/components/common/RemoteImage';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import type { TripRowModel } from '@/types/trips/trips';
import { plusJakartaSans } from '@/theme/typography';

type Props = {
  row: TripRowModel;
};

export default function TripRow({ row }: Props) {
  const colors = useThemeColors();

  return (
    <Column spacing={0} style={{ width: '100%' }}>
      <Row spacing={8} alignment="start" style={{ paddingVertical: 12, paddingHorizontal: 12 }}>
        <Column style={{ width: 18, paddingTop: 2 }}>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11, textAlign: 'right' }}>{row.number}</Text>
        </Column>
        {row.coverUrl ? <RemoteImage uri={row.coverUrl} label={row.coverLabel} /> : null}
        <Column spacing={2}>
          <Text textStyle={{ color: colors.foreground, fontSize: 14, fontFamily: plusJakartaSans['600'] }}>{row.name}</Text>
          <Text textStyle={{ color: row.statusColor, fontSize: 11, fontFamily: plusJakartaSans['600'] }}>{row.status}</Text>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.unit}</Text>
          <RecordNumber value={row.recordNumber} />
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.stay}</Text>
          <Text textStyle={{ fontFamily: plusJakartaSans['400'], color: colors.mutedForeground, fontSize: 11 }}>{row.dates}</Text>
          <Text textStyle={{ color: colors.foreground, fontSize: 15, fontFamily: plusJakartaSans['600'] }}>{row.total}</Text>
        </Column>
      </Row>
      {row.last ? null : <Divider color={colors.border} />}
    </Column>
  );
}
