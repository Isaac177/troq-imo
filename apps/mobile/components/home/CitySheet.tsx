import { Sheet, SheetOption } from '@mungini/ui-native';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
};

export default function CitySheet({ view }: Props) {
  return (
    <Sheet visible={view.cityOpen} title={view.labels.chooseCity} closeLabel={view.labels.close} onClose={view.closeCity}>
      {view.cityOptions.map((option) => (
        <SheetOption key={option.value} label={option.label} selected={option.value === view.city} onPress={() => view.changeCity(option.value)} />
      ))}
    </Sheet>
  );
}
