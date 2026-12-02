import { Button, Row, ScrollView, Text } from '@expo/ui';
import { useChipRow } from '@/hooks/common/useChipRow';
import type { ChipOption } from '@/types/ui/options';

type Props = {
  options: ChipOption[];
  value: string;
  onChange: (value: string) => void;
};

export default function ChipRow({ options, value, onChange }: Props) {
  const row = useChipRow({ options, value, onChange });

  return (
    <ScrollView direction="horizontal" showsIndicators={false}>
      <Row spacing={8} style={{ paddingRight: 16 }}>
        {row.chips.map((chip) => (
          <Button key={chip.key} variant="filled" style={chip.style} onPress={chip.onPress}>
            <Text textStyle={chip.textStyle}>{chip.label}</Text>
          </Button>
        ))}
      </Row>
    </ScrollView>
  );
}
