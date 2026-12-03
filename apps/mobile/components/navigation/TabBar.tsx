import { View } from 'react-native';
import TabBarItem from '@/components/navigation/TabBarItem';
import { useTabBar } from '@/hooks/navigation/useTabBar';
import type { ShellTab } from '@/types/navigation/shellTabs';

type Props = {
  selected: ShellTab;
  onSelect: (tab: ShellTab) => void;
};

export default function TabBar({ selected, onSelect }: Props) {
  const bar = useTabBar({ selected, onSelect });

  return (
    <View accessibilityRole="tablist" className="border-t border-border bg-card px-2" style={{ paddingBottom: bar.bottomInset }}>
      <View className="flex-row">
        {bar.tabs.map((tab) => (
          <TabBarItem key={tab.value} label={tab.label} icon={tab.icon} active={tab.active} onSelect={tab.select} />
        ))}
      </View>
    </View>
  );
}
