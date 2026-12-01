import { Plus } from 'lucide-react';
import { Button, Checkbox, Dialog, EmptyState, Input, PagedTable, Section, Select, UnderlineTabs } from '@mungini/ui-web';
import TeamAgreementPanel from '@/components/team/TeamAgreementPanel';
import TeamPropertyAccessDialog from '@/components/team/TeamPropertyAccessDialog';
import TeamTransfersPanel from '@/components/team/TeamTransfersPanel';
import { useTeam } from '@/hooks/team/useTeam';
import { useTeamColumns } from '@/hooks/team/useTeamColumns';
import { useTeamTabs } from '@/hooks/team/useTeamTabs';

export default function TeamView() {
  const view = useTeam();
  const { memberColumns, invitationColumns } = useTeamColumns(view);
  const tabs = useTeamTabs(view, view.labels.title);

  return (
    <div className="flex flex-col gap-4 md:gap-6">
      <Section
        title={view.labels.title}
        description={view.labels.subtitle}
        actions={
          <div className="flex items-center gap-2">
            {view.owners.length > 1 ? (
              <div className="w-[160px]">
                <Select
                  options={view.owners.map((owner) => ({ value: owner.ownerId, label: owner.displayName }))}
                  value={view.ownerId}
                  onValueChange={view.setOwnerId}
                  ariaLabel={view.labels.title}
                />
              </div>
            ) : null}
            <Button variant="primary" size="sm" icon={<Plus />} collapseLabel onClick={() => view.setInviteOpen(true)} aria-label={view.labels.invite} title={view.labels.invite}>
              {view.labels.invite}
            </Button>
          </div>
        }
      >
        {view.error ? <p className="text-label text-destructive">{view.error}</p> : null}
        {view.notice ? <p className="text-label text-muted-foreground">{view.notice}</p> : null}
        <div className="flex flex-col gap-4">
          <UnderlineTabs items={tabs.items} value={tabs.tab} onChange={tabs.choose} ariaLabel={tabs.label} />
          {tabs.tab === 'members' ? (
            <div className="animate-rise">
              <PagedTable
                rows={view.members}
                columns={memberColumns}
                getRowId={(row) => row.userId}
                page={view.memberPage}
                pageSize={view.pageSize}
                total={view.memberTotal}
                onPageChange={view.setMemberPage}
                ariaLabel={view.labels.members}
                loading={view.loading}
                emptyState={<EmptyState title={view.labels.membersEmpty} />}
              />
            </div>
          ) : null}
          {tabs.tab === 'invitations' ? (
            <div className="animate-rise">
              <PagedTable
                rows={view.invitations}
                columns={invitationColumns}
                getRowId={(row) => row.id}
                page={view.invitationPage}
                pageSize={view.pageSize}
                total={view.invitationTotal}
                onPageChange={view.setInvitationPage}
                ariaLabel={view.labels.invitations}
                loading={view.loading}
                emptyState={<EmptyState title={view.labels.inviteEmpty} />}
              />
            </div>
          ) : null}
        </div>
      </Section>

      {tabs.tab === 'agreement' ? <TeamAgreementPanel view={view.agreement} /> : null}
      {tabs.tab === 'transfers' ? <TeamTransfersPanel view={view.transfers} /> : null}

      <Dialog
        open={view.editing !== null}
        onOpenChange={(open) => (open ? undefined : view.closeEditor())}
        title={view.labels.permissions}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={view.closeEditor}>
              {view.labels.cancel}
            </Button>
            <Button variant="primary" onClick={() => void view.savePermissions()}>
              {view.labels.save}
            </Button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
          {view.permissions.map((permission) => (
            <Checkbox
              key={permission.name}
              checked={view.draft.includes(permission.name)}
              onCheckedChange={(checked) => view.toggle(permission.name, checked)}
              label={view.labels.permissionLabels(permission.name)}
            />
          ))}
        </div>
      </Dialog>

      <Dialog
        open={view.inviteOpen}
        onOpenChange={view.setInviteOpen}
        title={view.labels.invite}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => view.setInviteOpen(false)}>
              {view.labels.cancel}
            </Button>
            <Button variant="primary" onClick={() => void view.sendInvite()} disabled={!view.email.trim() || !view.preset}>
              {view.labels.inviteSend}
            </Button>
          </div>
        }
      >
        <div className="flex flex-col gap-3">
          <p className="text-label text-muted-foreground">{view.labels.inviteCityHint}</p>
          {view.inviteError ? <p role="alert" className="text-label text-destructive">{view.inviteError}</p> : null}
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.email}
            <Input type="email" value={view.email} onChange={(event) => view.setEmail(event.target.value)} />
          </label>
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.permissions}
            <Select
              options={view.presets.map((preset) => ({ value: preset.code, label: view.labels.presetLabels(preset.code) }))}
              value={view.preset}
              onValueChange={view.setPreset}
              placeholder={view.labels.permissions}
              ariaLabel={view.labels.permissions}
            />
          </label>
        </div>
      </Dialog>

      <TeamPropertyAccessDialog view={view.propertyAccess} />
    </div>
  );
}
