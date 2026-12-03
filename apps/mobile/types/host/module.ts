export type HostTab = 'overview' | 'posts' | 'messages' | 'more';

export type HostRouteKind = 'my-post' | 'post-edit' | 'drafts' | 'host-chat' | 'chat' | 'host-contact' | 'team' | 'post-notifications' | 'plan' | 'assistant' | 'assistant-task' | 'assistant-credits';

export type HostRoute = { kind: HostRouteKind; id: string };

export type HostEntry = { tab?: HostTab; route?: HostRoute };
