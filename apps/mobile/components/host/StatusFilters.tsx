import { ScrollView } from 'react-native';
import { OptionChip } from '@mungini/ui-native';

type Props = { items: { value: string; label: string }[]; value: string; onChange: (value: string) => void };

export default function StatusFilters({ items, value, onChange }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="gap-2 px-4 py-2">
      {items.map((item) => (
        <OptionChip key={item.value} label={item.label} selected={item.value === value} onToggle={() => onChange(item.value)} />
      ))}
    </ScrollView>
  );
}
