import { View } from 'react-native';
import { BrandLogo, Bell, IconButton, LayoutGrid, SlidersHorizontal } from '@mungini/ui-native';
import CityButton from '@/components/home/CityButton';
import SearchField from '@/components/home/SearchField';
import ThemeToggleButton from '@/components/home/ThemeToggleButton';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
  onOpenNotifications: () => void;
};

export default function HomeTopBar({ view, onOpenNotifications }: Props) {
  return (
    <View className="gap-2.5 px-4 pb-3 pt-1">
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <BrandLogo label={view.labels.appName} height={32} />
        </View>
        <CityButton label={view.cityName} hint={view.labels.chooseCity} onPress={view.openCity} />
        <ThemeToggleButton />
        <IconButton icon={Bell} label={view.labels.notifications} onPress={onOpenNotifications} />
      </View>
      <View className="flex-row items-center gap-2">
        <IconButton icon={LayoutGrid} label={view.labels.allCategories} onPress={view.openCategories} active={view.category !== null} />
        <SearchField
          value={view.draft}
          placeholder={view.labels.searchPlaceholder}
          findLabel={view.labels.find}
          onChange={view.setDraft}
          onSubmit={view.submitSearch}
        />
        <IconButton icon={SlidersHorizontal} label={view.labels.filters} onPress={view.openFilters} active={view.advancedCount > 0} />
      </View>
    </View>
  );
}
