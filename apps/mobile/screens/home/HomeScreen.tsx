import { View } from 'react-native';
import { Screen } from '@mungini/ui-native';
import CategoriesScreen from '@/components/home/categories/CategoriesScreen';
import CitySheet from '@/components/home/CitySheet';
import FiltersSheet from '@/components/home/filters/FiltersSheet';
import HomeList from '@/components/home/HomeList';
import HomeTopBar from '@/components/home/HomeTopBar';
import { useHomeScreen } from '@/hooks/home/useHomeScreen';

type Props = {
  onOpenNotifications: () => void;
  onCategoriesChange: (open: boolean) => void;
  onOpenPost: (id: string) => void;
};

export default function HomeScreen({ onOpenNotifications, onCategoriesChange, onOpenPost }: Props) {
  const view = useHomeScreen(onCategoriesChange);

  return (
    <View className="flex-1">
      <Screen scroll={false}>
        <HomeTopBar view={view} onOpenNotifications={onOpenNotifications} />
        <HomeList view={view} onOpenPost={onOpenPost} />
        <CitySheet view={view} />
        <FiltersSheet view={view} />
      </Screen>
      {view.categoriesOpen ? <CategoriesScreen view={view} /> : null}
    </View>
  );
}
