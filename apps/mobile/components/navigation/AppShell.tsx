import { View } from 'react-native';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import DevicePostsScreen from '@/screens/device/DevicePostsScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import SignInScreen from '@/screens/login/SignInScreen';
import MessagesScreen from '@/screens/messages/MessagesScreen';
import NotificationsScreen from '@/screens/notifications/NotificationsScreen';
import PostScreen from '@/components/post/PostScreen';
import SellerScreen from '@/screens/sellers/SellerScreen';
import TabBar from '@/components/navigation/TabBar';
import { useAppShell } from '@/hooks/navigation/useAppShell';

export default function AppShell() {
  const shell = useAppShell();

  if (shell.loading) return <BootScreen />;

  return (
    <View className="flex-1 bg-background">
      {shell.tab === 'home' ? <HomeScreen onOpenNotifications={shell.openNotifications} onCategoriesChange={shell.setCategoriesOpen} onOpenPost={shell.openPost} /> : null}
      {shell.needsLogin ? <SignInScreen kind={shell.promptKind} title={shell.title} onOpenNotifications={shell.tab === 'notifications' ? undefined : shell.openNotifications} /> : null}
      {shell.tab === 'recent' ? <DevicePostsScreen source="views" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'saved' ? <DevicePostsScreen source="favorites" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'messages' && shell.authenticated ? <MessagesScreen /> : null}
      {shell.tab === 'notifications' && shell.authenticated ? <NotificationsScreen /> : null}
      {shell.tab === 'account' ? <AccountScreen onOpenNotifications={shell.openNotifications} /> : null}
      {shell.stack.map((route, index) =>
        route.kind === 'post' ? (
          <PostScreen key={`post-${route.id}-${index}`} listingId={route.id} onClose={shell.closeTop} onOpenSeller={shell.openSeller} />
        ) : (
          <SellerScreen key={`seller-${route.id}-${index}`} sellerId={route.id} onClose={shell.closeTop} onOpenPost={shell.openPost} />
        ),
      )}
      {shell.immersive ? null : <TabBar selected={shell.tab} onSelect={shell.changeTab} />}
    </View>
  );
}
