import { useEffect, useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import SavedScreen from '@/screens/favorites/SavedScreen';
import LoginScreen from '@/screens/login/LoginScreen';
import NotificationsScreen from '@/screens/notifications/NotificationsScreen';
import TripsScreen from '@/screens/trips/TripsScreen';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';

const tabs = [
  { value: 'trips', label: 'tabs.trips' },
  { value: 'saved', label: 'tabs.saved' },
  { value: 'notifications', label: 'tabs.notifications' },
  { value: 'account', label: 'tabs.account' },
] as const;

type ShellTab = (typeof tabs)[number]['value'];

export default function AppShell() {
  const { status } = useSession();
  const { t } = useTranslation('mobile');
  const colors = useThemeColors();
  const [tab, setTab] = useState<ShellTab>('trips');

  useEffect(() => subscribeShellNavigation((target) => setTab(target.tab)), []);

  if (status === 'loading') return <BootScreen />;
  if (status !== 'authenticated') return <LoginScreen />;

  const changeTab = (value: ShellTab) => {
    if (value === tab) return;
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setTab(value);
  };

  return (
    <View style={[styles.shell, { backgroundColor: colors.background }]}>
      {tab === 'trips' ? <TripsScreen /> : null}
      {tab === 'saved' ? <SavedScreen /> : null}
      {tab === 'notifications' ? <NotificationsScreen /> : null}
      {tab === 'account' ? <AccountScreen /> : null}
      <SafeAreaView edges={['bottom']} style={{ backgroundColor: colors.background }}>
        <View style={[styles.bar, { borderTopColor: colors.border }]}>
          {tabs.map((item) => {
            const selected = item.value === tab;
            return (
              <Pressable
                key={item.value}
                accessibilityRole="tab"
                accessibilityLabel={t(item.label)}
                accessibilityState={{ selected }}
                onPress={() => changeTab(item.value)}
                style={({ pressed }) => [
                  styles.tab,
                  selected ? { backgroundColor: colors.muted } : null,
                  pressed ? styles.pressed : null,
                ]}
              >
                <Text style={[styles.label, { color: selected ? colors.primary : colors.mutedForeground }]}>
                  {t(item.label)}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
  bar: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  tab: {
    flex: 1,
    minHeight: 36,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
  },
  pressed: {
    opacity: 0.75,
  },
});
