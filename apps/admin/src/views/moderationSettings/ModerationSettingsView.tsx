import { ShieldAlert } from 'lucide-react';
import { EmptyState, FadeIn, Section, Skeleton } from '@mungini/ui-web';
import ModerationSettingRow from '@/components/moderationSettings/ModerationSettingRow';
import { useModerationSettings } from '@/hooks/moderationSettings/useModerationSettings';

export default function ModerationSettingsView() {
  const view = useModerationSettings();
  return (
    <Section title={view.labels.title} description={view.labels.subtitle}>
      {view.forbidden ? (
        <EmptyState title={view.labels.forbidden} description={view.labels.forbiddenHint} icon={<ShieldAlert />} />
      ) : view.failed ? (
        <EmptyState title={view.labels.failed} description={view.labels.failedHint} />
      ) : view.loading ? (
        <Skeleton className="h-40 w-full" />
      ) : (
        <FadeIn swapKey="settings">
          <div className="flex flex-col gap-6">
            {view.groups.map((group) => (
              <div key={group.id} className="flex flex-col">
                <h2 className="text-title font-semibold">{view.labels.group(group.id)}</h2>
                <p className="text-label text-muted-foreground">{view.labels.groupHint(group.id)}</p>
                <div className="mt-2 flex flex-col divide-y divide-border">
                  {group.rules.map((rule) => <ModerationSettingRow key={rule.key} view={view} rule={rule} />)}
                </div>
              </div>
            ))}
          </div>
        </FadeIn>
      )}
    </Section>
  );
}
