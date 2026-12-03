import { NotificationPreferencesPanel } from '@mungini/ui-web';
import { useNotificationSettings } from '@/hooks/notifications/useNotificationSettings';

type Props = {
  only?: (eventKey: string) => boolean;
  withMaster?: boolean;
};

export function NotificationSettingsPanel({ only, withMaster }: Props) {
  const model = useNotificationSettings({ only, withMaster });
  return (
    <NotificationPreferencesPanel
      status={model.status}
      master={model.master}
      groups={model.groups}
      labels={model.labels}
      savingKey={model.savingKey}
      saved={model.saved}
      saveFailed={model.saveFailed}
      onToggle={(preference, channel, checked) => void model.toggle(preference, channel, checked)}
      onRetry={model.retry}
    />
  );
}
