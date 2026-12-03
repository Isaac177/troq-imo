import { Screen } from '@mungini/ui-native';
import CategorySheet from '@/components/home/CategorySheet';
import CitySheet from '@/components/home/CitySheet';
import HomeList from '@/components/home/HomeList';
import HomeTopBar from '@/components/home/HomeTopBar';
import { useHomeScreen } from '@/hooks/home/useHomeScreen';

type Props = {
  onOpenNotifications: () => void;
};

export default function HomeScreen({ onOpenNotifications }: Props) {
  const view = useHomeScreen();

  return (
    <Screen scroll={false}>
      <HomeTopBar view={view} onOpenNotifications={onOpenNotifications} />
      <HomeList view={view} />
      <CitySheet view={view} />
      <CategorySheet view={view} />
    </Screen>
  );
}
