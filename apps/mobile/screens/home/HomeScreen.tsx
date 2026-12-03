import { View } from 'react-native';
import { Screen } from '@mungini/ui-native';
import CategoriesScreen from '@/components/home/categories/CategoriesScreen';
import CitySheet from '@/components/home/CitySheet';
import HomeList from '@/components/home/HomeList';
import HomeTopBar from '@/components/home/HomeTopBar';
import { useHomeScreen } from '@/hooks/home/useHomeScreen';

type Props = {
  onOpenNotifications: () => void;
  onCategoriesChange: (open: boolean) => void;
  onOpenPost: (id: string) => void;
  onOpenCategory: (code: string) => void;
};

export default function HomeScreen({ onOpenNotifications, onCategoriesChange, onOpenPost, onOpenCategory }: Props) {
  const view = useHomeScreen(onCategoriesChange, onOpenCategory);

  return (
    <View className="flex-1">
      <Screen scroll={false}>
        <HomeTopBar view={view} onOpenNotifications={onOpenNotifications} />
        <HomeList view={view} onOpenPost={onOpenPost} />
        <CitySheet view={view} />
      </Screen>
      {view.categoriesOpen ? <CategoriesScreen view={view} /> : null}
    </View>
  );
}
