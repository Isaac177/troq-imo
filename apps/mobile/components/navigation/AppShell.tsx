import { View } from 'react-native';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import DevicePostsScreen from '@/screens/device/DevicePostsScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import SignInScreen from '@/screens/login/SignInScreen';
import MessagesScreen from '@/screens/messages/MessagesScreen';
import NotificationsScreen from '@/screens/notifications/NotificationsScreen';
import HostModule from '@/components/host/module/HostModule';
import ShellOverlay from '@/components/navigation/ShellOverlay';
import TabBar from '@/components/navigation/TabBar';
import { useAppShell } from '@/hooks/navigation/useAppShell';

export default function AppShell() {
  const shell = useAppShell();

  if (shell.loading) return <BootScreen />;

  return (
    <View className="flex-1 bg-background">
      {shell.tab === 'home' ? <HomeScreen onOpenNotifications={shell.openNotifications} onOpenMessages={shell.openMessages} messagesLabel={shell.messagesLabel} onCategoriesChange={shell.setCategoriesOpen} onOpenPost={shell.openPost} onOpenCategory={shell.openCategory} onOpenSearch={shell.openSearch} /> : null}
      {shell.needsLogin ? <SignInScreen kind={shell.promptKind} title={shell.title} onOpenNotifications={shell.tab === 'notifications' ? undefined : shell.openNotifications} /> : null}
      {shell.tab === 'recent' ? <DevicePostsScreen source="views" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'saved' ? <DevicePostsScreen source="favorites" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'messages' && shell.authenticated ? <MessagesScreen active={shell.stack.length === 0} onOpenChat={shell.openChat} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'notifications' && shell.authenticated ? <NotificationsScreen /> : null}
      {shell.tab === 'account' ? <AccountScreen onOpenNotifications={shell.openNotifications} onOpenSection={shell.openSection} onOpenHost={shell.openHost} /> : null}
      {shell.stack.map((route, index) => (
        <ShellOverlay key={`${route.kind}-${route.id}-${index}`} shell={shell} route={route} index={index} />
      ))}
      {shell.hostOpen ? <HostModule key={shell.hostKey} entry={shell.hostEntry} onExit={shell.closeHost} onOpenNotifications={shell.openHostNotifications} onOpenPost={(id) => {
          shell.closeHost();
          shell.openPost(id);
        }} /> : null}
      {shell.immersive ? null : <TabBar selected={shell.tab} onSelect={shell.changeTab} onPost={shell.openPostFlow} />}
    </View>
  );
}
