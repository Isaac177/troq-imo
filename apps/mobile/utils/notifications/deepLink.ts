export type ShellTab = 'trips' | 'saved' | 'notifications' | 'account';

export type ShellTarget = { tab: ShellTab; reservationId?: string };

const parse = (link: string) => {
  const [path = '', query = ''] = link.split('?');
  return { path, params: new URLSearchParams(query) };
};

export const resolveShellTarget = (link: string | null | undefined): ShellTarget | null => {
  if (!link || !link.startsWith('/') || link.startsWith('//')) return null;
  const { path, params } = parse(link);
  const segments = path.split('/').filter(Boolean);
  const [head, id] = segments;
  if (head === 'trips') return { tab: 'trips', reservationId: id ?? params.get('reservation') ?? undefined };
  if (head === 'favorites') return { tab: 'saved' };
  if (head === 'account') return { tab: 'account' };
  if (head === 'notifications') return { tab: 'notifications' };
  return null;
};
