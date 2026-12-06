import { Button, Checkbox, Drawer, Skeleton, TonePill } from '@mungini/ui-web';
import { useUserAccess } from '@/hooks/users/useUserAccess';
import NameCell from '@/components/table/NameCell';

type Props = { userId: string | null; onClose: () => void; onSaved: () => void };

export default function UserAccessDrawer({ userId, onClose, onSaved }: Props) {
  const view = useUserAccess(userId, onSaved);
  const labels = view.labels;
  const detail = view.detail;
  const name = detail ? [detail.user.firstName, detail.user.lastName].filter(Boolean).join(' ') || detail.user.email || detail.user.id : labels.drawerTitle;

  return (
    <Drawer
      open={Boolean(userId)}
      onOpenChange={(open) => { if (!open) onClose(); }}
      title={name}
      description={labels.drawerTitle}
      className="sm:w-[480px]"
      footer={
        <div className="flex items-center justify-between gap-2">
          <p className="text-label text-muted-foreground">{view.selectedLabel(view.selected.length)}</p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>{labels.close}</Button>
            <Button variant="primary" size="sm" loading={view.saving} disabled={!view.dirty || view.isSelf} onClick={() => void view.save()}>{view.saving ? labels.saving : labels.save}</Button>
          </div>
        </div>
      }
    >
      {view.loading || !detail ? (
        <div className="flex flex-col gap-3"><Skeleton shape="block" /><Skeleton shape="block" /></div>
      ) : (
        <div className="flex flex-col gap-5">
          <NameCell name={name} userId={detail.user.id} className="text-title" />
          {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
          {view.notice ? <p role="status" className="text-label text-success">{view.notice}</p> : null}
          <dl className="grid grid-cols-2 gap-3 text-body">
            <div><dt className="text-label text-muted-foreground">{labels.email}</dt><dd className="truncate">{detail.user.email || '-'}</dd></div>
            <div><dt className="text-label text-muted-foreground">{labels.phone}</dt><dd className="truncate tabular-nums">{detail.user.phone || '-'}</dd></div>
            <div><dt className="text-label text-muted-foreground">{labels.city}</dt><dd>{detail.user.homeCity}</dd></div>
          </dl>
          <section className="flex flex-col gap-2">
            <h3 className="text-body font-semibold">{labels.owners}</h3>
            {detail.owners.length === 0 ? <p className="text-label text-muted-foreground">{labels.noOwners}</p> : (
              <ul className="flex flex-col divide-y divide-border">
                {detail.owners.map((owner) => (
                  <li key={owner.ownerId} className="flex items-center justify-between gap-2 py-2 text-body">
                    <NameCell name={owner.displayName} ownerId={owner.ownerId} className="font-normal" />
                    {owner.isPrimary ? <TonePill tone="primary" label={labels.primary} /> : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section className="flex flex-col gap-3">
            <div>
              <h3 className="text-body font-semibold">{labels.platformPermissions}</h3>
              <p className="mt-0.5 text-label text-muted-foreground">{view.isSelf ? labels.selfNotice : labels.platformHint}</p>
            </div>
            {view.presets.length > 0 ? (
              <div className="flex flex-col gap-1.5">
                <p className="text-label text-muted-foreground">{labels.quickRoles}</p>
                <div className="flex flex-wrap gap-1.5">
                  {view.presets.map((preset) => (
                    <Button key={preset.code} variant="outline" size="sm" disabled={view.isSelf} onClick={() => view.applyPreset(preset.permissions)}>{preset.label}</Button>
                  ))}
                  <Button variant="ghostDanger" size="sm" disabled={view.isSelf || view.selected.length === 0} onClick={view.clearAll}>{labels.removeAll}</Button>
                </div>
              </div>
            ) : null}
            <div className="flex flex-col gap-4">
              {view.groups.map((group) => (
                <div key={group.domain} className="flex flex-col gap-1.5">
                  <p className="text-label font-medium text-foreground">{group.label}</p>
                  <ul className="flex flex-col gap-1">
                    {group.items.map((item) => (
                      <li key={item.name} title={item.locked ? labels.lockedByYou : undefined}>
                        <Checkbox checked={view.isOn(item.name)} onCheckedChange={() => view.toggle(item.name)} label={item.label} disabled={view.isSelf || item.locked} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
          {detail.overrides.length > 0 ? (
            <section className="flex flex-col gap-2">
              <div>
                <h3 className="text-body font-semibold">{labels.overrides}</h3>
                <p className="mt-0.5 text-label text-muted-foreground">{labels.overridesHint}</p>
              </div>
              <ul className="flex flex-col divide-y divide-border">
                {detail.overrides.map((item) => (
                  <li key={`${item.permission}-${item.scopeType}-${item.scopeId ?? ''}`} className="flex items-center justify-between gap-2 py-2 text-body">
                    <span className="min-w-0 truncate">{view.permissionLabel(item.permission)}<span className="text-label text-muted-foreground"> · {view.scopeLabel(item.scopeType)}</span></span>
                    <TonePill tone={item.effect === 'ALLOW' ? 'success' : 'danger'} label={view.effectLabel(item.effect)} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}
    </Drawer>
  );
}
