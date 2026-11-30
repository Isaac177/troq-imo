import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from '@mungini/i18n';
import { useSession } from '@mungini/session';
import { useDebouncedValue } from '@mungini/ui-web';
import { formatDay } from '@mungini/utils';
import { listAdminUsers, type AdminUserCounts, type AdminUserSummary } from '@/services/admin/users.api';

const PAGE_SIZE = 10;

export type UserTab = 'all' | 'hosts' | 'users';

export const useUsers = () => {
  const { t } = useTranslation('adminUsers');
  const text = t as unknown as (key: string, options?: Record<string, unknown>) => string;
  const { client, city } = useSession();
  const [tab, setTab] = useState<UserTab>('all');
  const [search, setSearch] = useState('');
  const term = useDebouncedValue(search, 250);
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<AdminUserSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<AdminUserCounts>({ all: 0, hosts: 0, users: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [timezone, setTimezone] = useState('UTC');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    setPage(1);
  }, [tab, term]);

  useEffect(() => {
    let active = true;
    void client.api.GET('/api/public/cities').then(({ data }) => {
      const match = data?.data.find((item) => item.code === city);
      if (active && match) setTimezone(match.timezone);
    }).catch(() => undefined);
    return () => {
      active = false;
    };
  }, [client, city]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    void listAdminUsers(client, tab, term, page, PAGE_SIZE).then((result) => {
      if (!active) return;
      setLoading(false);
      if (result.error || !result.data) {
        setError(text('error'));
        return;
      }
      setItems(result.data.items);
      setTotal(result.data.total);
      setCounts(result.data.counts);
    });
    return () => {
      active = false;
    };
  }, [client, tab, term, page, city, version, text]);

  const tabs = useMemo(() => [
    { value: 'all', label: text('tabAll'), count: counts.all },
    { value: 'hosts', label: text('tabHosts'), count: counts.hosts },
    { value: 'users', label: text('tabUsers'), count: counts.users },
  ], [counts, text]);

  return {
    tab, setTab: (value: string) => setTab(value as UserTab), tabs, search, setSearch, page, setPage, pageSize: PAGE_SIZE,
    items, total, loading, error, selectedId, openUser: (user: AdminUserSummary) => setSelectedId(user.id), closeUser: () => setSelectedId(null),
    refresh: () => setVersion((value) => value + 1),
    displayName: (user: AdminUserSummary) => [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email || user.phone || text('unnamed'),
    contact: (user: AdminUserSummary) => user.email || user.phone || '',
    joined: (user: AdminUserSummary) => formatDay(user.createdAt, timezone),
    lastLogin: (user: AdminUserSummary) => (user.lastLoginAt ? formatDay(user.lastLoginAt, timezone) : text('never')),
    ownersLabel: (count: number) => text('ownersCount', { count }),
    permissionsLabel: (count: number) => text('permissionsCount', { count }),
    statusLabel: (status: string) => text(`statuses.${status}`),
    labels: {
      title: text('title'), subtitle: text('subtitle'), search: text('search'), tabsLabel: text('tabsLabel'), empty: text('empty'),
      colUser: text('colUser'), colRole: text('colRole'), colStatus: text('colStatus'), colJoined: text('colJoined'), colLastLogin: text('colLastLogin'),
      roleHost: text('roleHost'), roleStaff: text('roleStaff'), roleUser: text('roleUser'), open: text('open'),
    },
  };
};
