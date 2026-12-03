export type HostTab = 'overview' | 'posts' | 'messages' | 'more';

export type HostRouteKind = 'my-post' | 'post-edit' | 'drafts' | 'host-chat' | 'chat' | 'host-contact' | 'team' | 'plan' | 'assistant' | 'assistant-task';

export type HostRoute = { kind: HostRouteKind; id: string };
