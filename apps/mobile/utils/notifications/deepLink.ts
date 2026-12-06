import type { HostRoute, HostTab } from '@/types/host/module';
import type { ShellTab } from '@/types/navigation/shellTabs';

export type LinkAudience = 'guest' | 'owner' | 'admin';

export type ShellTarget =
  | { kind: 'tab'; tab: ShellTab }
  | { kind: 'post'; id: string }
  | { kind: 'chat'; id: string }
  | { kind: 'seller'; id: string }
  | { kind: 'category'; id: string }
  | { kind: 'search' }
  | { kind: 'host'; tab?: HostTab; route?: HostRoute };

const parse = (link: string) => {
  const [path = '', query = ''] = link.split('?');
  return { segments: path.split('/').filter(Boolean), params: new URLSearchParams(query) };
};

const tab = (value: ShellTab): ShellTarget => ({ kind: 'tab', tab: value });

const guestTarget = (segments: string[], params: URLSearchParams): ShellTarget => {
  const [head, id] = segments;
  if (head === 'favorites') return tab('saved');
  if (head === 'account') return tab('account');
  if (head === 'offers' && id) return { kind: 'post', id };
  if (head === 'messages') {
    const conversation = params.get('conversation');
    return conversation ? { kind: 'chat', id: conversation } : tab('messages');
  }
  return tab('notifications');
};

const ownerTarget = (segments: string[], params: URLSearchParams): ShellTarget => {
  const [head, id] = segments;
  if (head === 'posts') return id ? { kind: 'host', route: { kind: 'my-post', id } } : { kind: 'host', tab: 'posts' };
  if (head === 'messages') {
    const conversation = params.get('conversation');
    return conversation ? { kind: 'host', tab: 'messages', route: { kind: 'host-chat', id: conversation } } : { kind: 'host', tab: 'messages' };
  }
  if (head === 'plan') return { kind: 'host', route: { kind: 'plan', id: 'plan' } };
  if (head === 'team') return { kind: 'host', route: { kind: 'team', id: 'team' } };
  return { kind: 'host', tab: 'overview' };
};

export const resolveShellTarget = (link: string | null | undefined, audience: LinkAudience = 'guest'): ShellTarget | null => {
  if (!link || !link.startsWith('/') || link.startsWith('//') || link.includes('\\')) return null;
  const { segments, params } = parse(link);
  if (audience === 'admin') return null;
  return audience === 'owner' ? ownerTarget(segments, params) : guestTarget(segments, params);
};

export const audienceOf = (value: unknown): LinkAudience => (value === 'owner' || value === 'admin' ? value : 'guest');
