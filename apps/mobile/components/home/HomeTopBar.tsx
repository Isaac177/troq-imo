import { View } from 'react-native';
import { BrandLogo, Bell, IconButton, LayoutGrid, Mail } from '@mungini/ui-native';
import CityButton from '@/components/home/CityButton';
import SearchField from '@/components/home/SearchField';
import ThemeToggleButton from '@/components/home/ThemeToggleButton';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
  onOpenNotifications: () => void;
  onOpenMessages: () => void;
  messagesLabel: string;
};

export default function HomeTopBar({ view, onOpenNotifications, onOpenMessages, messagesLabel }: Props) {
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
        <IconButton icon={LayoutGrid} label={view.labels.allCategories} onPress={view.openCategories} />
        <SearchField
          value={view.draft}
          placeholder={view.labels.searchPlaceholder}
          findLabel={view.labels.find}
          onChange={view.setDraft}
          onSubmit={view.submitSearch}
        />
        <IconButton icon={Mail} label={messagesLabel} onPress={onOpenMessages} />
      </View>
    </View>
  );
}
