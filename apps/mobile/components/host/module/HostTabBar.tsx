import { Fragment } from 'react';
import { View } from 'react-native';
import TabBarItem from '@/components/navigation/TabBarItem';
import TabBarPostButton from '@/components/navigation/TabBarPostButton';
import type { HostModuleView } from '@/hooks/host/module/useHostModule';
import { useHostTabBar } from '@/hooks/host/module/useHostTabBar';

export default function HostTabBar({ module }: { module: HostModuleView }) {
  const bar = useHostTabBar(module);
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
