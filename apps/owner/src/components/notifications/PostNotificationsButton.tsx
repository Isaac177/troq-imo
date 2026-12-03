import { Bell } from 'lucide-react';
import { Button, Dialog } from '@mungini/ui-web';
import { NotificationSettingsPanel } from '@/components/notifications/NotificationSettingsPanel';
import { usePostNotifications } from '@/hooks/notifications/usePostNotifications';

export function PostNotificationsButton() {
  const view = usePostNotifications();
  return (
    <>
      <Button variant="outline" size="sm" icon={<Bell />} collapseLabel aria-label={view.labels.title} title={view.labels.title} onClick={view.show}>{view.labels.title}</Button>
      <Dialog open={view.open} onOpenChange={view.setOpen} title={view.labels.title} description={view.labels.hint}>
        <NotificationSettingsPanel only={view.only} />
      </Dialog>
    </>
  );
}
