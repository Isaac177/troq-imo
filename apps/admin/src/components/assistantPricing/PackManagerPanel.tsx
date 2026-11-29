import { ArrowDown, ArrowUp, Pencil, Plus } from 'lucide-react';
import { Button, EmptyState, Section, Switch, cn } from '@mungini/ui-web';
import { textTones } from '@mungini/theme/tones';
import PackDialog from '@/components/assistantPricing/PackDialog';
import type { PackManagerView } from '@/hooks/assistantPricing/usePackManager';

type Props = { view: PackManagerView };

export default function PackManagerPanel({ view }: Props) {
  const t = view.t;
  if (!view.visible) return null;
  return (
    <Section
      title={t('packsTitle')}
      description={t('packsSubtitle')}
      actions={<Button variant="primary" size="sm" icon={<Plus />} collapseLabel aria-label={t('addPack')} title={t('addPack')} onClick={view.openCreate}>{t('addPack')}</Button>}
    >
      {view.error ? <p role="alert" className={cn('text-label', textTones.problem)}>{view.error}</p> : null}
      {view.notice ? <p role="status" className={cn('text-label', textTones.positive)}>{view.notice}</p> : null}
      {!view.loading && view.items.length === 0 ? <EmptyState title={t('noPacks')} /> : null}
      <ul className="flex flex-col divide-y divide-border">
        {view.items.map((item) => (
          <li key={item.pack.credits} className="flex items-center gap-2 py-2">
            <span className="flex min-w-0 flex-1 flex-col">
              <span className={cn('text-body font-semibold tabular-nums', textTones.count)}>{item.text} {t('packLabel')}</span>
              <span className="text-label tabular-nums text-muted-foreground">{item.price}</span>
            </span>
            <Switch checked={item.pack.active} disabled={view.busy} ariaLabel={`${item.text} ${t('packLabel')}: ${item.pack.active ? t('packActive') : t('packInactive')}`} onCheckedChange={(checked) => void view.toggle(item.pack, checked)} />
            <Button variant="ghost" size="icon" icon={<ArrowUp />} disabled={view.busy || item.first} aria-label={t('moveUp')} title={t('moveUp')} onClick={() => void view.move(item.index, -1)} />
            <Button variant="ghost" size="icon" icon={<ArrowDown />} disabled={view.busy || item.last} aria-label={t('moveDown')} title={t('moveDown')} onClick={() => void view.move(item.index, 1)} />
            <Button variant="ghost" size="icon" icon={<Pencil />} disabled={view.busy} aria-label={t('editPack')} title={t('editPack')} onClick={() => view.openEdit(item.pack)} />
          </li>
        ))}
      </ul>
      <PackDialog view={view} />
    </Section>
  );
}
