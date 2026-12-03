import { Settings2 } from 'lucide-react';
import { Button, Dialog, NotificationPreferencesPanel } from '@mungini/ui-web';
import { useNotificationSettings } from '@/hooks/notifications/useNotificationSettings';

export default function NotificationSettingsDialog() {
  const view = useNotificationSettings();
  return (
    <>
      <Button variant="outline" size="sm" icon={<Settings2 />} collapseLabel aria-label={view.labels.title} title={view.labels.title} onClick={view.show}>{view.labels.title}</Button>
      <Dialog open={view.open} onOpenChange={view.setOpen} title={view.labels.title} description={view.labels.hint} size="lg">
        <NotificationPreferencesPanel
          status={view.status}
          master={view.master}
          groups={view.groups}
          labels={view.labels}
          savingKey={view.savingKey}
          saved={view.saved}
          saveFailed={view.saveFailed}
          onToggle={(preference, channel, checked) => void view.toggle(preference, channel, checked)}
          onRetry={view.retry}
        />
      </Dialog>
    </>
  );
}
