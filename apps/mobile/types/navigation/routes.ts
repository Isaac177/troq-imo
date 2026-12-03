export type ShellRouteKind = 'post' | 'search' | 'seller' | 'chat' | 'category' | 'following' | 'security' | 'invitations' | 'privacy' | 'notification-settings' | 'post-edit' | 'my-posts' | 'my-post' | 'drafts' | 'host-chat' | 'host-contact';

export type ShellRoute = { kind: ShellRouteKind; id: string };
