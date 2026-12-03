import { View } from 'react-native';
import { BrandLogo, Bell, IconButton, LayoutGrid, Mail } from '@mungini/ui-native';
import BadgedIconButton from '@/components/common/BadgedIconButton';
import CityButton from '@/components/home/CityButton';
import SearchField from '@/components/home/SearchField';
import type { HomeScreenView } from '@/hooks/home/useHomeScreen';

type Props = {
  view: HomeScreenView;
  onOpenNotifications: () => void;
  onOpenMessages: () => void;
  messagesLabel: string;
  onOpenSearch: () => void;
};

export default function HomeTopBar({ view, onOpenNotifications, onOpenMessages, messagesLabel, onOpenSearch }: Props) {
  return (
    <View className="gap-2.5 px-4 pb-3 pt-1">
      <View className="flex-row items-center gap-2">
        <View className="flex-1">
          <BrandLogo label={view.labels.appName} height={32} />
        </View>
        <CityButton label={view.cityName} hint={view.labels.chooseCity} onPress={view.openCity} />
        <BadgedIconButton icon={Bell} label={view.labels.notifications} count={view.counts.notifications} onPress={onOpenNotifications} />
        <BadgedIconButton icon={Mail} label={messagesLabel} count={view.counts.messages} onPress={onOpenMessages} />
      </View>
      <View className="flex-row items-center gap-2">
        <IconButton icon={LayoutGrid} label={view.labels.allCategories} onPress={view.openCategories} />
        <SearchField placeholder={view.labels.searchPlaceholder} findLabel={view.labels.find} onPress={onOpenSearch} />
      </View>
    </View>
  );
}
