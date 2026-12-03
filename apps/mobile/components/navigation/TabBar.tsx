import { Fragment } from 'react';
import { View } from 'react-native';
import TabBarItem from '@/components/navigation/TabBarItem';
import TabBarPostButton from '@/components/navigation/TabBarPostButton';
import { useTabBar } from '@/hooks/navigation/useTabBar';
import type { ShellTab } from '@/types/navigation/shellTabs';

type Props = {
  selected: ShellTab;
  onSelect: (tab: ShellTab) => void;
  onPost: () => void;
};

export default function TabBar({ selected, onSelect, onPost }: Props) {
  const bar = useTabBar({ selected, onSelect, onPost });
  const middle = Math.floor(bar.tabs.length / 2);

  return (
    <View accessibilityRole="tablist" className="rounded-t-3xl border-x border-t border-border bg-card px-3" style={{ paddingBottom: bar.bottomInset }}>
      <View className="flex-row">
        {bar.tabs.map((tab, index) => (
          <Fragment key={tab.value}>
            {index === middle ? <TabBarPostButton label={bar.postLabel} onPress={bar.post} /> : null}
            <TabBarItem label={tab.label} icon={tab.icon} active={tab.active} badge={tab.badge} onSelect={tab.select} />
          </Fragment>
        ))}
      </View>
    </View>
  );
}
