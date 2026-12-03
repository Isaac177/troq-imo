import { View } from 'react-native';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import SavedScreen from '@/screens/favorites/SavedScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import SignInScreen from '@/screens/login/SignInScreen';
import MessagesScreen from '@/screens/messages/MessagesScreen';
import NotificationsScreen from '@/screens/notifications/NotificationsScreen';
import TripsScreen from '@/screens/trips/TripsScreen';
import PostScreen from '@/components/post/PostScreen';
import TabBar from '@/components/navigation/TabBar';
import { useAppShell } from '@/hooks/navigation/useAppShell';

export default function AppShell() {
  const shell = useAppShell();

  if (shell.loading) return <BootScreen />;

  return (
    <View className="flex-1 bg-background">
      {shell.tab === 'home' ? <HomeScreen onOpenNotifications={shell.openNotifications} onCategoriesChange={shell.setCategoriesOpen} onOpenPost={shell.openPost} /> : null}
      {shell.needsLogin ? <SignInScreen kind={shell.promptKind} /> : null}
      {shell.tab === 'trips' && shell.authenticated ? <TripsScreen /> : null}
      {shell.tab === 'saved' && shell.authenticated ? <SavedScreen /> : null}
      {shell.tab === 'messages' && shell.authenticated ? <MessagesScreen /> : null}
      {shell.tab === 'notifications' && shell.authenticated ? <NotificationsScreen /> : null}
      {shell.tab === 'account' && shell.authenticated ? <AccountScreen /> : null}
      {shell.postId ? <PostScreen listingId={shell.postId} onClose={shell.closePost} /> : null}
      {shell.immersive ? null : <TabBar selected={shell.tab} onSelect={shell.changeTab} />}
    </View>
  );
}
