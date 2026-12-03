'use client';

import { NotificationPreferencesPanel, Section } from '@mungini/ui-web';
import { useNotificationSettings } from '@/hooks/account/useNotificationSettings';

export default function NotificationsTab() {
  const view = useNotificationSettings();
  return (
    <Section title={view.labels.title} description={view.labels.hint}>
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
    </Section>
  );
}
