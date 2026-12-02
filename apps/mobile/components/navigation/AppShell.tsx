import { useEffect, useState } from 'react';
import { LayoutAnimation, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSession } from '@mungini/session';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import SavedScreen from '@/screens/favorites/SavedScreen';
import LoginScreen from '@/screens/login/LoginScreen';
import NotificationsScreen from '@/screens/notifications/NotificationsScreen';
import TripsScreen from '@/screens/trips/TripsScreen';
import ShellTabBar from '@/components/navigation/ShellTabBar';
import { useThemeColors } from '@/hooks/theme/useThemeColors';
import { subscribeShellNavigation } from '@/utils/notifications/shellNavigation';
import { type ShellTab } from '@/types/navigation/shellTabs';

export default function AppShell() {
  const { status } = useSession();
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
        <ShellTabBar selected={tab} onSelect={changeTab} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
  },
});
