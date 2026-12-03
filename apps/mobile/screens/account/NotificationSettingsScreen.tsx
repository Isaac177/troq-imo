import { ActivityIndicator, ScrollView, View } from 'react-native';
import { Button, Text, useNativeTheme } from '@mungini/ui-native';
import LargeTitle from '@/components/navigation/LargeTitle';
import SectionFrame from '@/components/account/sections/SectionFrame';
import SettingsGroup from '@/components/account/SettingsGroup';
import PreferenceSwitchRow from '@/components/notifications/PreferenceSwitchRow';
import { useNotificationSettingsScreen, type NotificationScope } from '@/hooks/account/useNotificationSettingsScreen';
import { useScrollHeader } from '@/hooks/navigation/useScrollHeader';

type Props = { scope: NotificationScope; onClose: () => void };

export default function NotificationSettingsScreen({ scope, onClose }: Props) {
  const view = useNotificationSettingsScreen(scope);
  const scroll = useScrollHeader();
  const colors = useNativeTheme();

  return (
    <SectionFrame title={view.title} backLabel={view.back} scrollY={scroll.scrollY} onClose={onClose}>
      <ScrollView onScroll={scroll.onScroll} scrollEventThrottle={16} showsVerticalScrollIndicator={false} contentContainerClassName="gap-5 pb-8">
        <LargeTitle title={view.title} />
        <Text variant="label" color="muted" className="px-5">
          {view.hint}
        </Text>
        {view.sections.map(({ id, model }) => (
          <View key={id} className="gap-5">
            {model.status === 'loading' ? <ActivityIndicator color={colors.primary} /> : null}
            {model.status === 'error' ? (
              <View className="mx-4 gap-2">
                <Text variant="label" color="destructive">
                  {model.labels.error}
                </Text>
                <Button label={model.labels.retry} variant="outline" onPress={model.retry} />
              </View>
            ) : null}
            {model.saveFailed ? (
              <Text variant="label" color="destructive" className="px-5">
                {model.labels.saveError}
              </Text>
            ) : null}
            {model.status === 'ready' && model.master ? (
              <SettingsGroup title={model.labels.masterTitle}>
                <PreferenceSwitchRow
                  title={model.labels.masterHint}
                  channels={model.labels.channels}
                  values={model.master}
                  disabled={{ inApp: false, push: false, email: false }}
                  onChange={(channel, value) => void model.toggle(model.master!, channel, value)}
                />
              </SettingsGroup>
            ) : null}
            {model.status === 'ready'
              ? model.groups.map((group) => (
                  <SettingsGroup key={group.id} title={group.title}>
                    {group.rows.map((row) => (
                      <PreferenceSwitchRow
                        key={row.preference.eventKey}
                        title={row.label}
                        channels={model.labels.channels}
                        values={{ inApp: row.preference.inApp && !row.masked.inApp, push: row.preference.push && !row.masked.push, email: row.preference.email && !row.masked.email }}
                        disabled={row.masked}
                        onChange={(channel, value) => void model.toggle(row.preference, channel, value)}
                      />
                    ))}
                  </SettingsGroup>
                ))
              : null}
          </View>
        ))}
      </ScrollView>
    </SectionFrame>
  );
}
