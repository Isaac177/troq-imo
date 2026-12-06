import { DatabaseZap } from 'lucide-react';
import { Button, Select } from '@mungini/ui-web';
import { formatIsoDay } from '@mungini/utils';
import { useRetention } from '@/hooks/insights/useRetention';

export default function RetentionPanel() {
  const view = useRetention();
  const t = view.t;
  if (!view.allowed || !view.retention) return null;
  return (
    <div className="flex flex-col gap-2 border-t border-border pt-4">
      <h3 className="text-body font-semibold text-foreground">{t('retention.title')}</h3>
      <p className="text-label text-muted-foreground">{t('retention.hint', { date: view.retention.rolledUpThrough ? formatIsoDay(view.retention.rolledUpThrough) : t('retention.never') })}</p>
      <div className="flex flex-wrap items-center gap-2">
        <div className="w-[150px]">
          <Select options={view.options} value={String(view.retention.days)} onValueChange={(next) => void view.save(Number(next))} ariaLabel={t('retention.title')} disabled={view.busy} />
        </div>
        <Button variant="outline" icon={<DatabaseZap />} loading={view.busy} onClick={() => void view.maintain()} collapseLabel aria-label={t('retention.run')} title={t('retention.run')}>{t('retention.run')}</Button>
      </div>
      {view.summary ? <p className="text-label text-muted-foreground">{view.summary}</p> : null}
      {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
    </div>
  );
}
