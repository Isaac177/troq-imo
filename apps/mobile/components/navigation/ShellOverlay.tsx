import CategoryScreen from '@/screens/categories/CategoryScreen';
import ChatScreen from '@/screens/messages/ChatScreen';
import FollowingScreen from '@/screens/account/FollowingScreen';
import DraftsScreen from '@/screens/host/DraftsScreen';
import HostContactScreen from '@/screens/host/HostContactScreen';
import HostPostScreen from '@/screens/host/HostPostScreen';
import InvitationsScreen from '@/screens/account/InvitationsScreen';
import MyPostsScreen from '@/screens/host/MyPostsScreen';
import PostEditorScreen from '@/screens/host/PostEditorScreen';
import PostScreen from '@/components/post/PostScreen';
import NotificationSettingsScreen from '@/screens/account/NotificationSettingsScreen';
import PrivacyScreen from '@/screens/account/PrivacyScreen';
import SecurityScreen from '@/screens/account/SecurityScreen';
import SearchScreen from '@/screens/search/SearchScreen';
import SellerScreen from '@/screens/sellers/SellerScreen';
import type { AppShellView } from '@/hooks/navigation/useAppShell';
import type { ShellRoute } from '@/types/navigation/routes';

type Props = { shell: AppShellView; route: ShellRoute; index: number };

export default function ShellOverlay({ shell, route, index }: Props) {
  const ownerId = shell.host.ownerId;
  const key = `${route.kind}-${route.id}-${index}`;

  switch (route.kind) {
    case 'post':
      return <PostScreen key={key} listingId={route.id} onClose={shell.closeTop} onOpenSeller={shell.openSeller} onOpenChat={shell.openChat} />;
    case 'search':
      return <SearchScreen key={key} onClose={shell.closeTop} onOpenPost={shell.openPost} />;
    case 'category':
      return <CategoryScreen key={key} code={route.id} onClose={shell.closeTop} onOpenPost={shell.openPost} onOpenCategory={shell.openCategory} />;
    case 'seller':
      return <SellerScreen key={key} sellerId={route.id} onClose={shell.closeTop} onOpenPost={shell.openPost} />;
    case 'following':
      return <FollowingScreen key={key} onClose={shell.closeTop} onOpenSeller={shell.openSeller} />;
    case 'security':
      return <SecurityScreen key={key} onClose={shell.closeTop} />;
    case 'invitations':
      return <InvitationsScreen key={key} onClose={shell.closeTop} />;
    case 'notification-settings':
      return <NotificationSettingsScreen key={key} scope={route.id === 'posts' ? 'posts' : 'account'} onClose={shell.closeTop} />;
    case 'privacy':
      return <PrivacyScreen key={key} onClose={shell.closeTop} />;
    case 'post-edit':
      return ownerId ? <PostEditorScreen key={key} ownerId={ownerId} listingId={route.id === 'new' ? null : route.id} onClose={shell.closeTop} onSubmitted={shell.afterSubmit} /> : null;
    case 'my-posts':
      return ownerId ? <MyPostsScreen key={key} ownerId={ownerId} onClose={shell.closeTop} onOpen={shell.openMyPost} onEdit={shell.editPost} onCreate={shell.openPostFlow} onOpenNotifications={shell.openPostNotifications} /> : null;
    case 'drafts':
      return <DraftsScreen key={key} onClose={shell.closeTop} onEdit={shell.editPost} />;
    case 'my-post':
      return ownerId ? <HostPostScreen key={key} ownerId={ownerId} listingId={route.id} onClose={shell.closeTop} onEdit={shell.editPost} onViewPublic={shell.openPost} /> : null;
    case 'host-contact':
      return ownerId ? <HostContactScreen key={key} ownerId={ownerId} onClose={shell.closeTop} /> : null;
    case 'host-chat':
      return <ChatScreen key={key} conversationId={route.id} host onClose={shell.closeTop} />;
    default:
      return <ChatScreen key={key} conversationId={route.id} onClose={shell.closeTop} />;
  }
}
