import { Eraser, RefreshCw, ShieldAlert } from 'lucide-react';
import { Button, Checkbox, ConfirmDialog, EmptyState, Input, Section } from '@mungini/ui-web';
import PurgeReportList from '@/components/trash/PurgeReportList';
import { useDataCleanup } from '@/hooks/dataCleanup/useDataCleanup';

export default function DataCleanupView() {
  const view = useDataCleanup();
  const t = view.t;
  if (!view.allowed) {
    return <Section title={t('cleanup.title')}><EmptyState title={t('forbidden')} description={t('forbiddenHint')} icon={<ShieldAlert />} /></Section>;
  }
  return (
    <>
      <Section
        title={t('cleanup.title')}
        description={t('cleanup.subtitle')}
        actions={<Button variant="outline" icon={<RefreshCw />} collapseLabel aria-label={t('cleanup.scan')} title={t('cleanup.scan')} loading={view.loading} onClick={view.rescan}>{t('cleanup.scan')}</Button>}
      >
        <div className="flex flex-col gap-4">
          <label className="flex w-full flex-col gap-1 text-label text-muted-foreground sm:w-[260px]">
            {t('cleanup.prefix')}
            <Input value={view.prefix} onChange={(event) => view.setPrefix(event.target.value)} aria-label={t('cleanup.prefix')} />
          </label>
          {view.error ? <p role="alert" className="text-label text-destructive">{view.error}</p> : null}
          <ul className="flex flex-col divide-y divide-border">
            {(view.scan?.targets ?? []).map((target) => (
              <li key={target.code} className="flex items-center justify-between gap-3 py-2">
                <Checkbox checked={view.selected.includes(target.code)} disabled={target.matching === 0} onCheckedChange={() => view.toggle(target.code)} label={t(`cleanup.targets.${target.code}`)} />
                <span className="tabular-nums text-muted-foreground">{target.matching}</span>
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!view.canPreview} loading={view.busy} onClick={view.preview}>{t('cleanup.preview')}</Button>
            <Button variant="outlineDanger" icon={<Eraser />} disabled={!view.report || view.busy} onClick={() => view.setConfirming(true)}>{t('cleanup.run')}</Button>
          </div>
          {view.report ? <PurgeReportList report={view.report} rowsLabel={t('rows')} filesLabel={t('files')} totalLabel={t('willDelete')} /> : null}
        </div>
      </Section>
      <ConfirmDialog
        open={view.confirming}
        onOpenChange={view.setConfirming}
        title={t('cleanup.confirmTitle')}
        description={t('cleanup.confirmBody', { count: view.report?.total ?? 0 })}
        confirmLabel={t('cleanup.run')}
        destructive
        loading={view.busy}
        onConfirm={view.run}
      />
    </>
  );
}
