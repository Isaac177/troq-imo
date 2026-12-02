import { Button, Row, Text } from '@expo/ui';
import { StyleSheet, View } from 'react-native';
import ExpoUiHost from '@/components/ui/ExpoUiHost';
import { useShellTabBar } from '@/hooks/navigation/useShellTabBar';
import type { ShellTab } from '@/types/navigation/shellTabs';

type Props = {
  selected: ShellTab;
  onSelect: (tab: ShellTab) => void;
};

export default function ShellTabBar({ selected, onSelect }: Props) {
  const bar = useShellTabBar({ selected });

  return (
    <View style={[styles.bar, { borderTopColor: bar.borderColor }]}>
      <ExpoUiHost style={styles.host} matchContents={{ vertical: true }}>
        <Row spacing={4}>
          {bar.tabs.map((tab) => (
            <Button key={tab.value} variant="text" style={tab.style} onPress={() => onSelect(tab.value)}>
              <Text textStyle={tab.textStyle}>{tab.label}</Text>
            </Button>
          ))}
        </Row>
      </ExpoUiHost>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  host: {
    width: '100%',
  },
});
