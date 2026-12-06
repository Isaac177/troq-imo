import { cn, Num } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Ban, KeyRound, ShieldCheck, UserMinus } from 'lucide-react';
import { Avatar, Button, type TableColumn } from '@mungini/ui-web';
import TeamMemberGrants from '@/components/team/TeamMemberGrants';
import type { TeamView } from '@/hooks/team/useTeam';
import type { InvitationView, MemberView } from '@/services/owner/owner.api';

export const useTeamColumns = (view: TeamView) => {
  const memberColumns: TableColumn<MemberView>[] = [
    {
      key: 'member',
      header: view.labels.member,
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-2">
          <Avatar name={[row.firstName, row.lastName].filter(Boolean).join(' ') || row.email || row.userId} src={row.avatarUrl} size="sm" />
          <div className="min-w-0">
            <p className={cn(textTones.people, 'truncate font-medium')}>{[row.firstName, row.lastName].filter(Boolean).join(' ') || row.email || row.userId}</p>
            {row.email ? <p className="truncate text-label text-muted-foreground">{row.email}</p> : null}
            {!row.isPrimary && view.canManage ? <TeamMemberGrants rows={view.memberGrants(row.userId)} emptyLabel={view.propertyAccess.labels.none} /> : null}
          </div>
        </div>
      ),
    },
    { key: 'role', header: view.labels.owner, cell: (row) => (row.isPrimary ? view.labels.owner : ''), hideBelow: 'sm' },
    { key: 'permissions', header: view.labels.permissions, cell: (row) => <span className="tabular-nums text-muted-foreground"><Num value={row.permissions.length} /></span>, align: 'right', hideBelow: 'sm' },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) =>
        row.isPrimary ? null : (
          <div className="flex justify-end gap-1">
            {view.canManage ? (
              <Button variant="ghost" size="sm" icon={<KeyRound />} collapseLabel aria-label={view.propertyAccess.labels.action} title={view.propertyAccess.labels.action} onClick={() => view.propertyAccess.openFor(row)}>
                {view.propertyAccess.labels.action}
              </Button>
            ) : null}
            <Button variant="ghost" size="sm" icon={<ShieldCheck />} collapseLabel aria-label={view.labels.permissions} title={view.labels.permissions} onClick={() => view.openEditor(row)}>
              {view.labels.permissions}
            </Button>
            <Button variant="ghostDanger" size="sm" icon={<UserMinus />} collapseLabel aria-label={view.labels.remove} title={view.labels.remove} onClick={() => void view.removeMember(row)}>
              {view.labels.remove}
            </Button>
          </div>
        ),
    },
  ];

  const invitationColumns: TableColumn<InvitationView>[] = [
    { key: 'email', header: view.labels.email, cell: (row) => row.email },
    { key: 'permissions', header: view.labels.permissions, cell: (row) => row.permissions.length, align: 'right', hideBelow: 'sm' },
    {
      key: 'actions',
      header: '',
      align: 'right',
      cell: (row) => (
        <Button variant="ghostDanger" size="sm" icon={<Ban />} collapseLabel aria-label={view.labels.revoke} title={view.labels.revoke} onClick={() => void view.revoke(row)}>
          {view.labels.revoke}
        </Button>
      ),
    },
  ];

  return { memberColumns, invitationColumns };
};
