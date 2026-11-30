import { Search } from 'lucide-react';
import { EmptyState, Input, PagedTable, Section, StatusDot, TonePill, UnderlineTabs, type TableColumn } from '@mungini/ui-web';
import UserAccessDrawer from '@/components/users/UserAccessDrawer';
import { useUsers } from '@/hooks/users/useUsers';
import type { AdminUserSummary } from '@/services/admin/users.api';

export default function UsersView() {
  const view = useUsers();

  const columns: TableColumn<AdminUserSummary>[] = [
    {
      key: 'user',
      header: view.labels.colUser,
      cell: (row) => (
        <div className="min-w-0">
          <p className="truncate font-medium text-foreground">{view.displayName(row)}</p>
          <p className="truncate text-label text-muted-foreground">{view.contact(row)}</p>
        </div>
      ),
    },
    {
      key: 'role',
      header: view.labels.colRole,
      cell: (row) => (
        <div className="flex flex-wrap gap-1">
          {row.ownerCount > 0 ? <TonePill tone="info" label={`${view.labels.roleHost} · ${view.ownersLabel(row.ownerCount)}`} /> : <TonePill tone="muted" label={view.labels.roleUser} />}
          {row.platformPermissionCount > 0 ? <TonePill tone="primary" label={`${view.labels.roleStaff} · ${view.permissionsLabel(row.platformPermissionCount)}`} /> : null}
        </div>
      ),
    },
    {
      key: 'status',
      header: view.labels.colStatus,
      cell: (row) => <StatusDot tone={row.status === 'ACTIVE' ? 'success' : 'danger'} label={view.statusLabel(row.status)} />,
      hideBelow: 'sm',
    },
    {
      key: 'joined',
      header: view.labels.colJoined,
      cell: (row) => <span className="whitespace-nowrap tabular-nums">{view.joined(row)}</span>,
      hideBelow: 'md',
    },
    {
      key: 'lastLogin',
      header: view.labels.colLastLogin,
      cell: (row) => <span className="whitespace-nowrap tabular-nums text-muted-foreground">{view.lastLogin(row)}</span>,
      hideBelow: 'lg',
    },
  ];

  return (
    <>
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <div className="w-full sm:w-[260px]">
            <Input type="search" value={view.search} onChange={(event) => view.setSearch(event.target.value)} placeholder={view.labels.search} aria-label={view.labels.search} leadingIcon={<Search />} />
          </div>
        }
      >
        <UnderlineTabs items={view.tabs} value={view.tab} onChange={view.setTab} ariaLabel={view.labels.tabsLabel} className="mb-3" />
        {view.error ? <p role="alert" className="mb-2 text-label text-destructive">{view.error}</p> : null}
        <PagedTable
          rows={view.items}
          columns={columns}
          getRowId={(row) => row.id}
          page={view.page}
          pageSize={view.pageSize}
          total={view.total}
          onPageChange={view.setPage}
          ariaLabel={view.labels.title}
          loading={view.loading}
          onRowClick={view.openUser}
          emptyState={<EmptyState title={view.labels.empty} />}
        />
      </Section>
      <UserAccessDrawer userId={view.selectedId} onClose={view.closeUser} onSaved={view.refresh} />
    </>
  );
}
