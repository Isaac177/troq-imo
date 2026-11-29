import { cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import { Button, Checkbox, Dialog, FadeIn, Select } from '@mungini/ui-web';
import type { TeamPropertyAccessView } from '@/hooks/team/useTeamPropertyAccess';

type Props = {
  view: TeamPropertyAccessView;
};

export default function TeamPropertyAccessDialog({ view }: Props) {
  return (
    <Dialog
      open={view.open}
      onOpenChange={(open) => (open ? undefined : view.close())}
      title={view.labels.title}
      description={view.labels.description}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="ghost" disabled={view.busy} onClick={view.close}>
            {view.labels.cancel}
          </Button>
          <Button variant="primary" loading={view.busy} disabled={!view.propertyId} onClick={() => void view.save()}>
            {view.labels.save}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        <p className={cn(textTones.people, 'truncate text-body font-medium')}>{view.memberName}</p>
        {!view.hasProperties ? <p className="text-body text-muted-foreground">{view.labels.emptyProperties}</p> : null}
        {view.hasProperties ? (
          <label className="flex flex-col gap-1 text-label text-muted-foreground">
            {view.labels.property}
            <Select
              options={view.propertyOptions}
              value={view.propertyId}
              onValueChange={view.setPropertyId}
              placeholder={view.labels.chooseProperty}
              ariaLabel={view.labels.property}
            />
          </label>
        ) : null}
        <FadeIn swapKey={view.propertyId || view.labels.noProperty}>
          {view.propertyId ? (
            <div className="flex flex-col gap-1">
              <p className="text-label text-muted-foreground">{view.labels.permissions}</p>
              <div className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                {view.permissionOptions.map((permission) => (
                  <Checkbox
                    key={permission.name}
                    checked={view.draft.includes(permission.name)}
                    onCheckedChange={(checked) => view.toggle(permission.name, checked)}
                    label={permission.label}
                  />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-body text-muted-foreground">{view.labels.noProperty}</p>
          )}
        </FadeIn>
      </div>
    </Dialog>
  );
}
