import { Switch, View } from 'react-native';
import { Text, useNativeTheme } from '@mungini/ui-native';

type Channel = 'inApp' | 'push' | 'email';

type Props = {
  title: string;
  channels: Record<Channel, string>;
  values: Record<Channel, boolean>;
  disabled: Record<Channel, boolean>;
  onChange: (channel: Channel, value: boolean) => void;
};

const ORDER: Channel[] = ['inApp', 'push', 'email'];

export default function PreferenceSwitchRow({ title, channels, values, disabled, onChange }: Props) {
  const colors = useNativeTheme();

  return (
    <View className="gap-2 px-4 py-3">
      <Text variant="bodyMedium">{title}</Text>
      <View className="flex-row justify-between">
        {ORDER.map((channel) => (
          <View key={channel} className="flex-row items-center gap-2">
            <Switch
              accessibilityLabel={`${title}, ${channels[channel]}`}
              value={values[channel]}
              disabled={disabled[channel]}
              onValueChange={(value) => onChange(channel, value)}
              trackColor={{ true: colors.primary, false: colors.border }}
            />
            <Text variant="label" color="muted">
              {channels[channel]}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
