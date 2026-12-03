import { View } from 'react-native';
import AccountScreen from '@/screens/account/AccountScreen';
import BootScreen from '@/screens/boot/BootScreen';
import DevicePostsScreen from '@/screens/device/DevicePostsScreen';
import HomeScreen from '@/screens/home/HomeScreen';
import SignInScreen from '@/screens/login/SignInScreen';
import CategoryScreen from '@/screens/categories/CategoryScreen';
import FollowingScreen from '@/screens/account/FollowingScreen';
import InvitationsScreen from '@/screens/account/InvitationsScreen';
import PrivacyScreen from '@/screens/account/PrivacyScreen';
import SecurityScreen from '@/screens/account/SecurityScreen';
import ChatScreen from '@/screens/messages/ChatScreen';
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
      {shell.tab === 'home' ? <HomeScreen onOpenNotifications={shell.openNotifications} onCategoriesChange={shell.setCategoriesOpen} onOpenPost={shell.openPost} onOpenCategory={shell.openCategory} /> : null}
      {shell.needsLogin ? <SignInScreen kind={shell.promptKind} title={shell.title} onOpenNotifications={shell.tab === 'notifications' ? undefined : shell.openNotifications} /> : null}
      {shell.tab === 'recent' ? <DevicePostsScreen source="views" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'saved' ? <DevicePostsScreen source="favorites" onOpenPost={shell.openPost} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'messages' && shell.authenticated ? <MessagesScreen active={shell.stack.length === 0} onOpenChat={shell.openChat} onOpenNotifications={shell.openNotifications} /> : null}
      {shell.tab === 'notifications' && shell.authenticated ? <NotificationsScreen /> : null}
      {shell.tab === 'account' ? <AccountScreen onOpenNotifications={shell.openNotifications} onOpenSection={shell.openSection} /> : null}
      {shell.stack.map((route, index) =>
        route.kind === 'post' ? (
          <PostScreen key={`post-${route.id}-${index}`} listingId={route.id} onClose={shell.closeTop} onOpenSeller={shell.openSeller} onOpenChat={shell.openChat} />
        ) : route.kind === 'category' ? (
          <CategoryScreen key={`category-${route.id}-${index}`} code={route.id} onClose={shell.closeTop} onOpenPost={shell.openPost} onOpenCategory={shell.openCategory} />
        ) : route.kind === 'seller' ? (
          <SellerScreen key={`seller-${route.id}-${index}`} sellerId={route.id} onClose={shell.closeTop} onOpenPost={shell.openPost} />
        ) : route.kind === 'following' ? (
          <FollowingScreen key={`following-${index}`} onClose={shell.closeTop} onOpenSeller={shell.openSeller} />
        ) : route.kind === 'security' ? (
          <SecurityScreen key={`security-${index}`} onClose={shell.closeTop} />
        ) : route.kind === 'invitations' ? (
          <InvitationsScreen key={`invitations-${index}`} onClose={shell.closeTop} />
        ) : route.kind === 'privacy' ? (
          <PrivacyScreen key={`privacy-${index}`} onClose={shell.closeTop} />
        ) : (
          <ChatScreen key={`chat-${route.id}-${index}`} conversationId={route.id} onClose={shell.closeTop} />
        ),
      )}
      {shell.immersive ? null : <TabBar selected={shell.tab} onSelect={shell.changeTab} />}
    </View>
  );
}
