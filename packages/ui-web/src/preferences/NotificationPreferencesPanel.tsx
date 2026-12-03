import { cn } from '../lib/cn';
import { Skeleton } from '../display/Skeleton';
import { Button } from '../button/Button';
import { Switch } from '../form/Switch';

type Channel = 'inApp' | 'push' | 'email';
type Preference = { eventKey: string; inApp: boolean; push: boolean; email: boolean };
type Row = { preference: Preference; label: string; masked: Record<Channel, boolean> };
type Group = { id: string; title: string; rows: Row[] };

export type NotificationPreferencesLabels = {
  masterTitle: string;
  masterHint: string;
  channelOff: string;
  saved: string;
  error: string;
  saveError: string;
  loading: string;
  retry: string;
  empty: string;
  channels: Record<Channel, string>;
};

type Props = {
  status: 'loading' | 'ready' | 'error';
  master: Preference | null;
  groups: Group[];
  labels: NotificationPreferencesLabels;
  savingKey: string | null;
  saved: boolean;
  saveFailed: boolean;
  onToggle: (preference: Preference, channel: Channel, checked: boolean) => void;
  onRetry: () => void;
  className?: string;
};

const CHANNELS: Channel[] = ['inApp', 'push', 'email'];

export const NotificationPreferencesPanel = ({ status, master, groups, labels, savingKey, saved, saveFailed, onToggle, onRetry, className }: Props) => {
  if (status === 'loading') return <div className={cn('space-y-2', className)} role="status" aria-label={labels.loading}><Skeleton shape="line" /><Skeleton shape="line" /><Skeleton shape="line" /></div>;
  if (status === 'error') {
    return (
      <div className={cn('flex flex-col items-start gap-2', className)}>
        <p role="alert" className="text-label text-destructive">{labels.error}</p>
        <Button variant="outline" size="sm" onClick={onRetry}>{labels.retry}</Button>
      </div>
    );
  }
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {saveFailed ? <p role="alert" className="text-label text-destructive">{labels.saveError}</p> : null}
      {saved && !saveFailed ? <p role="status" className="text-label text-muted-foreground">{labels.saved}</p> : null}
      {master ? (
        <div className="flex flex-col gap-2 rounded-md bg-muted/40 p-3 transition-colors duration-200 ease-in-out">
          <div>
            <p className="text-body font-medium">{labels.masterTitle}</p>
            <p className="text-label text-muted-foreground">{labels.masterHint}</p>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {CHANNELS.map((channel) => (
              <Switch key={channel} checked={master[channel]} label={labels.channels[channel]} disabled={savingKey === `${master.eventKey}.${channel}`} onCheckedChange={(checked) => onToggle(master, channel, checked)} />
            ))}
          </div>
        </div>
      ) : null}
      {groups.length === 0 ? <p className="text-body text-muted-foreground">{labels.empty}</p> : null}
      {groups.map((group) => (
        <section key={group.id} aria-label={group.title} className="flex flex-col">
          <h3 className="text-body font-medium">{group.title}</h3>
          <ul className="divide-y divide-border">
            {group.rows.map((row) => (
              <li key={row.preference.eventKey} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-body">{row.label}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  {CHANNELS.map((channel) => (
                    <Switch
                      key={channel}
                      checked={row.preference[channel] && !row.masked[channel]}
                      label={labels.channels[channel]}
                      disabled={row.masked[channel] || savingKey === `${row.preference.eventKey}.${channel}`}
                      onCheckedChange={(checked) => onToggle(row.preference, channel, checked)}
                    />
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
